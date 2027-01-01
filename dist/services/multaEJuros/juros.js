"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.apurarJuros = void 0;
const formatters_1 = require("../../utils/formatters");
const money_1 = require("../../utils/money");
const comum_1 = require("./comum");
const datas_1 = require("./datas");
const percentual_1 = require("./percentual");
const selicMensal_1 = require("./selicMensal");
const vmacMensal_1 = require("./vmacMensal");
const COMPONENTE = 'JUROS_DE_MORA';
const taxaDoMes = (mes, taxa, minimo = 0) => {
    const percentual = taxa === 'SELIC' ? (0, selicMensal_1.selicDoMes)(mes) : taxa;
    if (percentual === null)
        return null;
    if (percentual < minimo)
        return { mes, percentual: minimo, origem: 'MINIMO_DA_LEI' };
    return { mes, percentual, origem: taxa === 'SELIC' ? 'SELIC' : 'TAXA_DA_LEI' };
};
const taxaAplicavel = (regra, mes, vencimento, pagamento) => {
    const mesDoVencimento = (0, datas_1.mesDaData)(vencimento);
    const mesDoPagamento = (0, datas_1.mesDaData)(pagamento);
    if (mesDoVencimento === mesDoPagamento)
        return regra.pagoNoMesDoVencimento;
    if (mes === mesDoPagamento)
        return regra.noMesDoPagamento;
    if (mes !== mesDoVencimento)
        return regra.nosMesesSeguintes;
    return regra.soSeRestarDiaNoMesDoVencimento && (0, datas_1.ehUltimoDiaDoMes)(vencimento) ? undefined : regra.noMesDoVencimento;
};
/** A regra que vale em cada mês: a do primeiro dia dele, a do vencimento ou a do pagamento. */
const dataDaRegraDoMes = (mes, vencimento, pagamento) => {
    if (mes === (0, datas_1.mesDaData)(pagamento))
        return pagamento;
    return mes === (0, datas_1.mesDaData)(vencimento) ? (0, datas_1.somarDias)(vencimento, 1) : `${mes}-01`;
};
const somarMesAMes = (periodos, vencimento, pagamento, obito) => {
    const apurados = { percentual: 0, meses: [], semTaxa: [], periodos: [], incideSobreMultaDeMora: false };
    const primeiroMes = (0, datas_1.mesDaData)(vencimento);
    const quantidade = (0, datas_1.mesesEntre)(primeiroMes, (0, datas_1.mesDaData)(pagamento));
    for (let indice = 0; indice <= quantidade; indice++) {
        const mes = (0, datas_1.somarAoMes)(primeiroMes, indice);
        const periodo = (0, comum_1.periodoNaData)(periodos, dataDaRegraDoMes(mes, vencimento, pagamento), obito);
        if (!periodo) {
            apurados.semTaxa.push({ mes, motivo: 'a regra de juros desse período não está registrada no PartilhaMais', codigo: 'REGRA_NAO_VERIFICADA' });
            continue;
        }
        const { regra } = periodo;
        if (!apurados.periodos.includes(periodo))
            apurados.periodos.push(periodo);
        if (regra.tipo === 'SEM_PREVISAO')
            continue;
        if (regra.tipo === 'NAO_CALCULADA') {
            const codigo = regra.situacao === 'DEPENDE_DE_INDICE' ? 'CORRECAO_NAO_CALCULADA' : 'REGRA_NAO_VERIFICADA';
            apurados.semTaxa.push({ mes, motivo: regra.motivo, codigo });
            continue;
        }
        // Critérios que não se somam mês a mês (data a data, VMAC) não se misturam com os que se somam.
        if (regra.tipo !== 'JUROS_MENSAIS')
            return null;
        apurados.incideSobreMultaDeMora || (apurados.incideSobreMultaDeMora = regra.incideSobreMultaDeMora ?? false);
        apurados.correcaoNaoCalculada ?? (apurados.correcaoNaoCalculada = regra.correcaoNaoCalculada);
        const taxa = taxaAplicavel(regra, mes, vencimento, pagamento);
        if (taxa === undefined || taxa === 0)
            continue;
        const juros = taxaDoMes(mes, taxa, regra.minimoPorMes);
        if (juros)
            apurados.meses.push(juros);
        else {
            apurados.semTaxa.push({
                mes,
                motivo: `a SELIC só está registrada até ${(0, datas_1.mesPorExtenso)(selicMensal_1.ULTIMO_MES_DA_SELIC)}`,
                codigo: 'SELIC_NAO_PUBLICADA',
            });
        }
    }
    apurados.percentual = (0, percentual_1.limparPercentual)(apurados.meses.reduce((soma, { percentual }) => soma + percentual, 0));
    return apurados;
};
const somarPorMesOuFracao = (periodo, regra, vencimento, pagamento) => {
    const completos = (0, datas_1.mesesCompletosEntre)(vencimento, pagamento);
    const comFracao = completos + ((0, datas_1.somarMeses)(vencimento, completos) < pagamento ? 1 : 0);
    const primeiroMes = (0, datas_1.mesDaData)((0, datas_1.somarDias)(vencimento, 1));
    const quantidade = regra.porMesDoCalendario ? (0, datas_1.mesesEntre)(primeiroMes, (0, datas_1.mesDaData)(pagamento)) + 1 : comFracao;
    return {
        percentual: (0, percentual_1.limparPercentual)(quantidade * regra.percentual),
        meses: Array.from({ length: quantidade }, (_, indice) => ({
            mes: (0, datas_1.somarAoMes)(primeiroMes, indice),
            percentual: regra.percentual,
            origem: 'TAXA_DA_LEI',
        })),
        semTaxa: [],
        periodos: [periodo],
        incideSobreMultaDeMora: false,
        correcaoNaoCalculada: regra.correcaoNaoCalculada,
    };
};
const atualizarPeloVmac = (periodo, regra, vencimento, pagamento) => {
    const mesDoVencimento = (0, datas_1.mesDaData)(vencimento);
    const mesDoPagamento = (0, datas_1.mesDaData)(pagamento);
    const base = { percentual: 0, meses: [], semTaxa: [], periodos: [periodo], incideSobreMultaDeMora: false };
    if (mesDoVencimento === mesDoPagamento)
        return base;
    const mesFinal = regra.atualizaAte === 'MES_DO_PAGAMENTO' ? mesDoPagamento : (0, datas_1.somarAoMes)(mesDoPagamento, -1);
    const inicial = (0, vmacMensal_1.vmacDoMes)(mesDoVencimento);
    const final = (0, vmacMensal_1.vmacDoMes)(mesFinal);
    if (inicial === null || final === null) {
        const motivo = `o VMAC de ${(0, datas_1.mesPorExtenso)(inicial === null ? mesDoVencimento : mesFinal)} não está registrado`;
        return { ...base, semTaxa: [{ mes: mesFinal, motivo, codigo: 'SELIC_NAO_PUBLICADA' }] };
    }
    return { ...base, percentual: (0, percentual_1.limparPercentual)((final / inicial - 1) * 100 + regra.noMesDoPagamento) };
};
const apurar = (periodos, periodoInicial, vencimento, pagamento, obito) => {
    if (periodoInicial?.regra.tipo === 'JUROS_POR_MES_OU_FRACAO') {
        return somarPorMesOuFracao(periodoInicial, periodoInicial.regra, vencimento, pagamento);
    }
    if (periodoInicial?.regra.tipo === 'JUROS_POR_VMAC')
        return atualizarPeloVmac(periodoInicial, periodoInicial.regra, vencimento, pagamento);
    return somarMesAMes(periodos, vencimento, pagamento, obito);
};
const comAOutraLeitura = (periodo) => periodo.controversia?.outraRegra ? { ...periodo, regra: periodo.controversia.outraRegra } : periodo;
const avisarMesesSemTaxa = (apuracao, semTaxa) => {
    const motivos = [...new Set(semTaxa.map(({ motivo }) => motivo))];
    motivos.forEach(motivo => {
        const meses = semTaxa.filter(item => item.motivo === motivo);
        const primeiro = (0, datas_1.mesPorExtenso)(meses[0].mes);
        const ultimo = (0, datas_1.mesPorExtenso)(meses[meses.length - 1].mes);
        const periodo = primeiro === ultimo ? `de ${primeiro}` : `de ${primeiro} a ${ultimo}`;
        (0, comum_1.anotarFalta)(apuracao, `os juros ${periodo}: ${motivo}`);
        (0, comum_1.avisar)(apuracao, meses[0].codigo, COMPONENTE, `Os juros ${periodo} não foram calculados: ${motivo}.`);
    });
};
const avisarMudancasNosJuros = (apuracao, periodos) => {
    if (periodos.length < 2)
        return;
    const usados = periodos.map(periodo => `desde ${(0, datas_1.dataPorExtenso)(periodo.desde)}, ${(0, comum_1.citar)(periodo)}`).join('; ');
    (0, comum_1.avisar)(apuracao, 'MUDANCA_DE_LEI', COMPONENTE, `A regra de juros mudou durante o atraso. Cada mês seguiu a lei que valia nele: ${usados}.`);
};
/** Juros do atraso no pagamento, mês a mês, pela lei de cada mês. */
const apurarJuros = (apuracao, vencimento, multaDeMora) => {
    const { lei, imposto, obito } = apuracao;
    const pagamento = apuracao.pagamento;
    if (pagamento <= vencimento) {
        return (0, comum_1.componenteZerado)('EM_DIA', `Pago no prazo, que terminou em ${(0, datas_1.dataPorExtenso)(vencimento)}.`, { prazoFinal: vencimento });
    }
    const inicioDoAtraso = (0, datas_1.somarDias)(vencimento, 1);
    const contexto = {
        prazoFinal: vencimento,
        diasDeAtraso: (0, datas_1.diasEntre)(vencimento, pagamento),
        mesesDeAtraso: (0, datas_1.mesesEntre)((0, datas_1.mesDaData)(vencimento), (0, datas_1.mesDaData)(pagamento)),
    };
    if ((0, comum_1.dependeDoObito)(lei.jurosDeMora, pagamento, obito))
        return (0, comum_1.semDado)(apuracao, COMPONENTE, 'a data do óbito', contexto);
    const periodoInicial = (0, comum_1.periodoNaData)(lei.jurosDeMora, inicioDoAtraso, obito);
    const apurados = apurar(lei.jurosDeMora, periodoInicial, vencimento, pagamento, obito);
    if (!apurados) {
        const regra = periodoInicial?.regra;
        const motivo = regra && 'motivo' in regra ? regra.motivo : 'o critério dos juros mudou durante o atraso';
        return (0, comum_1.semRegra)(apuracao, COMPONENTE, motivo, { ...contexto, regras: periodoInicial ? [(0, comum_1.regraAplicada)(periodoInicial)] : [] });
    }
    const regras = apurados.periodos.map(comum_1.regraAplicada);
    apurados.periodos.forEach(periodo => (0, comum_1.avisarRessalvas)(apuracao, COMPONENTE, periodo, pagamento));
    avisarMudancasNosJuros(apuracao, apurados.periodos);
    avisarMesesSemTaxa(apuracao, apurados.semTaxa);
    if (apurados.semTaxa.length > 0 && apurados.percentual === 0) {
        return (0, comum_1.componenteSemValor)('INDETERMINADO', `Não calculado: ${apurados.semTaxa[0].motivo}.`, { ...contexto, regras });
    }
    const valorSobre = (juros) => {
        const multa = juros.incideSobreMultaDeMora ? multaDeMora.valor ?? 0 : 0;
        return (0, percentual_1.aplicarPercentual)((0, money_1.roundMoney)(imposto + multa), juros.percentual);
    };
    const faltaAMulta = apurados.incideSobreMultaDeMora && multaDeMora.valor === null;
    const valor = valorSobre(apurados);
    if (apurados.correcaoNaoCalculada) {
        const falta = `a correção monetária do imposto: ${apurados.correcaoNaoCalculada}`;
        (0, comum_1.anotarFalta)(apuracao, falta);
        (0, comum_1.avisar)(apuracao, 'CORRECAO_NAO_CALCULADA', COMPONENTE, `Os juros foram calculados sobre o imposto sem correção. Falta ${falta}.`);
    }
    const comControversia = apurados.periodos.filter(periodo => periodo.controversia);
    const outros = comControversia.some(periodo => periodo.controversia.outraRegra)
        ? apurar(lei.jurosDeMora.map(comAOutraLeitura), periodoInicial && comAOutraLeitura(periodoInicial), vencimento, pagamento, obito)
        : null;
    const valorPelaOutraLeitura = outros ? valorSobre(outros) : undefined;
    const controvertido = comControversia.length > 0 && (outros ? valorPelaOutraLeitura !== valor : valor > 0);
    if (controvertido) {
        const valores = valorPelaOutraLeitura === undefined
            ? ''
            : ` Neste caso: ${(0, formatters_1.formatCurrency)(valor)} pela leitura aplicada e ${(0, formatters_1.formatCurrency)(valorPelaOutraLeitura)} pela outra.`;
        comControversia.forEach(periodo => (0, comum_1.avisar)(apuracao, 'REGRA_CONTROVERTIDA', COMPONENTE, `${periodo.controversia.texto}${valores}`));
    }
    const parcial = apurados.semTaxa.length > 0 || apurados.correcaoNaoCalculada !== undefined || faltaAMulta;
    const base = apurados.incideSobreMultaDeMora ? 'do imposto com a multa de mora' : `de ${(0, formatters_1.formatCurrency)(imposto)}`;
    return {
        status: parcial ? 'PARCIAL' : 'CALCULADO',
        valor,
        percentual: apurados.percentual,
        ...contexto,
        regras,
        controvertido,
        ...(controvertido && valorPelaOutraLeitura !== undefined ? { valorPelaOutraLeitura } : {}),
        explicacao: `${(0, percentual_1.percentualPorExtenso)(apurados.percentual)} ${base}${parcial ? ', sem a parte que falta' : ''}.`,
        ...(apurados.meses.length > 0 ? { meses: apurados.meses } : {}),
    };
};
exports.apurarJuros = apurarJuros;

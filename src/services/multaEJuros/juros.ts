import { formatCurrency } from '../../utils/formatters';
import { roundMoney } from '../../utils/money';
import {
    anotarFalta,
    Apuracao,
    avisar,
    avisarRessalvas,
    citar,
    componenteSemValor,
    componenteZerado,
    dependeDoObito,
    periodoNaData,
    regraAplicada,
    semDado,
    semRegra,
} from './comum';
import {
    dataPorExtenso,
    diasEntre,
    ehUltimoDiaDoMes,
    mesDaData,
    mesesCompletosEntre,
    mesesEntre,
    mesPorExtenso,
    somarAoMes,
    somarDias,
    somarMeses,
} from './datas';
import { aplicarPercentual, limparPercentual, percentualPorExtenso } from './percentual';
import { selicDoMes, ULTIMO_MES_DA_SELIC } from './selicMensal';
import type {
    ComponenteMultaEJuros,
    JurosMensais,
    JurosPorMesOuFracao,
    JurosPorVmac,
    MesDeJuros,
    PeriodoLegal,
    RegraDeJuros,
    TaxaDoMes,
} from './tipos';
import { vmacDoMes } from './vmacMensal';

const COMPONENTE = 'JUROS_DE_MORA';

interface MesSemTaxa {
    mes: string;
    motivo: string;
    codigo: 'SELIC_NAO_PUBLICADA' | 'REGRA_NAO_VERIFICADA' | 'CORRECAO_NAO_CALCULADA';
}

interface JurosApurados {
    percentual: number;
    meses: MesDeJuros[];
    semTaxa: MesSemTaxa[];
    periodos: PeriodoLegal<RegraDeJuros>[];
    incideSobreMultaDeMora: boolean;
    correcaoNaoCalculada?: string;
}

const taxaDoMes = (mes: string, taxa: TaxaDoMes, minimo = 0): MesDeJuros | null => {
    const percentual = taxa === 'SELIC' ? selicDoMes(mes) : taxa;
    if (percentual === null) return null;
    if (percentual < minimo) return { mes, percentual: minimo, origem: 'MINIMO_DA_LEI' };
    return { mes, percentual, origem: taxa === 'SELIC' ? 'SELIC' : 'TAXA_DA_LEI' };
};

const taxaAplicavel = (regra: JurosMensais, mes: string, vencimento: string, pagamento: string): TaxaDoMes | undefined => {
    const mesDoVencimento = mesDaData(vencimento);
    const mesDoPagamento = mesDaData(pagamento);
    if (mesDoVencimento === mesDoPagamento) return regra.pagoNoMesDoVencimento;
    if (mes === mesDoPagamento) return regra.noMesDoPagamento;
    if (mes !== mesDoVencimento) return regra.nosMesesSeguintes;
    return regra.soSeRestarDiaNoMesDoVencimento && ehUltimoDiaDoMes(vencimento) ? undefined : regra.noMesDoVencimento;
};

/** A regra que vale em cada mês: a do primeiro dia dele, a do vencimento ou a do pagamento. */
const dataDaRegraDoMes = (mes: string, vencimento: string, pagamento: string): string => {
    if (mes === mesDaData(pagamento)) return pagamento;
    return mes === mesDaData(vencimento) ? somarDias(vencimento, 1) : `${mes}-01`;
};

const somarMesAMes = (
    periodos: readonly PeriodoLegal<RegraDeJuros>[],
    vencimento: string,
    pagamento: string,
    obito?: string
): JurosApurados | null => {
    const apurados: JurosApurados = { percentual: 0, meses: [], semTaxa: [], periodos: [], incideSobreMultaDeMora: false };
    const primeiroMes = mesDaData(vencimento);
    const quantidade = mesesEntre(primeiroMes, mesDaData(pagamento));

    for (let indice = 0; indice <= quantidade; indice++) {
        const mes = somarAoMes(primeiroMes, indice);
        const periodo = periodoNaData(periodos, dataDaRegraDoMes(mes, vencimento, pagamento), obito);
        if (!periodo) {
            apurados.semTaxa.push({ mes, motivo: 'a regra de juros desse período não está registrada no PartilhaMais', codigo: 'REGRA_NAO_VERIFICADA' });
            continue;
        }
        const { regra } = periodo;
        if (!apurados.periodos.includes(periodo)) apurados.periodos.push(periodo);
        if (regra.tipo === 'SEM_PREVISAO') continue;
        if (regra.tipo === 'NAO_CALCULADA') {
            const codigo = regra.situacao === 'DEPENDE_DE_INDICE' ? 'CORRECAO_NAO_CALCULADA' : 'REGRA_NAO_VERIFICADA';
            apurados.semTaxa.push({ mes, motivo: regra.motivo, codigo });
            continue;
        }
        // Critérios que não se somam mês a mês (data a data, VMAC) não se misturam com os que se somam.
        if (regra.tipo !== 'JUROS_MENSAIS') return null;

        apurados.incideSobreMultaDeMora ||= regra.incideSobreMultaDeMora ?? false;
        apurados.correcaoNaoCalculada ??= regra.correcaoNaoCalculada;
        const taxa = taxaAplicavel(regra, mes, vencimento, pagamento);
        if (taxa === undefined || taxa === 0) continue;
        const juros = taxaDoMes(mes, taxa, regra.minimoPorMes);
        if (juros) apurados.meses.push(juros);
        else {
            apurados.semTaxa.push({
                mes,
                motivo: `a SELIC só está registrada até ${mesPorExtenso(ULTIMO_MES_DA_SELIC)}`,
                codigo: 'SELIC_NAO_PUBLICADA',
            });
        }
    }
    apurados.percentual = limparPercentual(apurados.meses.reduce((soma, { percentual }) => soma + percentual, 0));
    return apurados;
};

const somarPorMesOuFracao = (
    periodo: PeriodoLegal<RegraDeJuros>,
    regra: JurosPorMesOuFracao,
    vencimento: string,
    pagamento: string
): JurosApurados => {
    const completos = mesesCompletosEntre(vencimento, pagamento);
    const comFracao = completos + (somarMeses(vencimento, completos) < pagamento ? 1 : 0);
    const primeiroMes = mesDaData(somarDias(vencimento, 1));
    const quantidade = regra.porMesDoCalendario ? mesesEntre(primeiroMes, mesDaData(pagamento)) + 1 : comFracao;
    return {
        percentual: limparPercentual(quantidade * regra.percentual),
        meses: Array.from({ length: quantidade }, (_, indice) => ({
            mes: somarAoMes(primeiroMes, indice),
            percentual: regra.percentual,
            origem: 'TAXA_DA_LEI' as const,
        })),
        semTaxa: [],
        periodos: [periodo],
        incideSobreMultaDeMora: false,
        correcaoNaoCalculada: regra.correcaoNaoCalculada,
    };
};

const atualizarPeloVmac = (
    periodo: PeriodoLegal<RegraDeJuros>,
    regra: JurosPorVmac,
    vencimento: string,
    pagamento: string
): JurosApurados => {
    const mesDoVencimento = mesDaData(vencimento);
    const mesDoPagamento = mesDaData(pagamento);
    const base: JurosApurados = { percentual: 0, meses: [], semTaxa: [], periodos: [periodo], incideSobreMultaDeMora: false };
    if (mesDoVencimento === mesDoPagamento) return base;

    const mesFinal = regra.atualizaAte === 'MES_DO_PAGAMENTO' ? mesDoPagamento : somarAoMes(mesDoPagamento, -1);
    const inicial = vmacDoMes(mesDoVencimento);
    const final = vmacDoMes(mesFinal);
    if (inicial === null || final === null) {
        const motivo = `o VMAC de ${mesPorExtenso(inicial === null ? mesDoVencimento : mesFinal)} não está registrado`;
        return { ...base, semTaxa: [{ mes: mesFinal, motivo, codigo: 'SELIC_NAO_PUBLICADA' }] };
    }
    return { ...base, percentual: limparPercentual((final / inicial - 1) * 100 + regra.noMesDoPagamento) };
};

const apurar = (
    periodos: readonly PeriodoLegal<RegraDeJuros>[],
    periodoInicial: PeriodoLegal<RegraDeJuros> | undefined,
    vencimento: string,
    pagamento: string,
    obito?: string
): JurosApurados | null => {
    if (periodoInicial?.regra.tipo === 'JUROS_POR_MES_OU_FRACAO') {
        return somarPorMesOuFracao(periodoInicial, periodoInicial.regra, vencimento, pagamento);
    }
    if (periodoInicial?.regra.tipo === 'JUROS_POR_VMAC') return atualizarPeloVmac(periodoInicial, periodoInicial.regra, vencimento, pagamento);
    return somarMesAMes(periodos, vencimento, pagamento, obito);
};

const comAOutraLeitura = (periodo: PeriodoLegal<RegraDeJuros>): PeriodoLegal<RegraDeJuros> =>
    periodo.controversia?.outraRegra ? { ...periodo, regra: periodo.controversia.outraRegra } : periodo;

const avisarMesesSemTaxa = (apuracao: Apuracao, semTaxa: readonly MesSemTaxa[]): void => {
    const motivos = [...new Set(semTaxa.map(({ motivo }) => motivo))];
    motivos.forEach(motivo => {
        const meses = semTaxa.filter(item => item.motivo === motivo);
        const primeiro = mesPorExtenso(meses[0].mes);
        const ultimo = mesPorExtenso(meses[meses.length - 1].mes);
        const periodo = primeiro === ultimo ? `de ${primeiro}` : `de ${primeiro} a ${ultimo}`;
        anotarFalta(apuracao, `os juros ${periodo}: ${motivo}`);
        avisar(apuracao, meses[0].codigo, COMPONENTE, `Os juros ${periodo} não foram calculados: ${motivo}.`);
    });
};

const avisarMudancasNosJuros = (apuracao: Apuracao, periodos: readonly PeriodoLegal<RegraDeJuros>[]): void => {
    if (periodos.length < 2) return;
    const usados = periodos.map(periodo => `desde ${dataPorExtenso(periodo.desde)}, ${citar(periodo)}`).join('; ');
    avisar(apuracao, 'MUDANCA_DE_LEI', COMPONENTE, `A regra de juros mudou durante o atraso. Cada mês seguiu a lei que valia nele: ${usados}.`);
};

/** Juros do atraso no pagamento, mês a mês, pela lei de cada mês. */
export const apurarJuros = (
    apuracao: Apuracao,
    vencimento: string,
    multaDeMora: ComponenteMultaEJuros
): ComponenteMultaEJuros => {
    const { lei, imposto, obito } = apuracao;
    const pagamento = apuracao.pagamento!;
    if (pagamento <= vencimento) {
        return componenteZerado('EM_DIA', `Pago no prazo, que terminou em ${dataPorExtenso(vencimento)}.`, { prazoFinal: vencimento });
    }
    const inicioDoAtraso = somarDias(vencimento, 1);
    const contexto = {
        prazoFinal: vencimento,
        diasDeAtraso: diasEntre(vencimento, pagamento),
        mesesDeAtraso: mesesEntre(mesDaData(vencimento), mesDaData(pagamento)),
    };
    if (dependeDoObito(lei.jurosDeMora, pagamento, obito)) return semDado(apuracao, COMPONENTE, 'a data do óbito', contexto);

    const periodoInicial = periodoNaData(lei.jurosDeMora, inicioDoAtraso, obito);
    const apurados = apurar(lei.jurosDeMora, periodoInicial, vencimento, pagamento, obito);
    if (!apurados) {
        const regra = periodoInicial?.regra;
        const motivo = regra && 'motivo' in regra ? regra.motivo : 'o critério dos juros mudou durante o atraso';
        return semRegra(apuracao, COMPONENTE, motivo, { ...contexto, regras: periodoInicial ? [regraAplicada(periodoInicial)] : [] });
    }

    const regras = apurados.periodos.map(regraAplicada);
    apurados.periodos.forEach(periodo => avisarRessalvas(apuracao, COMPONENTE, periodo, pagamento));
    avisarMudancasNosJuros(apuracao, apurados.periodos);
    avisarMesesSemTaxa(apuracao, apurados.semTaxa);
    if (apurados.semTaxa.length > 0 && apurados.percentual === 0) {
        return componenteSemValor('INDETERMINADO', `Não calculado: ${apurados.semTaxa[0].motivo}.`, { ...contexto, regras });
    }

    const valorSobre = (juros: JurosApurados): number => {
        const multa = juros.incideSobreMultaDeMora ? multaDeMora.valor ?? 0 : 0;
        return aplicarPercentual(roundMoney(imposto + multa), juros.percentual);
    };
    const faltaAMulta = apurados.incideSobreMultaDeMora && multaDeMora.valor === null;
    const valor = valorSobre(apurados);

    if (apurados.correcaoNaoCalculada) {
        const falta = `a correção monetária do imposto: ${apurados.correcaoNaoCalculada}`;
        anotarFalta(apuracao, falta);
        avisar(apuracao, 'CORRECAO_NAO_CALCULADA', COMPONENTE, `Os juros foram calculados sobre o imposto sem correção. Falta ${falta}.`);
    }

    const comControversia = apurados.periodos.filter(periodo => periodo.controversia);
    const outros = comControversia.some(periodo => periodo.controversia!.outraRegra)
        ? apurar(lei.jurosDeMora.map(comAOutraLeitura), periodoInicial && comAOutraLeitura(periodoInicial), vencimento, pagamento, obito)
        : null;
    const valorPelaOutraLeitura = outros ? valorSobre(outros) : undefined;
    const controvertido = comControversia.length > 0 && (outros ? valorPelaOutraLeitura !== valor : valor > 0);
    if (controvertido) {
        const valores = valorPelaOutraLeitura === undefined
            ? ''
            : ` Neste caso: ${formatCurrency(valor)} pela leitura aplicada e ${formatCurrency(valorPelaOutraLeitura)} pela outra.`;
        comControversia.forEach(periodo => avisar(apuracao, 'REGRA_CONTROVERTIDA', COMPONENTE, `${periodo.controversia!.texto}${valores}`));
    }

    const parcial = apurados.semTaxa.length > 0 || apurados.correcaoNaoCalculada !== undefined || faltaAMulta;
    const base = apurados.incideSobreMultaDeMora ? 'do imposto com a multa de mora' : `de ${formatCurrency(imposto)}`;
    return {
        status: parcial ? 'PARCIAL' : 'CALCULADO',
        valor,
        percentual: apurados.percentual,
        ...contexto,
        regras,
        controvertido,
        ...(controvertido && valorPelaOutraLeitura !== undefined ? { valorPelaOutraLeitura } : {}),
        explicacao: `${percentualPorExtenso(apurados.percentual)} ${base}${parcial ? ', sem a parte que falta' : ''}.`,
        ...(apurados.meses.length > 0 ? { meses: apurados.meses } : {}),
    };
};

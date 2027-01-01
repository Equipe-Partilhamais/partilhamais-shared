"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.apurarMultaDeMora = void 0;
const formatters_1 = require("../../utils/formatters");
const comum_1 = require("./comum");
const datas_1 = require("./datas");
const percentual_1 = require("./percentual");
const COMPONENTE = 'MULTA_DE_MORA';
const DIAS_DO_MES_COMERCIAL = 30;
const diasDoLimite = ({ ateDias, prorrogaLimite }, vencimento) => {
    if (ateDias === undefined)
        return Infinity;
    return prorrogaLimite ? (0, datas_1.diasEntre)(vencimento, (0, datas_1.proximoDiaUtil)((0, datas_1.somarDias)(vencimento, ateDias))) : ateDias;
};
const percentualDaMora = ({ faixas, teto }, vencimento, pagamento) => {
    const dias = (0, datas_1.diasEntre)(vencimento, pagamento);
    const faixa = faixas.find(candidata => dias <= diasDoLimite(candidata, vencimento));
    const mesesCompletos = (0, datas_1.mesesCompletosEntre)(vencimento, pagamento);
    const diasRestantes = (0, datas_1.diasEntre)((0, datas_1.somarMeses)(vencimento, mesesCompletos), pagamento);
    const percentual = (faixa.percentual ?? 0) +
        (faixa.percentualPorDia ?? 0) * dias +
        (faixa.percentualPorMes ?? 0) * (mesesCompletos + diasRestantes / DIAS_DO_MES_COMERCIAL);
    return (0, percentual_1.limparPercentual)(Math.min(teto, percentual));
};
const valorDaMora = (regra, imposto, vencimento, pagamento) => {
    if (regra.tipo === 'NAO_CALCULADA')
        return null;
    return regra.tipo === 'SEM_PREVISAO' ? 0 : (0, percentual_1.aplicarPercentual)(imposto, percentualDaMora(regra, vencimento, pagamento));
};
/** Multa pelo atraso no pagamento espontâneo. Vale a lei do primeiro dia de atraso. */
const apurarMultaDeMora = (apuracao, vencimento, abertura) => {
    const { lei, imposto, obito } = apuracao;
    const pagamento = apuracao.pagamento;
    if (pagamento <= vencimento) {
        return (0, comum_1.componenteZerado)('EM_DIA', `Pago no prazo, que terminou em ${(0, datas_1.dataPorExtenso)(vencimento)}.`, { prazoFinal: vencimento });
    }
    const inicioDoAtraso = (0, datas_1.somarDias)(vencimento, 1);
    const contexto = { prazoFinal: vencimento, diasDeAtraso: (0, datas_1.diasEntre)(vencimento, pagamento) };
    if ((0, comum_1.dependeDoObito)(lei.multaDeMora, inicioDoAtraso, obito))
        return (0, comum_1.semDado)(apuracao, COMPONENTE, 'a data do óbito', contexto);
    const periodo = (0, comum_1.periodoNaData)(lei.multaDeMora, inicioDoAtraso, obito);
    if (!periodo) {
        return (0, comum_1.semRegra)(apuracao, COMPONENTE, `a multa de mora dos vencimentos até ${(0, datas_1.dataPorExtenso)(vencimento)} não está registrada no PartilhaMais`, contexto);
    }
    const { regra, controversia } = periodo;
    const regras = [(0, comum_1.regraAplicada)(periodo)];
    if (regra.tipo === 'NAO_CALCULADA')
        return (0, comum_1.semRegra)(apuracao, COMPONENTE, regra.motivo, { ...contexto, regras });
    (0, comum_1.avisarPossivelFeriado)(apuracao, COMPONENTE, vencimento, pagamento);
    (0, comum_1.avisarRessalvas)(apuracao, COMPONENTE, periodo, inicioDoAtraso);
    if (regra.tipo === 'SEM_PREVISAO')
        return (0, comum_1.componenteZerado)('NAO_PREVISTO', regra.motivo, { ...contexto, regras });
    if (regra.naoAcumulaComAbertura && (abertura.valor ?? 0) > 0) {
        return (0, comum_1.componenteZerado)('NAO_PREVISTO', 'A lei cobra a multa uma só vez, e ela já entrou pelo atraso do inventário.', { ...contexto, regras });
    }
    const percentual = percentualDaMora(regra, vencimento, pagamento);
    const valor = (0, percentual_1.aplicarPercentual)(imposto, percentual);
    (0, comum_1.avisarMudancaDeLei)(apuracao, COMPONENTE, lei.multaDeMora, periodo, inicioDoAtraso);
    const atual = (0, comum_1.periodoNaData)(lei.multaDeMora, pagamento, obito);
    if (atual !== periodo)
        (0, comum_1.avisarLeiMaisBenefica)(apuracao, COMPONENTE, atual, valor, valorDaMora(atual.regra, imposto, vencimento, pagamento));
    if (regra.sobreValorCorrigidoPor) {
        const falta = `a correção do imposto pelo índice ${regra.sobreValorCorrigidoPor}, sobre a qual incide a multa de mora`;
        (0, comum_1.anotarFalta)(apuracao, falta);
        (0, comum_1.avisar)(apuracao, 'CORRECAO_NAO_CALCULADA', COMPONENTE, `A multa de mora foi calculada sobre o imposto sem correção: falta ${falta}.`);
    }
    const valorPelaOutraLeitura = controversia?.outraRegra && valorDaMora(controversia.outraRegra, imposto, vencimento, pagamento);
    const controvertido = controversia !== undefined && (controversia.outraRegra ? valorPelaOutraLeitura !== valor : valor > 0);
    if (controvertido) {
        const valores = typeof valorPelaOutraLeitura === 'number'
            ? ` Neste caso: ${(0, formatters_1.formatCurrency)(valor)} pela leitura aplicada e ${(0, formatters_1.formatCurrency)(valorPelaOutraLeitura)} pela outra.`
            : '';
        (0, comum_1.avisar)(apuracao, 'REGRA_CONTROVERTIDA', COMPONENTE, `${controversia.texto}${valores}`);
    }
    return {
        status: regra.sobreValorCorrigidoPor ? 'PARCIAL' : 'CALCULADO',
        valor,
        percentual,
        teto: regra.teto,
        ...contexto,
        regras,
        controvertido,
        ...(controvertido && typeof valorPelaOutraLeitura === 'number' ? { valorPelaOutraLeitura } : {}),
        explicacao: `${contexto.diasDeAtraso} ${contexto.diasDeAtraso === 1 ? 'dia' : 'dias'} depois do vencimento, em ${(0, datas_1.dataPorExtenso)(vencimento)}: ` +
            `${(0, percentual_1.percentualPorExtenso)(percentual)} de ${(0, formatters_1.formatCurrency)(imposto)}.`,
    };
};
exports.apurarMultaDeMora = apurarMultaDeMora;

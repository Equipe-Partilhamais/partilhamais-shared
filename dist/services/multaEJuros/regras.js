"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SELIC_MAIS_UM_NO_PAGAMENTO = exports.moraPorDia = exports.aposDiasDeAtraso = exports.aposDiasDoObito = exports.multaPercentual = exports.naoCalculada = exports.semPrevisao = void 0;
const semPrevisao = (motivo) => ({ tipo: 'SEM_PREVISAO', motivo });
exports.semPrevisao = semPrevisao;
const naoCalculada = (situacao, motivo) => ({
    tipo: 'NAO_CALCULADA',
    situacao,
    motivo,
});
exports.naoCalculada = naoCalculada;
const multaPercentual = (prazo, ...degraus) => ({
    tipo: 'MULTA_POR_ATRASO',
    prazo,
    penalidade: { forma: 'PERCENTUAL', degraus },
});
exports.multaPercentual = multaPercentual;
/** Degrau que começa depois de tantos dias do óbito. */
const aposDiasDoObito = (percentual, dias) => ({
    percentual,
    quando: { contadoDe: 'OBITO', passarDe: { dias } },
});
exports.aposDiasDoObito = aposDiasDoObito;
/** Degrau que começa depois de tantos dias do fim do prazo. */
const aposDiasDeAtraso = (percentual, dias) => ({
    percentual,
    quando: { contadoDe: 'FIM_DO_PRAZO', passarDe: { dias } },
});
exports.aposDiasDeAtraso = aposDiasDeAtraso;
const moraPorDia = (percentualPorDia, teto) => ({
    tipo: 'MULTA_DE_MORA',
    faixas: [{ percentualPorDia }],
    teto,
});
exports.moraPorDia = moraPorDia;
/** SELIC dos meses seguintes ao do vencimento, até o anterior ao do pagamento, mais 1% no do pagamento. */
exports.SELIC_MAIS_UM_NO_PAGAMENTO = {
    tipo: 'JUROS_MENSAIS',
    nosMesesSeguintes: 'SELIC',
    noMesDoPagamento: 1,
    pagoNoMesDoVencimento: 0,
};

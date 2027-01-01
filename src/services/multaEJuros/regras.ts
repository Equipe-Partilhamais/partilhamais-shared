import type {
    DegrauDeMulta,
    JurosMensais,
    MultaDeMora,
    MultaPorAtraso,
    PrazoLegal,
    RegraNaoCalculada,
    SemPrevisao,
} from './tipos';

export const semPrevisao = (motivo: string): SemPrevisao => ({ tipo: 'SEM_PREVISAO', motivo });

export const naoCalculada = (situacao: RegraNaoCalculada['situacao'], motivo: string): RegraNaoCalculada => ({
    tipo: 'NAO_CALCULADA',
    situacao,
    motivo,
});

export const multaPercentual = (prazo: PrazoLegal, ...degraus: DegrauDeMulta[]): MultaPorAtraso => ({
    tipo: 'MULTA_POR_ATRASO',
    prazo,
    penalidade: { forma: 'PERCENTUAL', degraus },
});

/** Degrau que começa depois de tantos dias do óbito. */
export const aposDiasDoObito = (percentual: number, dias: number): DegrauDeMulta => ({
    percentual,
    quando: { contadoDe: 'OBITO', passarDe: { dias } },
});

/** Degrau que começa depois de tantos dias do fim do prazo. */
export const aposDiasDeAtraso = (percentual: number, dias: number): DegrauDeMulta => ({
    percentual,
    quando: { contadoDe: 'FIM_DO_PRAZO', passarDe: { dias } },
});

export const moraPorDia = (percentualPorDia: number, teto: number): MultaDeMora => ({
    tipo: 'MULTA_DE_MORA',
    faixas: [{ percentualPorDia }],
    teto,
});

/** SELIC dos meses seguintes ao do vencimento, até o anterior ao do pagamento, mais 1% no do pagamento. */
export const SELIC_MAIS_UM_NO_PAGAMENTO: JurosMensais = {
    tipo: 'JUROS_MENSAIS',
    nosMesesSeguintes: 'SELIC',
    noMesDoPagamento: 1,
    pagoNoMesDoVencimento: 0,
};

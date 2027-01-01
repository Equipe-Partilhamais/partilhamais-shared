import type { DegrauDeMulta, JurosMensais, MultaDeMora, MultaPorAtraso, PrazoLegal, RegraNaoCalculada, SemPrevisao } from './tipos';
export declare const semPrevisao: (motivo: string) => SemPrevisao;
export declare const naoCalculada: (situacao: RegraNaoCalculada["situacao"], motivo: string) => RegraNaoCalculada;
export declare const multaPercentual: (prazo: PrazoLegal, ...degraus: DegrauDeMulta[]) => MultaPorAtraso;
/** Degrau que começa depois de tantos dias do óbito. */
export declare const aposDiasDoObito: (percentual: number, dias: number) => DegrauDeMulta;
/** Degrau que começa depois de tantos dias do fim do prazo. */
export declare const aposDiasDeAtraso: (percentual: number, dias: number) => DegrauDeMulta;
export declare const moraPorDia: (percentualPorDia: number, teto: number) => MultaDeMora;
/** SELIC dos meses seguintes ao do vencimento, até o anterior ao do pagamento, mais 1% no do pagamento. */
export declare const SELIC_MAIS_UM_NO_PAGAMENTO: JurosMensais;

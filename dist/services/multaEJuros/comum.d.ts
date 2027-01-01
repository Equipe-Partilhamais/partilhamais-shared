import type { UF } from '../../types';
import type { AvisoMultaEJuros, ComponenteMultaEJuros, LeiDeMultaEJuros, NomeDoComponente, PeriodoLegal, RegraAplicada, StatusDoComponente, ViaDoInventario } from './tipos';
/** Os dados do caso já validados, e o que o cálculo vai anotando pelo caminho. */
export interface Apuracao {
    uf: UF;
    lei: LeiDeMultaEJuros;
    imposto: number;
    obito?: string;
    pagamento?: string;
    via?: ViaDoInventario;
    avisos: AvisoMultaEJuros[];
    faltando: string[];
}
export declare const avisar: (apuracao: Apuracao, codigo: AvisoMultaEJuros["codigo"], componente: NomeDoComponente, mensagem: string) => void;
export declare const anotarFalta: (apuracao: Apuracao, falta: string) => void;
export declare const regraAplicada: ({ desde, norma, artigo, url, fonte }: PeriodoLegal<unknown>) => RegraAplicada;
export declare const citar: ({ norma, artigo }: PeriodoLegal<unknown>) => string;
export declare const componenteSemValor: (status: Extract<StatusDoComponente, "NAO_INFORMADO" | "INDETERMINADO">, explicacao: string, complemento?: Partial<ComponenteMultaEJuros>) => ComponenteMultaEJuros;
export declare const componenteZerado: (status: Extract<StatusDoComponente, "EM_DIA" | "NAO_PREVISTO">, explicacao: string, complemento?: Partial<ComponenteMultaEJuros>) => ComponenteMultaEJuros;
/** Falta um dado do caso: registra o que falta e devolve o componente sem valor. */
export declare const semDado: (apuracao: Apuracao, componente: NomeDoComponente, falta: string, complemento?: Partial<ComponenteMultaEJuros>) => ComponenteMultaEJuros;
/** Falta a regra: registra o motivo e devolve o componente sem valor. */
export declare const semRegra: (apuracao: Apuracao, componente: NomeDoComponente, motivo: string, complemento?: Partial<ComponenteMultaEJuros>) => ComponenteMultaEJuros;
/** Períodos que alcançam o óbito, do mais antigo ao mais novo. */
export declare const periodosDoObito: <Regra>(periodos: readonly PeriodoLegal<Regra>[], obito?: string) => readonly PeriodoLegal<Regra>[];
export declare const periodoNaData: <Regra>(periodos: readonly PeriodoLegal<Regra>[], data: string, obito?: string) => PeriodoLegal<Regra> | undefined;
/** A regra da data depende de quando a pessoa morreu, e isso não foi informado? */
export declare const dependeDoObito: (periodos: readonly PeriodoLegal<unknown>[], data: string, obito?: string) => boolean;
export declare const avisarRessalvas: (apuracao: Apuracao, componente: NomeDoComponente, periodo: PeriodoLegal<unknown>, inicioDoAtraso: string) => void;
/** Diz que a lei mudou no meio do caminho e qual foi usada. */
export declare const avisarMudancaDeLei: <Regra>(apuracao: Apuracao, componente: NomeDoComponente, periodos: readonly PeriodoLegal<Regra>[], usado: PeriodoLegal<Regra>, inicioDoAtraso: string) => void;
/** CTN, art. 106, II: a penalidade menor de lei posterior alcança o ato ainda não julgado em definitivo. */
export declare const avisarLeiMaisBenefica: (apuracao: Apuracao, componente: NomeDoComponente, atual: PeriodoLegal<unknown>, valorAplicado: number, valorPelaLeiAtual: number | null) => void;
/** O atraso de poucos dias pode não existir se o último dia do prazo foi feriado. */
export declare const avisarPossivelFeriado: (apuracao: Apuracao, componente: NomeDoComponente, prazoFinal: string, dataDoAto: string) => void;
export declare const avisarProrrogacao: (apuracao: Apuracao, componente: NomeDoComponente, ultimoDia: string, prorrogado: string) => void;
export interface UnidadeFiscalNaData {
    nome: string;
    /** `null`: a série não cobre a data. */
    valor: number | null;
}
export declare const unidadeFiscalNaData: ({ uf, lei }: Apuracao, data: string) => UnidadeFiscalNaData;

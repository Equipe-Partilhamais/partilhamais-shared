import type { PrazoLegal } from './tipos';
/** A data normalizada, ou `null` se não existir no calendário (30 de fevereiro, texto livre). */
export declare const normalizarData: (data?: string | null) => string | null;
export declare const somarDias: (data: string, dias: number) => string;
export declare const diasEntre: (inicio: string, fim: string) => number;
/** Mesmo dia do mês de destino ou, se ele não existir, o último dia desse mês. */
export declare const somarMeses: (data: string, meses: number) => string;
export declare const somarPrazo: (data: string, prazo: PrazoLegal) => string;
/** Primeiro dia que não seja sábado nem domingo. Feriado não entra: varia por Estado e por ano. */
export declare const proximoDiaUtil: (data: string) => string;
export declare const mesDaData: (data: string) => string;
export declare const somarAoMes: (mes: string, quantidade: number) => string;
export declare const mesesEntre: (mesInicial: string, mesFinal: string) => number;
export declare const ehUltimoDiaDoMes: (data: string) => boolean;
/** Meses completos, de data a data, entre o início e o fim. */
export declare const mesesCompletosEntre: (inicio: string, fim: string) => number;
export declare const dataPorExtenso: (data: string) => string;
export declare const mesPorExtenso: (mes: string) => string;

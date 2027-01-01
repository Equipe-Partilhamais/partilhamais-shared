export declare const FONTE_SELIC_MENSAL: {
    readonly nome: "Banco Central do Brasil, SGS, série 4390 (SELIC acumulada no mês)";
    readonly url: "https://api.bcb.gov.br/dados/serie/bcdata.sgs.4390/dados?formato=json";
    readonly consultadaEm: "2026-12-31";
    readonly conferidaCom: "https://sicalc.receita.fazenda.gov.br/sicalc/selic/consulta";
};
/** Taxa do mês (AAAA-MM), em porcentagem. `null`: o mês não tem taxa publicada nesta série. */
export declare const selicDoMes: (mes: string) => number | null;
/** Último mês com taxa publicada (AAAA-MM). Depois dele, os juros saem parciais. */
export declare const ULTIMO_MES_DA_SELIC: string;

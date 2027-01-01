/**
 * Ritmo de publicação da unidade. MENSAL não é detalhe de cadastro: na UPF/MT e na UFR-PB o
 * índice muda TODO mês, e usar o ponto de outro mês é usar competência errada. Por isso a série
 * mensal só considera coberto o mês que tem vigência própria — ver `resolveVigencia`.
 */
export type FiscalUnitPeriodicidade = 'ANUAL' | 'MENSAL';
export interface FiscalUnitVigencia {
    /** Início da vigência do valor, em AAAA-MM-DD. */
    vigenciaInicio: string;
    /**
     * Último dia em que o valor vale (AAAA-MM-DD, inclusive). Obrigatório nos pontos anteriores a
     * 2025: é o que impede um ano ou mês que não foi achado de sair com o valor do vizinho.
     */
    vigenciaFim?: string;
    /** Nome da unidade neste período, quando a lei da época usava outra (ex.: UFIR). */
    unidade?: string;
    value: number;
    source: string;
    /**
     * O valor foi conferido na SEFAZ estadual por um responsável identificado?
     * Levantar a norma em fonte oficial NÃO é conferir: a conferência exige assinatura humana
     * de um advogado do escritório. Enquanto for `false`, o cálculo sai com ressalva.
     */
    conferida: boolean;
}
export interface FiscalUnit {
    id: string;
    name: string;
    value: number;
    vigenciaInicio: string;
    source: string;
    description: string;
    periodicidade: FiscalUnitPeriodicidade;
    /**
     * true quando a série não cobre a data consultada e o valor devolvido é apenas o último
     * conhecido. Quem exibe o cálculo precisa ressalvar — o número está desatualizado.
     */
    outdated: boolean;
    /**
     * true quando a série é mensal e o mês do fato gerador não tem vigência publicada. O valor
     * vem do mês anterior, o que muda a faixa do imposto; nunca pode passar em silêncio.
     */
    lacunaNaSerie: boolean;
    /** false enquanto ninguém conferiu o índice na SEFAZ estadual. Independe de `outdated`. */
    conferida: boolean;
}
export declare const fiscalUnitsApi: {
    /**
     * Valor da unidade fiscal da UF vigente na data informada (data do óbito/doação).
     * Sem `referenceDate` devolve o último ponto conhecido, já marcado como `outdated`.
     * Devolve `null` para UF sem série.
     */
    getUnit: (uf: string, referenceDate?: string) => FiscalUnit | null;
    getAllUnits: (referenceDate?: string) => FiscalUnit[];
    /** Séries cuja última vigência conhecida é anterior ao ano informado — insumo externo pendente. */
    listSeriesPendentes: (year: number) => {
        uf: string;
        name: string;
        ultimaVigencia: string;
    }[];
    /**
     * Meses do ano informado sem vigência própria numa série mensal (retorna vazio para série
     * anual). É o que permite à tela avisar de antemão qual competência vai sair com ressalva.
     */
    listLacunasMensais: (uf: string, year: number) => string[];
};

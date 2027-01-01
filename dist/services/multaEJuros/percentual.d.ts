/** Tira o ruído binário das somas de taxas (0,1 + 0,2), sem perder casa que a lei use. */
export declare const limparPercentual: (percentual: number) => number;
/**
 * Percentual de um valor em reais, arredondado ao centavo com o empate para cima, como no resto do
 * motor. A conta é feita em inteiros: em ponto flutuante, 1,005 viraria 1,00.
 */
export declare const aplicarPercentual: (valor: number, percentual: number) => number;
export declare const percentualPorExtenso: (percentual: number) => string;

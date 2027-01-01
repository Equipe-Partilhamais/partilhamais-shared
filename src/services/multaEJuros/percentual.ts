import { fromCents, toCents } from '../../utils/money';

const CASAS_DO_PERCENTUAL = 1_000_000;

/** Tira o ruído binário das somas de taxas (0,1 + 0,2), sem perder casa que a lei use. */
export const limparPercentual = (percentual: number): number =>
    Math.round(percentual * CASAS_DO_PERCENTUAL) / CASAS_DO_PERCENTUAL;

/**
 * Percentual de um valor em reais, arredondado ao centavo com o empate para cima, como no resto do
 * motor. A conta é feita em inteiros: em ponto flutuante, 1,005 viraria 1,00.
 */
export const aplicarPercentual = (valor: number, percentual: number): number => {
    const numerador = BigInt(toCents(valor)) * BigInt(Math.round(percentual * CASAS_DO_PERCENTUAL));
    const denominador = BigInt(100 * CASAS_DO_PERCENTUAL);
    return fromCents(Number((numerador * BigInt(2) + denominador) / (denominador * BigInt(2))));
};

export const percentualPorExtenso = (percentual: number): string =>
    `${percentual.toLocaleString('pt-BR', { maximumFractionDigits: 4 })}%`;

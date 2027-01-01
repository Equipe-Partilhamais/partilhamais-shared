"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.percentualPorExtenso = exports.aplicarPercentual = exports.limparPercentual = void 0;
const money_1 = require("../../utils/money");
const CASAS_DO_PERCENTUAL = 1000000;
/** Tira o ruído binário das somas de taxas (0,1 + 0,2), sem perder casa que a lei use. */
const limparPercentual = (percentual) => Math.round(percentual * CASAS_DO_PERCENTUAL) / CASAS_DO_PERCENTUAL;
exports.limparPercentual = limparPercentual;
/**
 * Percentual de um valor em reais, arredondado ao centavo com o empate para cima, como no resto do
 * motor. A conta é feita em inteiros: em ponto flutuante, 1,005 viraria 1,00.
 */
const aplicarPercentual = (valor, percentual) => {
    const numerador = BigInt((0, money_1.toCents)(valor)) * BigInt(Math.round(percentual * CASAS_DO_PERCENTUAL));
    const denominador = BigInt(100 * CASAS_DO_PERCENTUAL);
    return (0, money_1.fromCents)(Number((numerador * BigInt(2) + denominador) / (denominador * BigInt(2))));
};
exports.aplicarPercentual = aplicarPercentual;
const percentualPorExtenso = (percentual) => `${percentual.toLocaleString('pt-BR', { maximumFractionDigits: 4 })}%`;
exports.percentualPorExtenso = percentualPorExtenso;

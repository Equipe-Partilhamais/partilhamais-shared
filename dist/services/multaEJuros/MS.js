"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MS = void 0;
const regras_1 = require("./regras");
const BASE_OFICIAL = 'http://aacpdappls.net.ms.gov.br/appls/legislacao/secoge/govato.nsf';
const CODIGO_TRIBUTARIO = {
    norma: 'Lei/MS nº 1.810/1997',
    url: `${BASE_OFICIAL}/448b683bce4ca84704256c0b00651e9d/037448c46af3acaf04256d410048094b?OpenDocument`,
    fonte: 'OFICIAL',
};
const redacao = (lei) => ({ ...CODIGO_TRIBUTARIO, norma: `Lei/MS nº 1.810/1997, redação da Lei nº ${lei}` });
const DECRETO_16495 = {
    norma: 'Decreto/MS nº 16.495/2024, redação do Decreto nº 16.542/2024',
    url: `${BASE_OFICIAL}/fd8600de8a55c7fc04256b210079ce25/e145cbde0155107d04258b8e0044b4f0?OpenDocument`,
    fonte: 'OFICIAL',
};
exports.MS = {
    consultadaEm: '2026-12-31',
    aberturaDoInventario: [
        { ...CODIGO_TRIBUTARIO, desde: '2000-01-01', artigo: 'art. 135, § 1º', regra: (0, regras_1.multaPercentual)({ dias: 30 }, { percentual: 20 }) },
        { ...redacao('4.425/2013'), desde: '2013-11-08', artigo: 'art. 135, § 1º', regra: (0, regras_1.multaPercentual)({ dias: 60 }, { percentual: 20 }) },
        { ...redacao('6.124/2023'), desde: '2023-10-10', artigo: 'art. 135, § 1º', regra: (0, regras_1.multaPercentual)({ meses: 2 }, { percentual: 20 }) },
    ],
    multaDeMora: [
        {
            ...CODIGO_TRIBUTARIO,
            desde: '2000-01-01',
            artigo: 'art. 135, II',
            regra: (0, regras_1.naoCalculada)('NAO_LOCALIZADA', 'até 16/12/2021 a lei de Mato Grosso do Sul só trazia a multa de 50% por falta de pagamento, sem regra para quem pagava antes da autuação'),
        },
        {
            // 50% do imposto, reduzidos a 20% do próprio valor para quem paga a guia antes da autuação: 10% do imposto.
            ...redacao('5.803/2021'),
            desde: '2021-12-17',
            artigo: 'art. 135, II e § 2º, I',
            regra: { tipo: 'MULTA_DE_MORA', faixas: [{ percentual: 10 }], teto: 10 },
            controversia: {
                texto: 'Em Mato Grosso do Sul não há multa de mora própria do ITCD. O cálculo usa a multa de 50% por falta de recolhimento no prazo regulamentar, reduzida a um quinto para quem paga antes da autuação (10% do imposto); a outra leitura parte dos 75% do inciso I, que também cita quem não recolhe "nos prazos legais" (15%).',
                outraRegra: { tipo: 'MULTA_DE_MORA', faixas: [{ percentual: 15 }], teto: 15 },
                pergunta: 'Em Mato Grosso do Sul, quem paga o ITCD atrasado antes da autuação deve 20% da multa de 50% ou da de 75% (Lei nº 1.810/1997, art. 135, I, II e § 2º, I)?',
            },
        },
    ],
    jurosDeMora: [
        {
            ...CODIGO_TRIBUTARIO,
            desde: '2000-01-01',
            artigo: 'arts. 278 a 285, redação anterior',
            regra: (0, regras_1.naoCalculada)('DEPENDE_DE_INDICE', 'até 2022 Mato Grosso do Sul cobrava 1% ao mês sobre o imposto corrigido pela UAM-MS, correção que o sistema não calcula'),
        },
        // A Lei nº 6.033 é de 26/12/2022: janeiro de 2023 é o primeiro mês inteiro sob ela.
        { ...redacao('6.033/2022'), desde: '2023-01-01', artigo: 'art. 285 e § 2º', regra: regras_1.SELIC_MAIS_UM_NO_PAGAMENTO },
    ],
    prazoDePagamento: [
        {
            ...DECRETO_16495,
            desde: '2000-01-01',
            artigo: 'art. 26',
            texto: 'Para óbitos até a publicação do decreto (04/09/2024), 365 dias contados dela, com as exceções do parágrafo único.',
        },
        {
            ...DECRETO_16495,
            desde: '2024-09-05',
            artigo: 'art. 8º, parágrafo único, I',
            texto: 'Antes da sentença ou da escritura, e no máximo em um ano da abertura da sucessão.',
            contadoDoObito: { prazo: { meses: 12 }, vencimentoNasVias: ['JUDICIAL', 'EXTRAJUDICIAL'] },
        },
    ],
    outrasPenalidades: [
        'Autuação: 50% ou 75% do imposto, com reduções conforme o momento do pagamento (Lei nº 1.810/1997, art. 135).',
        'Declaração falsa ou inexata para sonegar: 100% do imposto (art. 136).',
    ],
};

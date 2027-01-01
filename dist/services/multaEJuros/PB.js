"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PB = void 0;
const regras_1 = require("./regras");
const LEI_5123 = {
    norma: 'Lei/PB nº 5.123/1989',
    url: 'https://www.sefaz.pb.gov.br/legislacao/34-leis/66-itcd/6138-lei-n-5-123-de-27-de-janeiro-de-1990',
    fonte: 'OFICIAL',
};
const redacao = (lei) => ({ ...LEI_5123, norma: `Lei/PB nº 5.123/1989, redação da Lei nº ${lei}` });
exports.PB = {
    consultadaEm: '2026-12-31',
    aberturaDoInventario: [
        { ...LEI_5123, desde: '2000-01-01', artigo: 'art. 19', regra: (0, regras_1.multaPercentual)({ dias: 30 }, { percentual: 10 }) },
        { ...redacao('10.136/2013'), desde: '2014-02-01', artigo: 'art. 19', regra: (0, regras_1.multaPercentual)({ dias: 60 }, { percentual: 10 }) },
        { ...redacao('13.347/2024'), desde: '2024-08-28', artigo: 'art. 19', regra: (0, regras_1.multaPercentual)({ dias: 180 }, { percentual: 10 }) },
    ],
    multaDeMora: [
        {
            ...LEI_5123,
            desde: '2000-01-01',
            artigo: 'art. 17, I',
            regra: (0, regras_1.naoCalculada)('NAO_LOCALIZADA', 'até 31/01/2014 a lei da Paraíba só trazia a multa de 50% por falta de recolhimento, sem multa de mora para quem pagava por conta própria'),
        },
        { ...redacao('10.136/2013'), desde: '2014-02-01', artigo: 'art. 16-C, II', regra: (0, regras_1.moraPorDia)(0.33, 20) },
    ],
    jurosDeMora: [
        {
            ...LEI_5123,
            desde: '2000-01-01',
            artigo: 'sem artigo sobre o tema',
            regra: (0, regras_1.naoCalculada)('NAO_LOCALIZADA', 'a regra de juros do ITCD da Paraíba anterior a 01/02/2014 não foi localizada'),
        },
        { ...redacao('10.136/2013'), desde: '2014-02-01', artigo: 'art. 16-C, I', regra: regras_1.SELIC_MAIS_UM_NO_PAGAMENTO },
    ],
    prazoDePagamento: [
        { ...LEI_5123, desde: '2000-01-01', artigo: 'art. 13', texto: '30 dias da ciência da sentença que homologa o cálculo ou a partilha amigável.' },
    ],
    outrasPenalidades: [
        'Autuação por falta de recolhimento no prazo: 30% do imposto (Lei nº 5.123, art. 17, I).',
        'Declaração falsa ou inexata com intuito de fraude: 60% do imposto (art. 17, II).',
    ],
};

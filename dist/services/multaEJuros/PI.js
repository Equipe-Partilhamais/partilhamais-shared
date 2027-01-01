"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PI = void 0;
const regras_1 = require("./regras");
const SEFAZ_PIAUI = 'https://portaldalegislacao.sefaz.pi.gov.br/Arquivos/ARQUIVOS_CHRONUS/ARQUIVO_PRINCIPAL_LEGISLACAO';
const LEI_4261 = { norma: 'Lei/PI nº 4.261/1989', url: `${SEFAZ_PIAUI}/2082/Lei_n_4.261_1989.pdf`, fonte: 'OFICIAL' };
const LEI_6875 = { norma: 'Lei/PI nº 6.875/2016', url: `${SEFAZ_PIAUI}/444/Lei_n_6.875_2016.pdf`, fonte: 'OFICIAL' };
const redacao = (lei) => ({ ...LEI_4261, norma: `Lei/PI nº 4.261/1989, redação da Lei nº ${lei}` });
exports.PI = {
    consultadaEm: '2026-12-31',
    aberturaDoInventario: [
        { ...LEI_4261, desde: '2000-01-01', artigo: 'art. 14, redação original', regra: (0, regras_1.multaPercentual)({ dias: 60 }, { percentual: 10 }) },
        {
            ...redacao('6.043/2010'),
            desde: '2010-12-30',
            artigo: 'art. 25, I',
            regra: (0, regras_1.multaPercentual)({ dias: 60 }, { percentual: 10 }, (0, regras_1.aposDiasDeAtraso)(20, 180)),
            controversia: {
                texto: 'No Piauí, de 30/12/2010 a 22/12/2015, a multa do inventário subia para 20% se o atraso passasse de 180 dias. O cálculo conta os 180 dias do fim do prazo de 60; a outra leitura conta do óbito.',
                outraRegra: (0, regras_1.multaPercentual)({ dias: 60 }, { percentual: 10 }, (0, regras_1.aposDiasDoObito)(20, 180)),
                pergunta: 'No Piauí, de 2010 a 2015, os 180 dias da multa de 20% (Lei nº 4.261/1989, art. 25, I) contavam do óbito ou do fim do prazo de 60 dias?',
            },
        },
        { ...redacao('6.744/2015'), desde: '2015-12-23', artigo: 'art. 25, I', regra: (0, regras_1.multaPercentual)({ dias: 60 }, { percentual: 10 }) },
        { ...redacao('7.157/2018'), desde: '2018-12-04', artigo: 'art. 25, I', regra: (0, regras_1.multaPercentual)({ meses: 2 }, { percentual: 10 }) },
    ],
    multaDeMora: [
        {
            ...LEI_4261,
            desde: '2000-01-01',
            artigo: 'arts. 20 a 22',
            regra: {
                tipo: 'MULTA_DE_MORA',
                faixas: [{ ateDias: 30, percentual: 5 }, { ateDias: 60, percentual: 10 }, { percentual: 15 }],
                teto: 15,
                sobreValorCorrigidoPor: 'UFR-PI',
            },
        },
        {
            ...LEI_6875,
            desde: '2017-01-02',
            artigo: 'art. 2º, II',
            regra: (0, regras_1.moraPorDia)(0.33, 20),
            ressalvas: [
                { texto: 'No Piauí, o texto compilado da Lei nº 4.261/1989 ainda mostra a mora antiga (arts. 20 a 22: 5%, 10% ou 15%). O cálculo usa a lei posterior, que a substituiu.' },
            ],
        },
    ],
    jurosDeMora: [
        {
            ...LEI_4261,
            desde: '2000-01-01',
            artigo: 'arts. 20 a 22',
            regra: (0, regras_1.naoCalculada)('DEPENDE_DE_INDICE', 'até 01/01/2017 o Piauí cobrava 1% ao mês sobre o imposto corrigido pela UFR-PI, correção que o sistema não calcula'),
        },
        { ...LEI_6875, desde: '2017-01-02', artigo: 'art. 2º, I', regra: regras_1.SELIC_MAIS_UM_NO_PAGAMENTO },
    ],
    prazoDePagamento: [
        {
            ...redacao('6.744/2015'),
            desde: '2015-12-23',
            artigo: 'art. 18, I',
            texto: '60 dias do cálculo do imposto pela Fazenda e da ciência da homologação.',
        },
    ],
    outrasPenalidades: ['Lançamento de ofício: 100% do imposto (Lei nº 4.261/1989, art. 25, II, "a").'],
};

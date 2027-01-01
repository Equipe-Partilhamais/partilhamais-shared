"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SE = void 0;
const regras_1 = require("./regras");
const ASSEMBLEIA = 'https://aleselegis.al.se.leg.br/Arquivo/Documents/legislacao/html';
const LEI_2704 = { norma: 'Lei/SE nº 2.704/1989', url: `${ASSEMBLEIA}/L27041989.html`, fonte: 'OFICIAL' };
const LEI_7724 = { norma: 'Lei/SE nº 7.724/2013', url: `${ASSEMBLEIA}/L77242013.html`, fonte: 'OFICIAL' };
exports.SE = {
    consultadaEm: '2027-01-01',
    aberturaDoInventario: [
        { ...LEI_2704, desde: '2000-01-01', artigo: 'art. 24', regra: (0, regras_1.semPrevisao)('A lei da época não multava o atraso na abertura do inventário.') },
        { ...LEI_7724, desde: '2013-11-11', artigo: 'art. 27, I', regra: (0, regras_1.multaPercentual)({ dias: 60 }, { percentual: 10 }) },
        {
            ...LEI_7724,
            norma: 'Lei/SE nº 7.724/2013, redação da Lei nº 8.348/2017',
            desde: '2017-12-26',
            artigo: 'art. 27, I',
            regra: (0, regras_1.multaPercentual)({ dias: 120 }, { percentual: 20 }),
        },
    ],
    multaDeMora: [
        {
            ...LEI_2704,
            desde: '2000-01-01',
            artigo: 'art. 24',
            regra: {
                tipo: 'MULTA_DE_MORA',
                faixas: [{ ateDias: 15, percentual: 10 }, { ateDias: 45, percentual: 20 }, { percentual: 40 }],
                teto: 40,
                sobreValorCorrigidoPor: 'UFP/SE',
            },
        },
        {
            ...LEI_7724,
            desde: '2013-11-11',
            artigo: 'art. 29 e § 1º',
            regra: { tipo: 'MULTA_DE_MORA', faixas: [{ percentualPorMes: 4 }], teto: 12, sobreValorCorrigidoPor: 'UFP/SE' },
            ressalvas: [{ texto: 'Em Sergipe, a fração de mês da multa de mora é proporcional aos dias, mas a lei não diz o divisor. O cálculo usa 30 dias.' }],
        },
    ],
    jurosDeMora: [
        {
            ...LEI_7724,
            desde: '2000-01-01',
            artigo: 'arts. 29, §§ 2º e 3º, e 30, redação anterior',
            regra: (0, regras_1.naoCalculada)('DEPENDE_DE_INDICE', 'até 22/07/2025 Sergipe cobrava 1% ao mês mais a correção pela UFP/SE, que o sistema não calcula'),
        },
        {
            ...LEI_7724,
            norma: 'Lei/SE nº 7.724/2013, redação da Lei nº 9.708/2025',
            desde: '2025-07-23',
            artigo: 'arts. 29, § 2º, e 30, § 1º',
            regra: (0, regras_1.naoCalculada)('DEPENDE_DE_INDICE', 'desde 23/07/2025 Sergipe não cobra juros, só a correção do imposto pela UFP/SE, que o sistema não calcula'),
        },
    ],
    prazoDePagamento: [
        {
            norma: 'Decreto/SE nº 29.994/2015',
            url: 'http://legislacaoonline.sefaz.se.gov.br:17501/ITCMD/Decretos/2015/dec29994-15.pdf',
            fonte: 'OFICIAL',
            desde: '2015-05-05',
            artigo: 'art. 23, I',
            texto: 'Antes da escritura; no inventário judicial, 30 dias do trânsito em julgado da sentença que homologa o cálculo ou a partilha amigável, se o juiz não fixar outro prazo.',
        },
    ],
    // Decreto nº 29.994/2015, art. 20, §§ 1º e 2º, redação do Decreto nº 931/2025.
    prorrogaSoDentroDoMes: true,
    outrasPenalidades: ['Auto de infração: 50% do imposto, com desconto de até 70% (Lei nº 7.724/2013, arts. 27, II, e 28).'],
};

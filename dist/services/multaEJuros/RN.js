"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RN = void 0;
const regras_1 = require("./regras");
const PASTA_DA_SEFAZ = 'https://www.sefaz.rn.gov.br/documentos/Impostos/Legisla%C3%A7%C3%A3o/ITCD/';
const REGULAMENTO = { norma: 'Decreto/RN nº 22.063/2010', url: PASTA_DA_SEFAZ, fonte: 'OFICIAL' };
// Publicada em 11/12/2026; efeitos depois de 90 dias, só para óbitos a partir dessa data (arts. 8º e 10, II).
const LEI_NOVA = {
    norma: 'Lei/RN nº 5.887/1989, redação da Lei nº 12.963/2026',
    url: `${PASTA_DA_SEFAZ}Leis/`,
    fonte: 'OFICIAL',
    desde: '2027-03-11',
    soParaObitosDesdeEssaData: true,
};
exports.RN = {
    consultadaEm: '2026-12-31',
    aberturaDoInventario: [
        {
            ...REGULAMENTO,
            desde: '2010-12-08',
            artigo: 'sem artigo sobre o tema',
            regra: (0, regras_1.semPrevisao)('O Rio Grande do Norte só multa o atraso na abertura do inventário nos óbitos a partir de 11/03/2027.'),
        },
        {
            ...LEI_NOVA,
            artigo: 'arts. 8º-A e 13, I',
            regra: (0, regras_1.multaPercentual)({ dias: 60 }, { percentual: 20 }),
            ressalvas: [
                { texto: 'No Rio Grande do Norte, a contagem dos 90 dias da Lei nº 12.963/2026 leva a 11/03/2027. Para óbitos desse dia, confirme se a lei nova já valia.' },
            ],
        },
    ],
    multaDeMora: [
        { ...REGULAMENTO, desde: '2010-12-08', artigo: 'art. 17', regra: (0, regras_1.moraPorDia)(0.33, 4) },
        {
            ...LEI_NOVA,
            artigo: 'art. 13, I',
            regra: { tipo: 'MULTA_DE_MORA', faixas: [{ percentual: 20 }], teto: 20, naoAcumulaComAbertura: true },
        },
    ],
    jurosDeMora: [
        {
            ...REGULAMENTO,
            desde: '2010-12-08',
            artigo: 'art. 18, §§ 1º a 3º',
            regra: {
                ...regras_1.SELIC_MAIS_UM_NO_PAGAMENTO,
                noMesDoVencimento: 'SELIC',
                pagoNoMesDoVencimento: 1,
                minimoPorMes: 1,
                correcaoNaoCalculada: 'o regulamento do Rio Grande do Norte a exige (arts. 17 e 18), mas não diz o índice',
            },
        },
        { ...LEI_NOVA, artigo: 'art. 13-A', regra: regras_1.SELIC_MAIS_UM_NO_PAGAMENTO },
    ],
    prazoDePagamento: [
        { ...REGULAMENTO, desde: '2010-12-08', artigo: 'art. 16', texto: '30 dias da emissão da guia pela Secretaria da Tributação.' },
    ],
    outrasPenalidades: ['Até a Lei nº 12.963/2026 produzir efeitos, a inscrição em dívida ativa acrescenta multa de 20% (Lei nº 5.887/1989, art. 13).'],
};

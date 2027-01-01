"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AL = void 0;
const regras_1 = require("./regras");
const SEFAZ_ALAGOAS = 'https://gcs2.sefaz.al.gov.br/sfz-gcs-api/api/documentos/visualizarDocumento?acess=1&key=';
const LEI_5077 = { norma: 'Lei/AL nº 5.077/1989', url: `${SEFAZ_ALAGOAS}xJSGC3TyDuQ%253D`, fonte: 'OFICIAL' };
const DECRETO_10306 = { norma: 'Decreto/AL nº 10.306/2011', url: `${SEFAZ_ALAGOAS}5f1eVGDAGAE%253D`, fonte: 'OFICIAL' };
exports.AL = {
    consultadaEm: '2026-12-31',
    aberturaDoInventario: [
        { ...LEI_5077, desde: '2000-01-01', artigo: 'art. 177, § 1º', regra: (0, regras_1.multaPercentual)({ dias: 30 }, { percentual: 20 }) },
        {
            ...DECRETO_10306,
            desde: '2011-02-25',
            artigo: 'art. 34, § 1º',
            regra: (0, regras_1.multaPercentual)({ dias: 60 }, { percentual: 20 }),
            controversia: {
                texto: 'Em Alagoas, de 25/02/2011 a 31/12/2016, a lei multava o inventário aberto depois de 30 dias do óbito, e o regulamento, depois de 60. O cálculo aplica os 60 dias do regulamento; a outra leitura aplica os 30 da lei.',
                outraRegra: (0, regras_1.multaPercentual)({ dias: 30 }, { percentual: 20 }),
                pergunta: 'De 2011 a 2016, o prazo de Alagoas para abrir o inventário sem multa era de 30 dias (Lei nº 5.077, art. 177, § 1º) ou de 60 (Decreto nº 10.306, art. 34, § 1º)?',
            },
        },
        {
            ...LEI_5077,
            norma: 'Lei/AL nº 5.077/1989, redação da Lei nº 7.861/2016',
            desde: '2017-01-01',
            artigo: 'art. 177, § 1º',
            regra: (0, regras_1.multaPercentual)({ meses: 2 }, { percentual: 20 }),
        },
    ],
    multaDeMora: [
        { ...LEI_5077, norma: 'Lei/AL nº 5.077/1989, redação da Lei nº 6.550/2004', desde: '2004-12-31', artigo: 'art. 177, II', regra: (0, regras_1.moraPorDia)(0.33, 20) },
        { ...LEI_5077, norma: 'Lei/AL nº 5.077/1989, redação da Lei nº 7.861/2016', desde: '2017-01-01', artigo: 'art. 177, II', regra: (0, regras_1.moraPorDia)(0.33, 20) },
    ],
    jurosDeMora: [
        {
            ...LEI_5077,
            desde: '2000-01-01',
            artigo: 'art. 176, I',
            regra: (0, regras_1.naoCalculada)('NAO_LOCALIZADA', 'a lei de Alagoas manda cobrar juros sem dizer a taxa, e a norma que a fixava antes de 25/02/2011 não foi localizada'),
        },
        {
            ...DECRETO_10306,
            desde: '2011-02-25',
            artigo: 'art. 33',
            regra: { tipo: 'JUROS_MENSAIS', noMesDoVencimento: 1, nosMesesSeguintes: 'SELIC', noMesDoPagamento: 1, pagoNoMesDoVencimento: 1 },
            controversia: {
                texto: 'Em Alagoas, os juros incidem sobre o "valor atualizado do débito", mas nenhuma norma lida diz por qual índice se corrige o imposto depois do vencimento. O cálculo usa o imposto sem essa correção.',
                pergunta: 'Em Alagoas, o ITCD vencido é corrigido por algum índice além da SELIC (Decreto nº 10.306/2011, art. 33)? Qual?',
            },
        },
    ],
    prazoDePagamento: [
        {
            ...LEI_5077,
            norma: 'Lei/AL nº 5.077/1989, redação da Lei nº 6.550/2004, e Decreto nº 10.306/2011',
            desde: '2004-12-31',
            artigo: 'art. 172, II; Decreto, art. 30, § 1º',
            texto: 'Antes da sentença que homologa a partilha ou antes da escritura pública.',
        },
    ],
    outrasPenalidades: [
        'Cobrança em ação fiscal: 100% do imposto, com reduções de 70%, 42%, 28% ou 10% conforme o momento do pagamento (Lei nº 5.077, art. 177, III).',
        'Bens ou frutos não declarados: 300% do imposto (art. 177, I).',
    ],
};

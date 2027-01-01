"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PE = void 0;
const regras_1 = require("./regras");
const SEFAZ_PERNAMBUCO = 'https://www.sefaz.pe.gov.br/Legislacao/Tributaria/Documents/Legislacao';
const LEI_10260 = { norma: 'Lei/PE nº 10.260/1989', url: `${SEFAZ_PERNAMBUCO}/Leis_Tributarias/1989/Lei10260_89.htm`, fonte: 'OFICIAL' };
const LEI_13974 = { norma: 'Lei/PE nº 13.974/2009', url: `${SEFAZ_PERNAMBUCO}/Leis_Tributarias/2009/Lei13974_2009.htm`, fonte: 'OFICIAL' };
const ANEXO_2 = { ...LEI_13974, norma: 'Lei/PE nº 13.974/2009, Anexo 2, incluído pela LC nº 563/2025' };
const LEI_10654 = { norma: 'Lei/PE nº 10.654/1991', url: `${SEFAZ_PERNAMBUCO}/Leis_Tributarias/1991/Lei10654_91.htm`, fonte: 'OFICIAL' };
const DECRETO_60078 = { norma: 'Decreto/PE nº 60.078/2025', url: `${SEFAZ_PERNAMBUCO}/Decretos/2025/Dec60078_2025.htm`, fonte: 'OFICIAL' };
exports.PE = {
    consultadaEm: '2026-12-31',
    aberturaDoInventario: [
        { ...LEI_10260, desde: '2000-01-01', artigo: 'art. 13', regra: (0, regras_1.multaPercentual)({ dias: 30 }, { percentual: 1 }) },
        {
            ...LEI_13974,
            desde: '2010-04-01',
            artigo: 'art. 14',
            regra: (0, regras_1.semPrevisao)('Em Pernambuco, a multa é pelo atraso em declarar o imposto, e não em abrir o inventário.'),
        },
    ],
    declaracao: [
        {
            ...LEI_10260,
            desde: '2000-01-01',
            artigo: 'art. 13',
            regra: (0, regras_1.semPrevisao)('Até 31/03/2010 a multa era pelo atraso na abertura do inventário, e não na declaração.'),
        },
        {
            // O ato com prazo era o pedido de lançamento do imposto, que fazia o papel da declaração.
            ...LEI_13974,
            desde: '2010-04-01',
            artigo: 'arts. 9º, § 3º, e 14, I',
            regra: { ...(0, regras_1.multaPercentual)({ dias: 60 }, { percentual: 30 }), prazoContadoDoProcesso: ['JUDICIAL'] },
        },
        {
            ...ANEXO_2,
            desde: '2026-01-01',
            artigo: 'art. 20, II, "a"; Decreto nº 60.078/2025, art. 5º, II',
            regra: {
                tipo: 'MULTA_POR_ATRASO',
                prazo: { dias: 180 },
                prazoContadoDoProcesso: ['JUDICIAL'],
                penalidade: { forma: 'POR_MES_OU_FRACAO', percentual: 1, teto: 15, minimo: { valor: 111.35, validoAte: '2026-12-31' } },
            },
            ressalvas: [
                {
                    texto: 'Uma resposta da SEFAZ-PE diz que o inventário não aberto em 60 dias tem multa de 90% do imposto. O artigo citado (art. 20, I, "b") só trata de procedimento fiscal, e essa multa não está no cálculo.',
                },
            ],
        },
    ],
    multaDeMora: [
        {
            ...LEI_10260,
            desde: '2000-01-01',
            artigo: 'art. 11',
            regra: (0, regras_1.naoCalculada)('NAO_LOCALIZADA', 'até 31/03/2010 a lei de Pernambuco só trazia multa na inscrição em dívida ativa (5%)'),
        },
        { ...LEI_13974, desde: '2010-04-01', artigo: 'art. 14, III', regra: (0, regras_1.moraPorDia)(0.25, 15) },
        { ...ANEXO_2, desde: '2026-01-01', artigo: 'art. 20, I, "a"', regra: (0, regras_1.moraPorDia)(0.25, 15) },
    ],
    jurosDeMora: [
        {
            ...LEI_10654,
            norma: 'Lei/PE nº 10.654/1991, redação da Lei nº 12.149/2001',
            desde: '2000-02-01',
            artigo: 'arts. 86, § 1º, II, e 90, II',
            regra: regras_1.SELIC_MAIS_UM_NO_PAGAMENTO,
        },
        {
            ...LEI_10654,
            norma: 'Lei/PE nº 10.654/1991, redação da Lei nº 16.226/2017',
            desde: '2018-03-01',
            artigo: 'arts. 86, § 1º, III, e 90, I',
            regra: (0, regras_1.naoCalculada)('DEPENDE_DE_INDICE', 'de 01/03/2018 a 30/09/2023 Pernambuco cobrava 1% ao mês sobre o imposto corrigido pelo IPCA, correção que o sistema não calcula'),
        },
        {
            // Correção pelo IPCA limitada à SELIC, mais juros iguais à diferença: a soma é a SELIC do mês.
            ...LEI_10654,
            norma: 'Lei/PE nº 10.654/1991, redação da Lei nº 18.305/2023',
            desde: '2023-10-01',
            artigo: 'arts. 86, §§ 1º, III, e 5º, e 90, III e § 4º',
            regra: { ...regras_1.SELIC_MAIS_UM_NO_PAGAMENTO, noMesDoPagamento: 0 },
            controversia: {
                texto: 'Em Pernambuco, desde 01/10/2023, a correção e os juros somam a SELIC dos meses seguintes ao do vencimento, e a lei deixou de prever 1% no mês do pagamento. O cálculo não cobra esse 1%; a outra leitura cobra.',
                outraRegra: regras_1.SELIC_MAIS_UM_NO_PAGAMENTO,
                pergunta: 'Em Pernambuco, desde 01/10/2023, há 1% de juros no mês do pagamento, e os juros incidem também sobre a multa de mora (Lei nº 10.654/1991, arts. 86 e 90)?',
            },
        },
    ],
    prazoDePagamento: [
        { ...LEI_13974, desde: '2010-04-01', artigo: 'art. 9º', texto: '30 dias da ciência da notificação do lançamento.' },
        {
            ...DECRETO_60078,
            desde: '2026-01-01',
            artigo: 'arts. 11 e 12',
            texto: '30 dias da transmissão da declaração (DCMD) ou da ciência da notificação; sem declaração, a Fazenda considera vencido o imposto 210 dias depois do óbito.',
        },
    ],
    prorrogaSoDentroDoMes: true,
    outrasPenalidades: ['Falta de recolhimento apurada em procedimento fiscal: 90% do imposto (Lei nº 13.974/2009, Anexo 2, art. 20, I, "b").'],
};

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SC = void 0;
const tabelas_1 = require("../tabelas");
const LEI_13136 = {
    url: 'https://legislacao.sef.sc.gov.br/html/leis/2004/lei_04_13136_pas.htm',
    fonte: 'OFICIAL',
    consultadaEm: '2026-12-30',
};
const regra = (limiteDaIsencao) => ({
    metodo: 'FAIXA_A_FAIXA',
    faixas: (0, tabelas_1.emFaixas)([20000, 0.01], [50000, 0.03], [150000, 0.05], [Infinity, 0.07]),
    isencao: { limite: limiteDaIsencao, medidaPor: 'QUINHAO', efeito: 'SO_ATE_O_LIMITE', artigo: 'art. 10, IV' },
    artigos: 'art. 9º',
});
// 300 UFR/SC viraram 403,67 UFIR pela Lei nº 10.065/1996 (Decreto nº 6.002/1990, art. 7º, VI).
const regraAte2005 = {
    metodo: 'FAIXA_A_FAIXA',
    emUnidadeFiscal: true,
    faixas: (0, tabelas_1.emFaixas)([40000, 0.02], [Infinity, 0.04]),
    isencao: { limite: 403.67, medidaPor: 'QUINHAO', efeito: 'SO_ATE_O_LIMITE', artigo: 'art. 8º, VI' },
    artigos: 'art. 7º',
};
exports.SC = {
    tabelas: [
        {
            desde: '1998-07-03',
            norma: 'Lei/SC nº 7.540/1988, redação da Lei nº 10.789/1998',
            url: 'https://legislacao.sef.sc.gov.br/html/leis/1988/lei_88_7540.htm',
            fonte: 'OFICIAL',
            consultadaEm: '2026-12-31',
            causaMortis: regraAte2005,
            doacao: regraAte2005,
            dividas: { abate: 'controvertido', fonte: 'Lei/SC nº 7.540/1988, art. 6º: não manda abater nem proíbe' },
        },
        {
            ...LEI_13136,
            desde: '2005-03-01',
            norma: 'Lei/SC nº 13.136/2004',
            causaMortis: { ...regra(2000), aliquotaColateral: 0.08 },
            doacao: regra(2000),
        },
        {
            ...LEI_13136,
            desde: '2024-01-10',
            norma: 'Lei/SC nº 13.136/2004, redação da Lei nº 18.831/2024',
            causaMortis: { ...regra(20000), aliquotaColateral: 0.08 },
            doacao: regra(20000),
        },
        {
            // A Lei nº 19.053/2024 revogou os 8% dos colaterais e dos não parentes.
            ...LEI_13136,
            desde: '2024-09-18',
            norma: 'Lei/SC nº 13.136/2004, redação das Leis nº 18.831/2024 e nº 19.053/2024',
            url: 'https://legislacao.sef.sc.gov.br/html/leis/2004/lei_04_13136.htm',
            causaMortis: regra(20000),
            doacao: regra(20000),
        },
    ],
    dividas: { abate: 'controvertido', fonte: 'Lei/SC nº 13.136/2004, art. 7º: não manda abater nem proíbe' },
    fonteQuinhao: 'Lei/SC nº 13.136/2004, art. 2º, § 2º',
    naoAplicado: [
        'Até 17/09/2024, alíquota de 8% do herdeiro testamentário sem parentesco e do donatário colateral ou sem parentesco (art. 9º, V, revogado).',
        'Isenção do único imóvel de moradia de até R$ 200.000,00 (art. 10, III).',
        'Soma das doações entre as mesmas pessoas nos últimos 12 meses (art. 9º, parágrafo único).',
    ],
};

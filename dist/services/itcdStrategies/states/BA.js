"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BA = void 0;
const tabelas_1 = require("../tabelas");
const LEI_4826 = {
    url: 'https://www.legislabahia.ba.gov.br/documentos/lei-no-4826-de-27-de-janeiro-de-1989',
    fonte: 'OFICIAL',
    consultadaEm: '2026-12-30',
};
const faixasDaHeranca = (0, tabelas_1.emFaixas)([200000, 0.04], [300000, 0.06], [Infinity, 0.08]);
// Tabela anexa do Decreto nº 1.342/1992, na coluna de linha reta, cônjuge e irmãos. A última faixa era de 10%, e a
// Resolução do Senado nº 9/1992 a limitou a 8%. Abaixo de 3.085 UFIR não há alíquota.
const herancaPorParentesco = {
    metodo: 'SOBRE_O_TOTAL',
    emUnidadeFiscal: true,
    faixas: [{ ate: 3085, aliquota: 0, limiteExclusivo: true }, ...(0, tabelas_1.emFaixas)([61700, 0.04], [617000, 0.06], [Infinity, 0.08])],
    artigos: 'arts. 9º, I, e 11, e tabela anexa',
};
const ATE_2013 = {
    ...LEI_4826,
    url: 'http://mbusca.sefaz.ba.gov.br/DITRI/normas_complementares/decretos/decreto_1989_2487_itd_regulamento.pdf',
    doacao: (0, tabelas_1.aliquotaUnica)(0.02, 'art. 9º, II'),
    emRevisao: 'até 28/03/2013 a tabela da herança mudava com o parentesco, e o cálculo usa a de filhos, pais, cônjuge e irmãos (4%, 6% ou 8%). ' +
        'Tios e sobrinhos, avós e netos, primos e não parentes pagavam 8% em qualquer faixa, pelo teto do Senado. ' +
        'Os limites estavam em UFIR, extinta em 2000; depois disso o cálculo mantém o último valor, de R$ 1,0641, porque não foi achado ato que os corrija',
};
exports.BA = {
    tabelas: [
        {
            ...ATE_2013,
            desde: '1992-07-14',
            norma: 'Lei/BA nº 4.826/1989, redação original, com a tabela do Decreto nº 1.342/1992',
            causaMortis: {
                ...herancaPorParentesco,
                isencao: { limite: 3085, limiteExclusivo: true, medidaPor: 'QUINHAO', efeito: 'SO_ATE_O_LIMITE', artigo: 'art. 4º, III' },
            },
        },
        {
            // A Lei nº 12.609/2012 trocou a isenção já na publicação; as alíquotas novas esperaram 90 dias.
            ...ATE_2013,
            desde: '2012-12-28',
            norma: 'Lei/BA nº 4.826/1989, alíquotas originais e isenção da Lei nº 12.609/2012',
            causaMortis: {
                ...herancaPorParentesco,
                isencao: { limite: 100000, emUnidadeFiscal: false, medidaPor: 'TOTAL', efeito: 'SO_ATE_O_LIMITE', artigo: 'art. 4º, V' },
            },
        },
        {
            ...LEI_4826,
            desde: '2013-03-29',
            norma: 'Lei/BA nº 4.826/1989, redação da Lei nº 12.609/2012',
            causaMortis: {
                metodo: 'SOBRE_O_TOTAL',
                faixas: faixasDaHeranca,
                faixaPor: 'TOTAL',
                isencao: { limite: 100000, medidaPor: 'TOTAL', efeito: 'SO_ATE_O_LIMITE', artigo: 'art. 4º, V' },
                artigos: 'arts. 9º, II, e 11',
            },
            doacao: (0, tabelas_1.aliquotaUnica)(0.035, 'art. 9º, I'),
        },
        {
            ...LEI_4826,
            desde: '2025-03-27',
            norma: 'Lei/BA nº 4.826/1989, redação da Lei nº 14.802/2024',
            causaMortis: {
                metodo: 'SOBRE_O_TOTAL',
                faixas: faixasDaHeranca,
                isencao: { limite: 100000, medidaPor: 'QUINHAO', efeito: 'SO_ATE_O_LIMITE', artigo: 'art. 4º, V' },
                artigos: 'arts. 9º, II, e 11',
            },
            doacao: {
                metodo: 'SOBRE_O_TOTAL',
                faixas: (0, tabelas_1.emFaixas)([200000, 0.03], [300000, 0.035], [Infinity, 0.04]),
                artigos: 'arts. 9º, I, e 11',
            },
        },
    ],
    dividas: { abate: true, fonte: 'Decreto/BA nº 2.487/1989, art. 16' },
    fonteQuinhao: 'Lei/BA nº 4.826/1989, art. 9º, II',
    naoAplicado: [
        'Isenção do único imóvel residencial de até R$ 170.000,00 para cônjuge ou filhos sem outro imóvel (art. 4º).',
        'Soma das doações entre as mesmas pessoas no mesmo ano (art. 9º, parágrafo único).',
    ],
};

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
exports.BA = {
    tabelas: [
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

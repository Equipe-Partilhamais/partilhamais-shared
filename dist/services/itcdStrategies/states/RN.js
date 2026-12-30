"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RN = void 0;
const tabelas_1 = require("../tabelas");
const LEI_5887 = {
    url: 'https://www.sefaz.rn.gov.br/documentos/Impostos/Legisla%C3%A7%C3%A3o/ITCD/Leis/',
    fonte: 'OFICIAL',
    consultadaEm: '2026-12-30',
};
const regraAte2015 = (0, tabelas_1.aliquotaUnica)(0.03, 'art. 7º');
const regraDesde2016 = {
    metodo: 'FAIXA_A_FAIXA',
    faixas: (0, tabelas_1.emFaixas)([500000, 0.03], [1000000, 0.04], [3000000, 0.05], [Infinity, 0.06]),
    artigos: 'art. 7º',
};
exports.RN = {
    tabelas: [
        { ...LEI_5887, desde: '2007-09-29', norma: 'Lei/RN nº 5.887/1989, redação da Lei nº 9.003/2007', causaMortis: regraAte2015, doacao: regraAte2015 },
        { ...LEI_5887, desde: '2016-01-28', norma: 'Lei/RN nº 5.887/1989, redação da Lei nº 9.993/2015', causaMortis: regraDesde2016, doacao: regraDesde2016 },
    ],
    dividas: { abate: true, fonte: 'Lei/RN nº 5.887/1989, art. 10' },
    fonteQuinhao: 'Lei/RN nº 5.887/1989, art. 1º, § 4º',
    naoAplicado: [
        'Isenções de moradia, do módulo rural e do beneficiário da justiça gratuita (art. 3º e Lei nº 8.371/2003).',
        'Desde março de 2027, soma das antecipações de herança no mesmo ano (Lei nº 12.963/2026).',
    ],
};

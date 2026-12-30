"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RS = void 0;
const tabelas_1 = require("../tabelas");
exports.RS = {
    tabelas: [
        {
            // Os arts. 18, § 2º, III, e 19, § 2º, III, usam a UPF-RS da data da avaliação, que o caso não
            // informa; aqui vale a do óbito.
            desde: '2016-01-01',
            norma: 'Lei/RS nº 8.821/1989, redação da Lei nº 14.741/2015',
            url: 'https://legislacao.sefaz.rs.gov.br/Site/DocumentView.aspx?inpKey=109695',
            fonte: 'OFICIAL',
            consultadaEm: '2026-12-30',
            causaMortis: {
                metodo: 'SOBRE_O_TOTAL',
                emUnidadeFiscal: true,
                faixas: (0, tabelas_1.emFaixas)([2000, 0], [10000, 0.03], [30000, 0.04], [50000, 0.05], [Infinity, 0.06]),
                artigos: 'art. 18',
            },
            doacao: {
                metodo: 'SOBRE_O_TOTAL',
                emUnidadeFiscal: true,
                faixas: (0, tabelas_1.emFaixas)([10000, 0.03], [Infinity, 0.04]),
                artigos: 'art. 19',
            },
        },
    ],
    dividas: {
        abate: 'controvertido',
        fonte: 'a Lei/RS nº 14.136/2012 revogou a proibição do art. 12, § 3º, da Lei nº 8.821/1989, e a IN DRP nº 45/98, Título II, item 6.6, só admite parte das dívidas',
    },
    fonteQuinhao: 'Lei/RS nº 8.821/1989, art. 18',
    naoAplicado: [
        'UPF-RS da data da avaliação do bem, em vez da data do óbito (arts. 18, § 2º, III, e 19, § 2º, III).',
        'Isenção do imposto menor que 4 UPF-RS (art. 7º, X).',
        'Isenções do imóvel urbano e do imóvel rural de herdeiro sem outro imóvel (art. 7º).',
        'Soma das doações entre as mesmas pessoas em menos de um ano (art. 19, § 2º, I).',
    ],
};

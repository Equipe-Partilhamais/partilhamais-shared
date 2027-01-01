"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ES = void 0;
const tabelas_1 = require("../tabelas");
exports.ES = {
    tabelas: [
        {
            // Publicada em 27/01/1989; o imposto estadual sobre heranças só passou a valer em 01/03/1989 (ADCT, art. 34).
            desde: '1989-03-01',
            norma: 'Lei/ES nº 4.215/1989',
            url: 'https://www3.al.es.gov.br/Arquivo/Documents/legislacao/html/LEI42151989.html',
            fonte: 'OFICIAL',
            consultadaEm: '2026-12-31',
            causaMortis: (0, tabelas_1.aliquotaUnica)(0.04, 'art. 10, I'),
            doacao: (0, tabelas_1.aliquotaUnica)(0.04, 'art. 10, II'),
            dividas: { abate: 'controvertido', fonte: 'Lei/ES nº 4.215/1989, art. 13: não manda abater nem proíbe' },
        },
        {
            desde: '2014-01-01',
            norma: 'Lei/ES nº 10.011/2013',
            url: 'https://www3.al.es.gov.br/Arquivo/Documents/legislacao/html/LEI100112013.html',
            fonte: 'OFICIAL',
            consultadaEm: '2026-12-30',
            causaMortis: (0, tabelas_1.aliquotaUnica)(0.04, 'art. 12'),
            doacao: {
                ...(0, tabelas_1.aliquotaUnica)(0.04, 'art. 12'),
                isencao: { limite: 5000, emUnidadeFiscal: true, medidaPor: 'QUINHAO', efeito: 'SO_ATE_O_LIMITE', artigo: 'art. 7º, II, "d"' },
            },
        },
    ],
    dividas: { abate: 'controvertido', fonte: 'Lei/ES nº 10.011/2013 e Decreto nº 3.469-R: não mandam abater nem proíbem' },
    fonteQuinhao: 'Lei/ES nº 10.011/2013, art. 2º, § 1º',
    naoAplicado: [
        'Dedução de até 10.000 VRTE em depósitos e aplicações financeiras herdados (art. 7º, I, "d", e § 1º).',
        'Dedução de até 200.000 VRTE do imóvel de moradia do herdeiro sem outro imóvel (art. 7º, I, "a", e § 1º).',
        'Dispensa do imposto menor que 5 VRTE (art. 7º).',
        'Soma das doações entre as mesmas pessoas no ano civil (art. 10, § 6º).',
    ],
};

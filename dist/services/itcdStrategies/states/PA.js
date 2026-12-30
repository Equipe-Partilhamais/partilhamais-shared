"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PA = void 0;
const tabelas_1 = require("../tabelas");
exports.PA = {
    tabelas: [
        {
            desde: '2020-01-01',
            norma: 'Lei/PA nº 5.529/1989, redação da Lei nº 8.868/2019',
            url: 'https://bancodeleis.alepa.pa.gov.br/arquivos/lei8868_2019_91629.pdf',
            fonte: 'OFICIAL',
            consultadaEm: '2026-12-30',
            causaMortis: {
                metodo: 'FAIXA_A_FAIXA',
                emUnidadeFiscal: true,
                faixas: (0, tabelas_1.emFaixas)([15000, 0.02], [50000, 0.03], [150000, 0.04], [350000, 0.05], [Infinity, 0.06]),
                artigos: 'art. 8º, I e § 1º',
            },
            doacao: {
                metodo: 'FAIXA_A_FAIXA',
                emUnidadeFiscal: true,
                faixas: (0, tabelas_1.emFaixas)([60000, 0.02], [120000, 0.03], [Infinity, 0.04]),
                artigos: 'art. 8º, II e § 1º',
            },
        },
    ],
    dividas: { abate: false, fonte: 'Lei/PA nº 5.529/1989, art. 9º, § 4º' },
    fonteQuinhao: 'Lei/PA nº 5.529/1989, arts. 1º, § 2º, e 9º, § 5º',
    naoAplicado: [
        'Isenções do único imóvel de moradia e do imóvel rural de até 25 hectares (art. 3º).',
        'Soma das doações entre as mesmas pessoas no ano civil (art. 8º, § 2º).',
    ],
};

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AC = void 0;
const tabelas_1 = require("../tabelas");
const LC_373 = { fonte: 'OFICIAL', consultadaEm: '2026-12-30' };
exports.AC = {
    tabelas: [
        {
            ...LC_373,
            desde: '2014-01-01',
            norma: 'Lei Complementar/AC nº 271/2013',
            url: 'https://sefaz.ac.gov.br/2021/?p=12300',
            causaMortis: (0, tabelas_1.aliquotaUnica)(0.04, 'art. 14'),
            doacao: (0, tabelas_1.aliquotaUnica)(0.02, 'art. 15'),
        },
        {
            ...LC_373,
            desde: '2021-03-14',
            norma: 'Lei Complementar/AC nº 373/2020',
            url: 'https://sefaz.ac.gov.br/2021/?p=5118',
            causaMortis: {
                metodo: 'FAIXA_A_FAIXA',
                faixas: (0, tabelas_1.emFaixas)([50000, 0], [1500000, 0.04], [2500000, 0.05], [3500000, 0.06], [Infinity, 0.07]),
                faixaPor: 'TOTAL',
                isencao: { limite: 50000, medidaPor: 'TOTAL', efeito: 'SO_ATE_O_LIMITE', artigo: 'art. 4º, II' },
                aliquotaColateral: 0.08,
                ressalvas: [
                    {
                        comVariosBeneficiarios: true,
                        texto: 'a Portaria SEFAZ/AC nº 338/2025, art. 24, §§ 1º e 2º, mede a faixa pelo patrimônio transmitido, e o cálculo a segue. ' +
                            'A Lei Complementar nº 373/2020, art. 6º, § 2º, trata cada herdeiro como um fato gerador; medida pelo quinhão, a faixa daria imposto menor.',
                    },
                ],
                artigos: 'art. 29',
            },
            doacao: {
                metodo: 'FAIXA_A_FAIXA',
                faixas: (0, tabelas_1.emFaixas)([25000, 0.02], [100000, 0.04], [200000, 0.06], [Infinity, 0.08]),
                artigos: 'art. 30',
            },
        },
    ],
    dividas: { abate: true, fonte: 'Lei Complementar/AC nº 373/2020, art. 21, § 4º' },
    fonteQuinhao: 'Lei Complementar/AC nº 373/2020, art. 6º, § 2º',
    naoAplicado: ['Isenção do único imóvel do monte, de até R$ 250.000,00 (art. 4º, I).'],
};

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MA = void 0;
const tabelas_1 = require("../tabelas");
exports.MA = {
    tabelas: [
        {
            // Lei publicada em 17/07/2015; o aumento só alcança fatos do exercício seguinte.
            desde: '2016-01-01',
            norma: 'Lei/MA nº 7.799/2002, redação da Lei nº 10.283/2015',
            url: 'https://portal.sefaz.ma.gov.br/sgc/api/portal/arquivos/public/identificador?identificador=2e774d84-6990-4fd3-bdfb-863829fd3c08',
            fonte: 'OFICIAL',
            consultadaEm: '2026-12-30',
            causaMortis: {
                metodo: 'SOBRE_O_TOTAL',
                faixas: (0, tabelas_1.emFaixas)([300000, 0.03], [600000, 0.04], [900000, 0.05], [1200000, 0.06], [Infinity, 0.07]),
                isencao: { limite: 32, emUnidadeFiscal: true, medidaPor: 'TOTAL', efeito: 'SO_ATE_O_LIMITE', artigo: 'art. 107-A, IV' },
                ressalvas: [
                    {
                        comVariosBeneficiarios: true,
                        acimaDe: 300000,
                        texto: 'o art. 110 escolhe a alíquota pela "soma dos valores venais", sem dizer se é a do quinhão ou a da herança. O cálculo usa o quinhão ' +
                            '(arts. 105, § 2º, e 108, § 11); pela herança inteira, o imposto seria maior.',
                    },
                ],
                artigos: 'art. 110, II',
            },
            doacao: {
                metodo: 'SOBRE_O_TOTAL',
                faixas: (0, tabelas_1.emFaixas)([100000, 0.01], [300000, 0.015], [Infinity, 0.02]),
                isencao: { limite: 21, emUnidadeFiscal: true, medidaPor: 'QUINHAO', efeito: 'SO_ATE_O_LIMITE', artigo: 'art. 107-A, III' },
                artigos: 'art. 110, I',
            },
        },
    ],
    dividas: { abate: 'controvertido', fonte: 'Lei/MA nº 7.799/2002, arts. 105 a 119-A: não mandam abater nem proíbem' },
    fonteQuinhao: 'Lei/MA nº 7.799/2002, art. 105, § 2º',
    naoAplicado: [
        'Isenções do único imóvel, da habitação social e do imóvel tombado (art. 107-A).',
        'Soma das doações entre as mesmas pessoas no exercício fiscal (art. 110).',
    ],
};

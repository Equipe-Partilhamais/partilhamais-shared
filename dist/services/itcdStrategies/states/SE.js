"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SE = void 0;
const tabelas_1 = require("../tabelas");
const isencao = { limite: 500, medidaPor: 'QUINHAO', efeito: 'SO_ATE_O_LIMITE', artigo: 'art. 8º, IV' };
const doacaoDeMoveis = {
    metodo: 'SOBRE_O_TOTAL',
    emUnidadeFiscal: true,
    faixas: (0, tabelas_1.emFaixas)([Infinity, 0.02]),
    isencao,
    artigos: 'art. 14, III-A',
};
exports.SE = {
    tabelas: [
        {
            // As faixas de 6% e 8% da doação de imóveis só valem desde 2024 (Lei nº 9.297/2023, art. 4º).
            desde: '2024-01-01',
            norma: 'Lei/SE nº 7.724/2013, redação das Leis nº 8.729/2020 e nº 9.297/2023',
            url: 'https://aleselegis.al.se.leg.br/Arquivo/Documents/legislacao/html/L77242013.html',
            fonte: 'OFICIAL',
            consultadaEm: '2026-12-30',
            causaMortis: {
                metodo: 'SOBRE_O_TOTAL',
                emUnidadeFiscal: true,
                faixas: (0, tabelas_1.emFaixas)([2417, 0.03], [12086, 0.06], [Infinity, 0.08]),
                isencao,
                ressalvas: [
                    {
                        texto: 'quotas de sociedade herdadas pagam 2% (art. 14, I-A), e o cadastro de bens não as separa. O cálculo aplica a tabela geral a todos os bens; ' +
                            'havendo quotas, o imposto é menor.',
                    },
                ],
                artigos: 'art. 14, I e § 1º',
            },
            doacao: {
                metodo: 'SOBRE_O_TOTAL',
                emUnidadeFiscal: true,
                faixas: (0, tabelas_1.emFaixas)([6900, 0.02], [12086, 0.04], [27248, 0.06], [Infinity, 0.08]),
                isencao,
                regraDosMoveis: doacaoDeMoveis,
                artigos: 'art. 14, II e § 1º',
            },
        },
    ],
    dividas: { abate: 'controvertido', fonte: 'Lei/SE nº 7.724/2013, art. 10: não manda abater nem proíbe' },
    fonteQuinhao: 'Lei/SE nº 7.724/2013, arts. 8º, IV, e 14, § 1º',
    naoAplicado: [
        'Alíquotas de 3% e 1% para fatos geradores e pagamentos até 26/12/2025 (art. 14, § 4º).',
        'Isenção do único imóvel do espólio, de até 2.600 UFP/SE (art. 8º).',
        'Soma das doações entre as mesmas pessoas nos últimos 12 meses (art. 10, § 7º).',
    ],
};

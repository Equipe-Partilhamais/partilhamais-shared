"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AM = void 0;
const tabelas_1 = require("../tabelas");
const CTE_AM = {
    url: 'https://sistemas.sefaz.am.gov.br/get/Normas.do?metodo=viewDoc&uuidDoc=ac5497ab-4fbd-4bc8-a51b-32405f61dc30',
    fonte: 'OFICIAL',
    consultadaEm: '2026-12-30',
};
const EM_REVISAO = 'o art. 119-A cobra 2% só da parcela "que exceder à faixa de isenção", mas a isenção é medida pelo espólio e a lei não diz como descontá-la de cada quinhão. ' +
    'O cálculo cobra desde o primeiro real quando o limite é ultrapassado; com o desconto, o imposto seria menor';
const regraDesde2024 = (limiteDaIsencao, medidaPor, artigoDaIsencao) => ({
    metodo: 'FAIXA_A_FAIXA',
    faixas: (0, tabelas_1.emFaixas)([2000000, 0.02], [6000000, 0.03], [Infinity, 0.04]),
    isencao: { limite: limiteDaIsencao, medidaPor, efeito: 'SO_ATE_O_LIMITE', artigo: artigoDaIsencao },
    artigos: 'art. 119-A',
});
exports.AM = {
    tabelas: [
        {
            ...CTE_AM,
            desde: '2022-12-29',
            norma: 'Lei Complementar/AM nº 19/1997, redação da LC nº 66/2008',
            causaMortis: {
                ...(0, tabelas_1.aliquotaUnica)(0.02, 'art. 119'),
                isencao: { limite: 100000, medidaPor: 'TOTAL', efeito: 'SO_ATE_O_LIMITE', artigo: 'art. 118, III, "a"' },
            },
            doacao: (0, tabelas_1.aliquotaUnica)(0.02, 'art. 119'),
        },
        {
            ...CTE_AM,
            desde: '2024-12-23',
            norma: 'Lei Complementar/AM nº 19/1997, redação da LC nº 269/2024',
            causaMortis: regraDesde2024(400000, 'TOTAL', 'art. 118, III, "a"'),
            doacao: regraDesde2024(50000, 'QUINHAO', 'art. 118, IV, "d"'),
            emRevisao: EM_REVISAO,
        },
        {
            ...CTE_AM,
            desde: '2026-01-01',
            norma: 'Lei Complementar/AM nº 19/1997, redação das LC nº 269/2024 e nº 280/2025',
            causaMortis: regraDesde2024(1000000, 'TOTAL', 'art. 118, III, "a"'),
            doacao: regraDesde2024(150000, 'QUINHAO', 'art. 118, IV, "d"'),
            emRevisao: EM_REVISAO,
        },
    ],
    dividas: { abate: 'controvertido', fonte: 'Lei Complementar/AM nº 19/1997, arts. 113 a 136: não mandam abater nem proíbem' },
    fonteQuinhao: 'Lei Complementar/AM nº 19/1997, art. 119-A',
    naoAplicado: [
        'Isenção da doação de imóveis de até R$ 1.000.000,00 a cada cinco anos, por donatário (art. 118, IV, "e").',
        'Soma das doações entre as mesmas pessoas no prazo de um ano (art. 119-A, § 3º).',
    ],
};

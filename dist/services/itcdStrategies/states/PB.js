"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PB = void 0;
const tabelas_1 = require("../tabelas");
const LEI_5123 = {
    url: 'https://www.sefaz.pb.gov.br/legislacao/34-leis/66-itcd/6138-lei-n-5-123-de-27-de-janeiro-de-1990',
    fonte: 'OFICIAL',
    consultadaEm: '2026-12-30',
};
const regra = ([primeiro, segundo, terceiro], inciso) => ({
    metodo: 'FAIXA_A_FAIXA',
    faixas: (0, tabelas_1.emFaixas)([primeiro, 0.02], [segundo, 0.04], [terceiro, 0.06], [Infinity, 0.08]),
    artigos: `art. 6º, ${inciso} e parágrafo único`,
});
const heranca = (limites) => ({
    ...regra(limites, 'I'),
    ressalvas: [
        {
            comVariosBeneficiarios: true,
            acimaDe: limites[0],
            texto: 'o art. 7º define a alíquota pela "totalidade dos bens e direitos transmitidos", e o art. 3º trata cada herdeiro como um fato gerador. ' +
                'O cálculo mede a faixa pelo quinhão; medida pelo total da herança, o imposto seria maior.',
        },
    ],
});
exports.PB = {
    tabelas: [
        {
            ...LEI_5123,
            desde: '2016-01-01',
            norma: 'Lei/PB nº 5.123/1989, redação da Lei nº 10.507/2015',
            causaMortis: heranca([60000, 120000, 240000]),
            doacao: regra([60000, 500000, 1000000], 'II'),
        },
        {
            ...LEI_5123,
            desde: '2019-10-26',
            norma: 'Lei/PB nº 5.123/1989, redação da Lei nº 11.470/2019',
            causaMortis: heranca([75000, 150000, 290000]),
            doacao: regra([75000, 590000, 1180000], 'II'),
        },
        {
            ...LEI_5123,
            desde: '2023-03-11',
            norma: 'Lei/PB nº 5.123/1989, redação da Lei nº 12.585/2023',
            causaMortis: heranca([125000, 400000, 1000000]),
            doacao: regra([125000, 1000000, 2000000], 'II'),
        },
    ],
    dividas: { abate: true, fonte: 'Lei/PB nº 5.123/1989, art. 8º, § 5º' },
    fonteQuinhao: 'Lei/PB nº 5.123/1989, art. 3º, parágrafo único',
    naoAplicado: [
        'Desconto de 10% no pagamento à vista até o vencimento (Decreto nº 33.341/2012, art. 22-A).',
        'Isenções do servidor e do imóvel de moradia, com quinhão de até 2.000 UFR-PB (art. 5º, I e V).',
        'Soma das doações entre as mesmas pessoas no ano civil (art. 8º, § 10).',
    ],
};

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AP = void 0;
const tabelas_1 = require("../tabelas");
const LEI_400 = {
    url: 'https://elegis.al.ap.leg.br/portal/legislacao/2012',
    fonte: 'OFICIAL',
    consultadaEm: '2026-12-31',
    dividas: { abate: 'controvertido', fonte: 'Lei/AP nº 400/1997, arts. 72 a 95: não mandam abater nem proíbem' },
};
const TOTALIDADE_DOS_BENS = {
    comVariosBeneficiarios: true,
    acimaDe: 5000,
    texto: 'o art. 13, § 1º, escolhe a alíquota pela "totalidade dos bens e direitos transmitidos". ' +
        'O cálculo mede a faixa pelo quinhão; medida pelo total da herança, o imposto seria maior.',
};
/** A lei saiu em 20/12/2024: a alíquota maior que a da lei anterior só poderia ser cobrada 90 dias depois. */
const altaAntesDos90Dias = (acimaDe) => ({
    acimaDe,
    antesDe: '2025-03-20',
    texto: 'a Lei nº 3.149/2024 aumentou a alíquota desta faixa. Pela regra dos 90 dias (Constituição, art. 150, III, "c"), ' +
        'o aumento pode só valer a partir de 20/03/2025; o cálculo já usa a alíquota nova.',
});
exports.AP = {
    tabelas: [
        {
            ...LEI_400,
            desde: '1998-01-01',
            norma: 'Lei/AP nº 400/1997, redação original',
            causaMortis: (0, tabelas_1.aliquotaUnica)(0.04, 'art. 78'),
            doacao: (0, tabelas_1.aliquotaUnica)(0.02, 'art. 78'),
        },
        {
            ...LEI_400,
            // A lei saiu em 31/12/2004 e aumentou a doação sem dizer desde quando: valem os 90 dias da Constituição.
            desde: '2005-03-31',
            norma: 'Lei/AP nº 400/1997, redação da Lei nº 868/2004',
            causaMortis: (0, tabelas_1.aliquotaUnica)(0.04, 'art. 78'),
            doacao: (0, tabelas_1.aliquotaUnica)(0.03, 'art. 78'),
        },
        {
            desde: '2025-01-01',
            norma: 'Lei/AP nº 3.149/2024',
            url: 'https://elegis.al.ap.leg.br/portal/proposicao/91327/texto-integral',
            fonte: 'OFICIAL',
            consultadaEm: '2026-12-30',
            causaMortis: {
                metodo: 'SOBRE_O_TOTAL',
                emUnidadeFiscal: true,
                faixas: (0, tabelas_1.emFaixas)([5000, 0.02], [50000, 0.03], [100000, 0.04], [200000, 0.05], [Infinity, 0.06]),
                ressalvas: [TOTALIDADE_DOS_BENS, altaAntesDos90Dias(100000)],
                artigos: 'art. 13, I',
            },
            doacao: {
                metodo: 'SOBRE_O_TOTAL',
                emUnidadeFiscal: true,
                faixas: (0, tabelas_1.emFaixas)([5000, 0.02], [50000, 0.03], [Infinity, 0.04]),
                ressalvas: [altaAntesDos90Dias(50000)],
                artigos: 'art. 13, II',
            },
        },
    ],
    dividas: { abate: true, fonte: 'Lei/AP nº 3.149/2024, art. 8º, § 6º, e Decreto nº 5.541/2025, art. 11, § 6º' },
    naoAplicado: [
        'Até 2024, isenção da residência que era o único bem do espólio, herdada por cônjuge ou filhos (Lei nº 400/1997, art. 76, II).',
        'Desconto de 20% no pagamento à vista (Lei nº 3.149/2024, art. 15, e Decreto nº 5.541/2025, art. 17).',
        'Isenções por tipo de bem e da residência da família (art. 7º).',
        'Soma das doações entre as mesmas pessoas no ano civil (art. 8º, § 4º).',
    ],
};

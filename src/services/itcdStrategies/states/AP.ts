import { aliquotaUnica, emFaixas, LeiItcdUf, RegraItcd, RessalvaItcd } from '../tabelas';

const LEI_3149 = {
    norma: 'Lei/AP nº 3.149/2024',
    url: 'https://elegis.al.ap.leg.br/portal/proposicao/91327/texto-integral',
    fonte: 'OFICIAL',
    consultadaEm: '2026-12-30',
} as const;

const TOTALIDADE_DOS_BENS: RessalvaItcd = {
    comVariosBeneficiarios: true,
    acimaDe: 5_000,
    texto:
        'o art. 13, § 1º, escolhe a alíquota pela "totalidade dos bens e direitos transmitidos". ' +
        'O cálculo mede a faixa pelo quinhão; medida pelo total da herança, o imposto seria maior.',
};

/** A lei saiu em 20/12/2024: a alíquota maior que a da lei anterior só poderia ser cobrada 90 dias depois. */
const altaAntesDos90Dias = (acimaDe: number): RessalvaItcd => ({
    acimaDe,
    texto:
        'a Lei nº 3.149/2024 aumentou a alíquota desta faixa. Pela regra dos 90 dias (Constituição, art. 150, III, "c"), ' +
        'o aumento pode só valer a partir de 20/03/2025; o cálculo já usa a alíquota nova.',
});

const heranca = (ressalvas: readonly RessalvaItcd[] = []): RegraItcd => ({
    metodo: 'SOBRE_O_TOTAL',
    emUnidadeFiscal: true,
    faixas: emFaixas([5_000, 0.02], [50_000, 0.03], [100_000, 0.04], [200_000, 0.05], [Infinity, 0.06]),
    ressalvas: [TOTALIDADE_DOS_BENS, ...ressalvas],
    artigos: 'art. 13, I',
});

const doacao = (ressalvas: readonly RessalvaItcd[] = []): RegraItcd => ({
    metodo: 'SOBRE_O_TOTAL',
    emUnidadeFiscal: true,
    faixas: emFaixas([5_000, 0.02], [50_000, 0.03], [Infinity, 0.04]),
    ressalvas,
    artigos: 'art. 13, II',
});

export const AP: LeiItcdUf = {
    tabelas: [
        {
            desde: '2005-01-01',
            norma: 'Lei/AP nº 400/1997, redação da Lei nº 868/2004',
            url: 'https://elegis.al.ap.leg.br/portal/legislacao/2012',
            fonte: 'OFICIAL',
            consultadaEm: '2026-12-30',
            causaMortis: aliquotaUnica(0.04, 'art. 78'),
            doacao: aliquotaUnica(0.03, 'art. 78'),
        },
        {
            ...LEI_3149,
            desde: '2025-01-01',
            causaMortis: heranca([altaAntesDos90Dias(100_000)]),
            doacao: doacao([altaAntesDos90Dias(50_000)]),
        },
        {
            ...LEI_3149,
            desde: '2025-03-20',
            causaMortis: heranca(),
            doacao: doacao(),
        },
    ],
    dividas: { abate: true, fonte: 'Lei/AP nº 3.149/2024, art. 8º, § 6º, e Decreto nº 5.541/2025, art. 11, § 6º' },
    naoAplicado: [
        'Desconto de 20% no pagamento à vista (Lei nº 3.149/2024, art. 15, e Decreto nº 5.541/2025, art. 17).',
        'Isenções por tipo de bem e da residência da família (art. 7º).',
        'Soma das doações entre as mesmas pessoas no ano civil (art. 8º, § 4º).',
    ],
};

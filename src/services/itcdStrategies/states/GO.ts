import { emFaixas, LeiItcdUf, RegraItcd } from '../tabelas';

const CTE_GO = {
    url: 'https://appasp.economia.go.gov.br/legislacao/arquivos/Cte/CTE.htm',
    fonte: 'OFICIAL',
    consultadaEm: '2026-12-30',
} as const;

const isencao = { limite: 20_000, medidaPor: 'QUINHAO', efeito: 'SO_ATE_O_LIMITE', artigo: 'art. 79, I' } as const;

const regraAte2015: RegraItcd = {
    metodo: 'SOBRE_O_TOTAL',
    faixas: [{ ate: 25_000, aliquota: 0.02 }, { ate: 110_000, aliquota: 0.03, limiteExclusivo: true }, { ate: Infinity, aliquota: 0.04 }],
    isencao,
    artigos: 'art. 78',
};

const regraDesde2016: RegraItcd = {
    metodo: 'FAIXA_A_FAIXA',
    faixas: emFaixas([25_000, 0.02], [200_000, 0.04], [600_000, 0.06], [Infinity, 0.08]),
    isencao,
    artigos: 'art. 78',
};

export const GO: LeiItcdUf = {
    tabelas: [
        {
            ...CTE_GO,
            desde: '2013-08-03',
            norma: 'Lei/GO nº 11.651/1991, redação das Leis nº 13.772/2000 e nº 18.002/2013',
            causaMortis: regraAte2015,
            doacao: regraAte2015,
        },
        {
            ...CTE_GO,
            desde: '2016-01-01',
            norma: 'Lei/GO nº 11.651/1991, redação da Lei nº 19.021/2015',
            causaMortis: regraDesde2016,
            doacao: regraDesde2016,
        },
    ],
    dividas: { abate: true, fonte: 'Lei/GO nº 11.651/1991, art. 77, § 7º' },
    fonteQuinhao: 'Lei/GO nº 11.651/1991, art. 72, § 1º, e Decreto nº 4.852/1997, art. 379, § 2º',
    naoAplicado: [
        'Soma do que o beneficiário recebeu nos últimos dois anos, para a isenção de R$ 20.000,00 (art. 79).',
        'Isenção do imóvel de até R$ 60.000,00 para quem não tem outro (art. 79, VI).',
        'Soma das doações entre as mesmas pessoas nos últimos 12 meses (art. 77-A).',
    ],
};

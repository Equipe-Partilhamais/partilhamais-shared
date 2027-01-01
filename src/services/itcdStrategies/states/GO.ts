import { aliquotaUnica, DividasItcd, emFaixas, IsencaoPorValorItcd, LeiItcdUf, RegraItcd } from '../tabelas';

const CTE_GO = {
    url: 'https://appasp.economia.go.gov.br/legislacao/arquivos/Cte/CTE.htm',
    fonte: 'OFICIAL',
    consultadaEm: '2026-12-30',
} as const;

const isencaoAte = (limite: number, artigo: string): IsencaoPorValorItcd => ({
    limite,
    medidaPor: 'QUINHAO',
    efeito: 'SO_ATE_O_LIMITE',
    artigo,
});

const ISENCAO_DE_20_MIL = isencaoAte(20_000, 'art. 79, I');

const SEM_REGRA_DE_DIVIDAS: DividasItcd = {
    abate: 'controvertido',
    fonte: 'a Lei/GO nº 11.651/1991 só passou a mandar deduzir as dívidas em 26/12/2001 (Lei nº 14.065/2001)',
};

const regraDe2000: RegraItcd = { ...aliquotaUnica(0.04, 'art. 76'), isencao: isencaoAte(1_435.78, 'art. 78, V') };

const regraAte2015 = (isencao: IsencaoPorValorItcd): RegraItcd => ({
    metodo: 'SOBRE_O_TOTAL',
    faixas: [{ ate: 25_000, aliquota: 0.02 }, { ate: 110_000, aliquota: 0.03, limiteExclusivo: true }, { ate: Infinity, aliquota: 0.04 }],
    isencao,
    artigos: 'art. 78',
});
const regraDe2001a2013 = regraAte2015(isencaoAte(1_500, 'art. 79, IV'));
const regraDe2013a2015 = regraAte2015(ISENCAO_DE_20_MIL);

const regraDesde2016: RegraItcd = {
    metodo: 'FAIXA_A_FAIXA',
    faixas: emFaixas([25_000, 0.02], [200_000, 0.04], [600_000, 0.06], [Infinity, 0.08]),
    isencao: ISENCAO_DE_20_MIL,
    artigos: 'art. 78',
};

/**
 * Tributar 70% do valor pela tabela da lei é o mesmo que tributar o valor inteiro com os limites
 * divididos por 0,7 e as alíquotas multiplicadas por 0,7. A isenção continua olhando o valor recebido.
 */
const PARTE_TRIBUTADA_DA_DOACAO = 0.7;
const doacaoComBaseReduzida: RegraItcd = {
    ...regraDesde2016,
    faixas: regraDesde2016.faixas.map(({ ate, aliquota }) => ({
        ate: ate / PARTE_TRIBUTADA_DA_DOACAO,
        aliquota: aliquota * PARTE_TRIBUTADA_DA_DOACAO,
    })),
    ressalvas: [
        {
            texto:
                'a Lei nº 19.871/2017 reduziu a 70% a base das doações feitas de 25/10/2017 a 24/10/2018, mas a Lei nº 20.534/2019 só permitiu pagar depois disso, ' +
                'com a redução, quem entregou a declaração até 25/10/2018. O cálculo aplica a redução; sem ela, o imposto seria maior.',
        },
    ],
    artigos: 'art. 78, com as faixas e as alíquotas ajustadas à base de 70% da Lei nº 19.871/2017, art. 1º',
};

const LEI_13772 = {
    ...CTE_GO,
    norma: 'Lei/GO nº 11.651/1991, redação da Lei nº 13.772/2000',
    causaMortis: regraDe2001a2013,
    doacao: regraDe2001a2013,
} as const;

const LEI_19021 = {
    ...CTE_GO,
    norma: 'Lei/GO nº 11.651/1991, redação da Lei nº 19.021/2015',
    causaMortis: regraDesde2016,
    doacao: regraDesde2016,
} as const;

export const GO: LeiItcdUf = {
    tabelas: [
        {
            // Os 4% vêm de 1992; a isenção em reais mudava todo ano, e este é o valor de 2000.
            ...CTE_GO,
            desde: '2000-01-01',
            norma: 'Lei/GO nº 11.651/1991, redação original',
            causaMortis: regraDe2000,
            doacao: regraDe2000,
            dividas: SEM_REGRA_DE_DIVIDAS,
        },
        { ...LEI_13772, desde: '2001-01-01', dividas: SEM_REGRA_DE_DIVIDAS },
        { ...LEI_13772, desde: '2001-12-26', dividas: { abate: true, fonte: 'Lei/GO nº 11.651/1991, art. 77, § 4º, redação da Lei nº 14.065/2001' } },
        {
            ...CTE_GO,
            desde: '2013-08-03',
            norma: 'Lei/GO nº 11.651/1991, redação das Leis nº 13.772/2000 e nº 18.002/2013',
            causaMortis: regraDe2013a2015,
            doacao: regraDe2013a2015,
        },
        { ...LEI_19021, desde: '2016-01-01' },
        {
            ...LEI_19021,
            desde: '2017-10-25',
            norma: 'Lei/GO nº 11.651/1991, redação da Lei nº 19.021/2015, e Lei nº 19.871/2017',
            doacao: doacaoComBaseReduzida,
        },
        { ...LEI_19021, desde: '2018-10-25' },
    ],
    dividas: { abate: true, fonte: 'Lei/GO nº 11.651/1991, art. 77, § 7º' },
    fonteQuinhao: 'Lei/GO nº 11.651/1991, art. 72, § 1º, e Decreto nº 4.852/1997, art. 379, § 2º',
    naoAplicado: [
        'Soma do que o beneficiário recebeu nos últimos dois anos, para a isenção de R$ 20.000,00 (art. 79).',
        'Isenção do imóvel de até R$ 60.000,00 para quem não tem outro (art. 79, VI).',
        'Soma das doações entre as mesmas pessoas nos últimos 12 meses (art. 77-A).',
        'Base de 70% na herança aberta e paga até 24/10/2018 (Lei nº 19.871/2017, art. 1º, parágrafo único).',
    ],
};

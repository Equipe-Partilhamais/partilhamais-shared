import { aliquotaUnica, emFaixas, LeiItcdUf, RegraItcd, RessalvaItcd } from '../tabelas';

const CTE_AM = {
    url: 'https://sistemas.sefaz.am.gov.br/get/Normas.do?metodo=viewDoc&uuidDoc=ac5497ab-4fbd-4bc8-a51b-32405f61dc30',
    fonte: 'OFICIAL',
    consultadaEm: '2026-12-30',
} as const;

const EM_REVISAO =
    'o art. 119-A cobra 2% só da parcela "que exceder à faixa de isenção", mas a isenção é medida pelo espólio e a lei não diz como descontá-la de cada quinhão. ' +
    'O cálculo cobra desde o primeiro real quando o limite é ultrapassado; com o desconto, o imposto seria menor';

const regraDesde2024 = (limiteDaIsencao: number, medidaPor: 'TOTAL' | 'QUINHAO', artigoDaIsencao: string): RegraItcd => ({
    metodo: 'FAIXA_A_FAIXA',
    faixas: emFaixas([2_000_000, 0.02], [6_000_000, 0.03], [Infinity, 0.04]),
    isencao: { limite: limiteDaIsencao, medidaPor, efeito: 'SO_ATE_O_LIMITE', artigo: artigoDaIsencao },
    artigos: 'art. 119-A',
});

const ALIQUOTA_DA_LIQUIDACAO: RessalvaItcd = {
    texto:
        'até 31/12/2012, o art. 119, § 1º, mandava usar a alíquota do momento da liquidação do imposto, e o art. 122, a da data do óbito. ' +
        'O cálculo usa a da data do óbito (Súmula 112 do STF); liquidado de 2009 em diante, o imposto poderia ser de 2%.',
};

const ISENCAO_COVID: RessalvaItcd = {
    ate: 1_000_000,
    texto:
        'a Lei/AM nº 5.617/2021 isenta a herança de quem morreu de COVID-19 durante a calamidade pública, a partir de 23/03/2020, ' +
        'quando o espólio não passa de R$ 1.000.000,00. O cálculo não sabe a causa da morte e cobra o imposto.',
};

const IMPOSTO_ABAIXO_DE_50_REAIS: RessalvaItcd = {
    ate: 2_499.99,
    texto: 'o art. 118, V, isentava até 22/12/2024 o imposto inferior a R$ 50,00. O cálculo só aplica a isenção do espólio de até R$ 100.000,00 e cobra esse valor.',
};

/** O art. 118, V, isenta o imposto inferior a R$ 50,00: com a alíquota de 2%, a base menor que R$ 2.500,00. */
const regraDe2013: RegraItcd = {
    ...aliquotaUnica(0.02, 'art. 119'),
    isencao: { limite: 2_500, limiteExclusivo: true, medidaPor: 'QUINHAO', efeito: 'SO_ATE_O_LIMITE', artigo: 'art. 118, V, imposto inferior a R$ 50,00' },
};

export const AM: LeiItcdUf = {
    tabelas: [
        {
            ...CTE_AM,
            desde: '1998-01-01',
            norma: 'Lei Complementar/AM nº 19/1997, redação original',
            causaMortis: { ...aliquotaUnica(0.04, 'art. 119'), ressalvas: [ALIQUOTA_DA_LIQUIDACAO] },
            doacao: aliquotaUnica(0.04, 'art. 119'),
        },
        {
            ...CTE_AM,
            desde: '2009-01-01',
            norma: 'Lei Complementar/AM nº 19/1997, redação da LC nº 66/2008',
            causaMortis: aliquotaUnica(0.02, 'art. 119'),
            doacao: aliquotaUnica(0.02, 'art. 119'),
        },
        {
            ...CTE_AM,
            desde: '2013-01-01',
            norma: 'Lei Complementar/AM nº 19/1997, redação das LC nº 66/2008 e nº 112/2012',
            causaMortis: regraDe2013,
            doacao: regraDe2013,
        },
        {
            ...CTE_AM,
            desde: '2020-03-23',
            norma: 'Lei Complementar/AM nº 19/1997, redação das LC nº 66/2008 e nº 112/2012',
            causaMortis: { ...regraDe2013, ressalvas: [ISENCAO_COVID] },
            doacao: regraDe2013,
        },
        {
            ...CTE_AM,
            desde: '2022-12-29',
            norma: 'Lei Complementar/AM nº 19/1997, redação das LC nº 66/2008, nº 112/2012 e nº 242/2022',
            causaMortis: {
                ...aliquotaUnica(0.02, 'art. 119'),
                isencao: { limite: 100_000, medidaPor: 'TOTAL', efeito: 'SO_ATE_O_LIMITE', artigo: 'art. 118, III, "a"' },
                ressalvas: [ISENCAO_COVID, IMPOSTO_ABAIXO_DE_50_REAIS],
            },
            doacao: regraDe2013,
        },
        {
            ...CTE_AM,
            desde: '2024-12-23',
            norma: 'Lei Complementar/AM nº 19/1997, redação da LC nº 269/2024',
            causaMortis: regraDesde2024(400_000, 'TOTAL', 'art. 118, III, "a"'),
            doacao: regraDesde2024(50_000, 'QUINHAO', 'art. 118, IV, "d"'),
            emRevisao: EM_REVISAO,
        },
        {
            ...CTE_AM,
            desde: '2026-01-01',
            norma: 'Lei Complementar/AM nº 19/1997, redação das LC nº 269/2024 e nº 280/2025',
            causaMortis: regraDesde2024(1_000_000, 'TOTAL', 'art. 118, III, "a"'),
            doacao: regraDesde2024(150_000, 'QUINHAO', 'art. 118, IV, "d"'),
            emRevisao: EM_REVISAO,
        },
    ],
    dividas: { abate: 'controvertido', fonte: 'Lei Complementar/AM nº 19/1997, arts. 113 a 136: não mandam abater nem proíbem' },
    fonteQuinhao: 'Lei Complementar/AM nº 19/1997, art. 119-A',
    naoAplicado: [
        'De 2009 a 28/12/2022, isenção do imóvel de até R$ 100.000,00 herdado por quem não tem outro (art. 118, III, "a").',
        'Isenção da doação de imóveis de até R$ 1.000.000,00 a cada cinco anos, por donatário (art. 118, IV, "e").',
        'Soma das doações entre as mesmas pessoas no prazo de um ano (art. 119-A, § 3º).',
    ],
};

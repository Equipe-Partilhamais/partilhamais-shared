import { aliquotaUnica, emFaixas, LeiItcdUf, RegraItcd, RessalvaItcd, TabelaItcd } from '../tabelas';

const LEI_13974 = {
    url: 'https://www.sefaz.pe.gov.br/Legislacao/Tributaria/Documents/Legislacao/Leis_Tributarias/2009/Lei13974_2009.htm',
    fonte: 'OFICIAL',
    consultadaEm: '2026-12-30',
} as const;

const LEI_10260 = {
    ...LEI_13974,
    url: 'https://www.sefaz.pe.gov.br/Legislacao/Tributaria/Documents/Legislacao/Leis_Tributarias/2000/Lei11920_2000.htm',
    consultadaEm: '2026-12-31',
    dividas: { abate: 'controvertido', fonte: 'Lei/PE nº 10.260/1989, art. 5º: não manda abater as dívidas nem proíbe' },
} as const;

const DIVIDAS_DE_2010_A_2025 = { abate: true, fonte: 'Lei/PE nº 13.974/2009, art. 5º, § 2º (redação até 31/12/2025)' } as const;

const regraEmUfir: RegraItcd = {
    metodo: 'SOBRE_O_TOTAL',
    emUnidadeFiscal: true,
    faixas: emFaixas([10_000, 0.04], [50_000, 0.06], [Infinity, 0.08]),
    faixaPor: 'TOTAL',
    artigos: 'art. 1º e Anexo Único',
};

const MOVEIS_ATE_2010: RessalvaItcd = {
    texto:
        'bens móveis, direitos, títulos e créditos só pagavam o imposto acima de 2.500 UFIR (Lei nº 10.260/1989, art. 1º, III), e o cálculo não os separa dos imóveis. ' +
        'Havendo móveis até esse valor, o imposto é menor.',
};
const MOVEIS_ATE_2015: RessalvaItcd = {
    texto:
        'bens móveis e direitos de até R$ 5.000,00, valor de 2009 corrigido a cada ano, eram isentos (Lei nº 13.974/2009, art. 3º, I e X), e o cálculo não os separa dos imóveis. ' +
        'Havendo móveis até esse valor, o imposto é menor.',
};
const comRessalva = (regra: RegraItcd, ressalva: RessalvaItcd): RegraItcd => ({ ...regra, ressalvas: [ressalva] });

type LimitesAte2025 = [isento: number, primeiro: number, segundo: number, terceiro: number];

const METODO_ATE_2025 =
    'até 2025 a tabela só indicava uma alíquota por valor de quinhão, sem dizer se ela incide sobre o valor inteiro ou faixa a faixa. ' +
    'O cálculo aplica sobre o valor inteiro; faixa a faixa, o imposto seria menor.';

const tabelaDoAnexoUnico = (ano: number, [isento, primeiro, segundo, terceiro]: LimitesAte2025): TabelaItcd => {
    const causaMortis: RegraItcd = {
        metodo: 'SOBRE_O_TOTAL',
        faixas: emFaixas([primeiro, 0.02], [segundo, 0.04], [terceiro, 0.06], [Infinity, 0.08]),
        isencao: { limite: isento, medidaPor: 'QUINHAO', efeito: 'SO_ATE_O_LIMITE', artigo: 'art. 3º, I, "b"' },
        ressalvaDoMetodo: METODO_ATE_2025,
        artigos: 'Anexo Único',
    };
    return {
        ...LEI_13974,
        desde: `${ano}-01-01`,
        norma: 'Lei/PE nº 13.974/2009, redação da Lei nº 15.601/2015',
        causaMortis,
        doacao: {
            ...causaMortis,
            ressalvas: [
                {
                    sobreValorIsento: true,
                    texto: 'a isenção anual da doação (art. 3º, X) alcança bens móveis e direitos. Se o bem doado for imóvel, pode haver imposto de 2%.',
                },
            ],
        },
        dividas: DIVIDAS_DE_2010_A_2025,
    };
};

// Limites de 2016 corrigidos pelo IPCA de dezembro a novembro (Lei nº 13.974/2009, art. 21): 6,99%, 2,80%, 4,05%, 3,27%, 4,31%,
// 10,74%, 5,90% e 4,68%. A SEFAZ/PE publicou os percentuais desde 2019. Em reais, a conta bate, com diferença de até dois centavos, com:
// 2019 (cahubeltrao.com.br/309-2); 2021 (Lei Complementar nº 465/2021, art. 4º, e seniorcontadores.com.br); 2022 (seniorcontadores.com.br);
// 2023 (Lei Complementar nº 520/2023 e migalhas.com.br/depeso/395000); e 2025 (SEFAZ/PE).
const LIMITES_CORRIGIDOS: ReadonlyArray<readonly [ano: number, limites: LimitesAte2025]> = [
    [2017, [53_495, 213_980, 320_970, 427_960]],
    [2018, [54_992.86, 219_971.44, 329_957.16, 439_942.88]],
    [2019, [57_220.07, 228_880.28, 343_320.42, 457_760.57]],
    [2020, [59_091.17, 236_364.67, 354_547, 472_729.34]],
    [2021, [61_638, 246_551.99, 369_827.98, 493_103.97]],
    [2022, [68_257.92, 273_031.67, 409_547.5, 546_063.34]],
    [2023, [72_285.13, 289_140.55, 433_710.81, 578_281.08]],
    [2024, [75_668.08, 302_672.31, 454_008.47, 605_344.63]],
];

const ANOS_SEM_TABELA_EM_REAIS: ReadonlySet<number> = new Set([2017, 2018, 2020, 2024]);

const tabelaCorrigida = (ano: number, limites: LimitesAte2025): TabelaItcd => {
    const tabela = tabelaDoAnexoUnico(ano, limites);
    if (!ANOS_SEM_TABELA_EM_REAIS.has(ano)) return tabela;
    const aviso: RessalvaItcd = {
        texto:
            `os limites das faixas de ${ano} foram calculados com o IPCA, como manda a Lei nº 13.974/2009, art. 21, porque a tabela desse ano em reais não foi localizada. ` +
            'Confira na SEFAZ/PE se o valor estiver perto de um limite.',
    };
    const comAviso = (regra: RegraItcd): RegraItcd => ({ ...regra, ressalvas: [...(regra.ressalvas ?? []), aviso] });
    return { ...tabela, causaMortis: comAviso(tabela.causaMortis), doacao: comAviso(tabela.doacao) };
};

/** 2025: faixas corrigidas pelo IPCA, em reais, publicadas pela SEFAZ-PE. */
const regraDe2025: RegraItcd = {
    metodo: 'SOBRE_O_TOTAL',
    faixas: emFaixas([317_412.45, 0.02], [476_118.68, 0.04], [634_824.91, 0.06], [Infinity, 0.08]),
    // R$ 50.000,00 de 2016 corrigidos pelos mesmos índices; o valor de 2025 não foi achado em ato oficial.
    isencao: { limite: 79_353.11, medidaPor: 'QUINHAO', efeito: 'SO_ATE_O_LIMITE', artigo: 'art. 3º, I, "b"' },
    ressalvaDoMetodo: METODO_ATE_2025,
    artigos: 'Anexo Único',
};

const regraDesde2026 = ([isento, ...limites]: [number, number, number, number], ressalvas: readonly RessalvaItcd[] = []): RegraItcd => ({
    metodo: 'FAIXA_A_FAIXA',
    faixas: emFaixas([isento, 0], [limites[0], 0.02], [limites[1], 0.04], [limites[2], 0.06], [Infinity, 0.08]),
    ressalvas,
    artigos: 'Anexo 2, arts. 8º e 11, e Anexo 3',
});

const LIMITES_DE_2026: [number, number, number, number] = [80_000, 350_000, 550_000, 750_000];
// Lei nº 13.974/2009, Anexo 2, art. 28: IPCA de dezembro a novembro, 4,82% (página oficial da SEFAZ-PE).
const LIMITES_DE_2027: [number, number, number, number] = [83_856, 366_870, 576_510, 786_150];

const LIMITES_CALCULADOS: RessalvaItcd = {
    texto: 'os limites de 2027 foram calculados com o IPCA oficial de 4,82%, porque a SEFAZ/PE ainda não publicou a tabela em reais.',
};
const reducaoDaDoacao = (limiteDosQuatroPorCento: number): RessalvaItcd => ({
    ate: limiteDosQuatroPorCento,
    texto:
        'a Lei Complementar nº 575/2026, arts. 17-A e 17-B, reduz pela metade as alíquotas de 2% e 4% nas doações de 1º/12/2026 a 31/05/2027, ' +
        'se o imposto for pago no vencimento e a declaração, entregue até 31/05/2027. O cálculo não aplica a redução.',
});

const NORMA_DESDE_2026 = 'Lei/PE nº 13.974/2009, redação da Lei Complementar nº 563/2025';

export const PE: LeiItcdUf = {
    tabelas: [
        {
            ...LEI_10260,
            desde: '1997-01-01',
            norma: 'Lei/PE nº 10.260/1989, redação da Lei nº 11.413/1996',
            url: 'https://www.sefaz.pe.gov.br/Legislacao/Tributaria/Documents/Legislacao/Leis_Tributarias/1996/Lei11413_96.htm',
            causaMortis: regraEmUfir,
            doacao: { ...regraEmUfir, faixaPor: 'QUINHAO' },
            emRevisao:
                'até 31/12/2000 a tabela mudava com o parentesco, e o cálculo usa a de pais e filhos (4%, 6% ou 8%). Para os demais, inclusive o cônjuge, a primeira faixa era de 6% e as outras, de 8%. ' +
                'A faixa da herança é medida pelo total transmitido, como explica o manual da SEFAZ/PE, e os bens móveis de até 2.500 UFIR não pagavam',
        },
        {
            ...LEI_10260,
            desde: '2001-01-01',
            norma: 'Lei/PE nº 10.260/1989, com as alíquotas da Lei nº 11.920/2000',
            causaMortis: comRessalva(aliquotaUnica(0.05, 'Lei nº 11.920/2000, art. 1º, I'), MOVEIS_ATE_2010),
            doacao: comRessalva(aliquotaUnica(0.05, 'Lei nº 11.920/2000, art. 1º, II, "a"'), MOVEIS_ATE_2010),
        },
        {
            ...LEI_10260,
            desde: '2008-04-01',
            norma: 'Lei/PE nº 10.260/1989, com as alíquotas das Leis nº 11.920/2000 e nº 13.427/2008',
            causaMortis: comRessalva(aliquotaUnica(0.05, 'Lei nº 11.920/2000, art. 1º, I'), MOVEIS_ATE_2010),
            doacao: comRessalva(aliquotaUnica(0.02, 'Lei nº 11.920/2000, art. 1º, II, "b"'), MOVEIS_ATE_2010),
        },
        {
            ...LEI_13974,
            desde: '2010-04-01',
            norma: 'Lei/PE nº 13.974/2009, redação original',
            causaMortis: comRessalva(aliquotaUnica(0.05, 'art. 8º, I'), MOVEIS_ATE_2015),
            doacao: comRessalva(aliquotaUnica(0.02, 'art. 8º, II'), MOVEIS_ATE_2015),
            dividas: DIVIDAS_DE_2010_A_2025,
        },
        tabelaDoAnexoUnico(2016, [50_000, 200_000, 300_000, 400_000]),
        ...LIMITES_CORRIGIDOS.map(([ano, limites]) => tabelaCorrigida(ano, limites)),
        {
            ...LEI_13974,
            desde: '2025-01-01',
            norma: 'Lei/PE nº 13.974/2009, redação da Lei nº 15.601/2015',
            url: 'https://www.sefaz.pe.gov.br/Servicos/ICD/Paginas/Perguntas-e-Respostas.aspx',
            causaMortis: regraDe2025,
            doacao: regraDe2025,
            dividas: DIVIDAS_DE_2010_A_2025,
        },
        {
            ...LEI_13974,
            desde: '2026-01-01',
            norma: NORMA_DESDE_2026,
            causaMortis: regraDesde2026(LIMITES_DE_2026),
            doacao: regraDesde2026(LIMITES_DE_2026),
        },
        {
            ...LEI_13974,
            desde: '2026-12-01',
            norma: NORMA_DESDE_2026,
            causaMortis: regraDesde2026(LIMITES_DE_2026),
            doacao: regraDesde2026(LIMITES_DE_2026, [reducaoDaDoacao(LIMITES_DE_2026[2])]),
        },
        {
            ...LEI_13974,
            desde: '2027-01-01',
            norma: NORMA_DESDE_2026,
            causaMortis: regraDesde2026(LIMITES_DE_2027, [LIMITES_CALCULADOS]),
            doacao: regraDesde2026(LIMITES_DE_2027, [LIMITES_CALCULADOS, reducaoDaDoacao(LIMITES_DE_2027[2])]),
        },
        {
            ...LEI_13974,
            desde: '2027-06-01',
            norma: NORMA_DESDE_2026,
            causaMortis: regraDesde2026(LIMITES_DE_2027, [LIMITES_CALCULADOS]),
            doacao: regraDesde2026(LIMITES_DE_2027, [LIMITES_CALCULADOS]),
        },
    ],
    dividas: { abate: true, fonte: 'Lei/PE nº 13.974/2009, Anexo 2, art. 9º, § 2º' },
    fonteQuinhao: 'Lei/PE nº 13.974/2009, Anexo 3',
    naoAplicado: [
        'Desconto de 7% no pagamento em cota única até o vencimento (Anexo 2, art. 17, § 1º).',
        'Isenção do único imóvel residencial de até R$ 270.000,00 para cônjuge e filhos sem outro imóvel (Anexo 2, art. 8º, I).',
        'Alíquotas de 1% e 2% das doações de julho a dezembro de 2025 pagas no vencimento (Lei Complementar nº 563/2025, art. 16).',
        'Soma das doações ao mesmo donatário no ano civil (Anexo 2, art. 8º, III).',
    ],
};

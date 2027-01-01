import { aliquotaUnica, DividasItcd, emFaixas, IsencaoPorValorItcd, LeiItcdUf, RegraItcd, RessalvaItcd } from '../tabelas';

const LEI_8821_COMPILADA = {
    url: 'https://ww3.al.rs.gov.br/filerepository/replegiscomp/Lei%20n%C2%BA%2008.821.pdf',
    fonte: 'OFICIAL',
    consultadaEm: '2026-12-31',
} as const;

const DIVIDAS_ATE_2012: DividasItcd = {
    abate: 'controvertido',
    fonte: 'a Lei/RS nº 8.821/1989, art. 12, § 3º, proibia abater dívidas até ser revogada pela Lei nº 14.136/2012, e o TJRS declarou o dispositivo inconstitucional na ADI nº 70007457880',
};

// Entre o óbito e a avaliação podem passar muitos anos de correção do índice, o que muda a faixa.
// Índice maior só baixa o imposto: por isso a dúvida some onde ele já é o mínimo.
const indiceDaAvaliacao = (acimaDe?: number): RessalvaItcd => ({
    acimaDe,
    texto:
        'a lei mede a isenção e as faixas pelo valor do índice (UFIR ou UPF-RS) na data da avaliação, e o cálculo usa o da data do óbito ou da doação. ' +
        'Em avaliação feita anos depois, o índice é maior, e o imposto pode cair de faixa ou ficar isento.',
});

const isencaoDoQuinhao = (limite: number): IsencaoPorValorItcd => ({
    limite,
    emUnidadeFiscal: true,
    medidaPor: 'QUINHAO',
    efeito: 'SO_ATE_O_LIMITE',
    artigo: 'art. 7º, IX',
});

type LimitesDaProgressividade = [ate1: number, ate2: number, ate3: number, ate4: number, ate5: number, ate6: number, ate7: number];

/** Redação da Lei nº 11.074/1997: a doação não tem as faixas de 1% e 2%. */
const progressividadeDe1997 = (limiteDaIsencao: number, limites: LimitesDaProgressividade): { causaMortis: RegraItcd; doacao: RegraItcd } => {
    const [ate1, ate2, ate3, ate4, ate5, ate6, ate7] = limites;
    const faixasDesde3 = [[ate3, 0.03], [ate4, 0.04], [ate5, 0.05], [ate6, 0.06], [ate7, 0.07], [Infinity, 0.08]] as const;
    return {
        causaMortis: {
            metodo: 'SOBRE_O_TOTAL',
            emUnidadeFiscal: true,
            faixas: emFaixas([ate1, 0.01], [ate2, 0.02], ...faixasDesde3),
            isencao: isencaoDoQuinhao(limiteDaIsencao),
            ressalvas: [indiceDaAvaliacao()],
            artigos: 'art. 18',
        },
        doacao: {
            metodo: 'SOBRE_O_TOTAL',
            emUnidadeFiscal: true,
            faixas: emFaixas(...faixasDesde3),
            ressalvas: [indiceDaAvaliacao(ate3)],
            artigos: 'art. 19',
        },
    };
};

export const RS: LeiItcdUf = {
    tabelas: [
        {
            ...LEI_8821_COMPILADA,
            desde: '1998-01-01',
            norma: 'Lei/RS nº 8.821/1989, redação da Lei nº 11.074/1997',
            ...progressividadeDe1997(60_000, [80_000, 100_000, 120_000, 130_000, 140_000, 150_000, 160_000]),
            dividas: DIVIDAS_ATE_2012,
        },
        {
            // 1 UFIR = 0,175146078 UPF-RS, arredondando cada limite para a unidade imediatamente superior.
            ...LEI_8821_COMPILADA,
            desde: '2001-01-01',
            norma: 'Lei/RS nº 8.821/1989, redação da Lei nº 11.074/1997, com os limites convertidos pela Lei nº 11.561/2000, art. 6º',
            ...progressividadeDe1997(10_509, [14_012, 17_515, 21_018, 22_769, 24_521, 26_272, 28_024]),
            dividas: DIVIDAS_ATE_2012,
        },
        {
            // A Lei nº 13.337/2009 valeu na publicação onde reduzia o imposto e 90 dias depois onde aumentava.
            // O Decreto nº 47.213/2010 fixou o período: até 31/03/2010, alíquota antiga quando menor que 4%.
            ...LEI_8821_COMPILADA,
            desde: '2009-12-31',
            norma: 'Lei/RS nº 8.821/1989, redação da Lei nº 13.337/2009, com a transição do Decreto nº 47.213/2010',
            causaMortis: {
                metodo: 'SOBRE_O_TOTAL',
                emUnidadeFiscal: true,
                faixas: emFaixas([14_012, 0.01], [17_515, 0.02], [21_018, 0.03], [Infinity, 0.04]),
                isencao: isencaoDoQuinhao(10_509),
                ressalvas: [indiceDaAvaliacao()],
                artigos: 'art. 18 (Decreto nº 33.156/1989, art. 22, § 4º)',
            },
            doacao: aliquotaUnica(0.03, 'art. 19'),
            dividas: DIVIDAS_ATE_2012,
        },
        {
            ...LEI_8821_COMPILADA,
            desde: '2010-04-01',
            norma: 'Lei/RS nº 8.821/1989, redação da Lei nº 13.337/2009',
            causaMortis: { ...aliquotaUnica(0.04, 'art. 18'), isencao: isencaoDoQuinhao(10_509), ressalvas: [indiceDaAvaliacao()] },
            doacao: aliquotaUnica(0.03, 'art. 19'),
            dividas: DIVIDAS_ATE_2012,
        },
        {
            // Os arts. 18, § 2º, III, e 19, § 2º, III, usam a UPF-RS da data da avaliação, que o caso não
            // informa; aqui vale a do óbito.
            desde: '2016-01-01',
            norma: 'Lei/RS nº 8.821/1989, redação da Lei nº 14.741/2015',
            url: 'https://legislacao.sefaz.rs.gov.br/Site/DocumentView.aspx?inpKey=109695',
            fonte: 'OFICIAL',
            consultadaEm: '2026-12-30',
            causaMortis: {
                metodo: 'SOBRE_O_TOTAL',
                emUnidadeFiscal: true,
                faixas: emFaixas([2_000, 0], [10_000, 0.03], [30_000, 0.04], [50_000, 0.05], [Infinity, 0.06]),
                artigos: 'art. 18',
                ressalvas: [indiceDaAvaliacao()],
            },
            doacao: {
                metodo: 'SOBRE_O_TOTAL',
                emUnidadeFiscal: true,
                faixas: emFaixas([10_000, 0.03], [Infinity, 0.04]),
                artigos: 'art. 19',
                ressalvas: [indiceDaAvaliacao(10_000)],
            },
        },
    ],
    dividas: {
        abate: 'controvertido',
        fonte: 'a Lei/RS nº 14.136/2012 revogou a proibição do art. 12, § 3º, da Lei nº 8.821/1989, e a IN DRP nº 45/98, Título II, item 6.6, só admite parte das dívidas',
    },
    fonteQuinhao: 'Lei/RS nº 8.821/1989, art. 18',
    naoAplicado: [
        'UPF-RS da data da avaliação do bem, em vez da data do óbito (arts. 18, § 2º, III, e 19, § 2º, III).',
        'Isenção do imposto menor que 4 UPF-RS (art. 7º, X).',
        'Isenções do imóvel urbano e do imóvel rural de herdeiro sem outro imóvel (art. 7º).',
        'Soma das doações entre as mesmas pessoas em menos de um ano (art. 19, § 2º, I); até 30/12/2009, de todas as anteriores.',
        'Até 30/12/2009, herança por testamento: tabela da doação (3% a 8%); até 2015, sem a isenção do quinhão de 10.509 UPF-RS (arts. 7º, IX, 18 e 19).',
        'Redução a 4% (herança) e 3% (doação) dos fatos até 30/12/2009, só para quem pediu e pagou até 18/12/2015, último prazo aberto (Leis nº 13.337/2009, nº 13.803/2011 e nº 14.136/2012; Decreto nº 52.570/2015).',
    ],
};

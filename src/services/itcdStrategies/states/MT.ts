import { aliquotaUnica, DividasItcd, emFaixas, LeiItcdUf, MetodoItcd, RegraItcd } from '../tabelas';

const DIARIO_OFICIAL = 'https://www.iomat.mt.gov.br/portal/edicoes/download';

// O compilado da SEFAZ-MT exige captcha: cada redação foi lida no Diário Oficial que a publicou.
const LIDA_NO_DIARIO = { fonte: 'OFICIAL', consultadaEm: '2026-12-31' } as const;

const DIVIDAS_PROIBIDAS: DividasItcd = {
    abate: false,
    fonte: 'Lei/MT nº 7.850/2002, art. 10, parágrafo único, revogado em 29/12/2016 pela Lei nº 10.488/2016',
};

const herancaDe2003a2017 = (metodo: MetodoItcd, artigos: string): RegraItcd => ({
    metodo,
    emUnidadeFiscal: true,
    faixas: emFaixas([500, 0], [2_250, 0.02], [Infinity, 0.04]),
    ressalvas: [
        {
            comVariosBeneficiarios: true,
            acimaDe: 500,
            sobreValorIsento: true,
            texto:
                'a Lei nº 7.850/2002, art. 6º, I, "a", isentava pelo "valor total do espólio", e a tabela do art. 19, por fato gerador, que é um por herdeiro. ' +
                'O cálculo segue a tabela e isenta o quinhão de até 500 UPF/MT; medido pelo espólio, haveria imposto.',
        },
        {
            comVariosBeneficiarios: true,
            acimaDe: 500,
            texto:
                'a Lei nº 7.850/2002, art. 6º, I, "a", media a isenção pelo "valor total do espólio", e a tabela do art. 19 vale por fato gerador, que é um por herdeiro. ' +
                'O cálculo mede a faixa pelo quinhão; medida pelo espólio, o imposto seria maior.',
        },
    ],
    artigos: `arts. 6º, I, "a", e 19, I${artigos}`,
});

const doacaoDe2003a2017 = (metodo: MetodoItcd, artigos: string): RegraItcd => ({
    metodo,
    emUnidadeFiscal: true,
    faixas: emFaixas([200, 0], [900, 0.02], [Infinity, 0.04]),
    artigos: `arts. 6º, II, "a", e 19, II${artigos}`,
});

const semCalculoPorFaixa = (regra: RegraItcd): RegraItcd => ({
    ...regra,
    ressalvaDoMetodo:
        'a Lei nº 8.631/2006 revogou os §§ 1º e 2º do art. 19, que mandavam calcular faixa a faixa, e não pôs outra regra no lugar. ' +
        'O cálculo aplica a alíquota da faixa ao valor inteiro; faixa a faixa, o imposto seria menor.',
    ressalvas: [
        ...(regra.ressalvas ?? []),
        {
            antesDe: '2007-03-29',
            texto:
                'a Lei nº 8.631/2006, publicada em 29/12/2006, aumentou o imposto desde 01/01/2007 sem esperar a regra dos 90 dias ' +
                '(Constituição, art. 150, III, "c"), que iria até 28/03/2007. O cálculo segue a data da lei; pela regra anterior, faixa a faixa, o imposto seria menor.',
        },
    ],
});

const LEI_8631 = {
    ...LIDA_NO_DIARIO,
    norma: 'Lei/MT nº 7.850/2002, redação da Lei nº 8.631/2006',
    url: `${DIARIO_OFICIAL}/1168`,
    causaMortis: semCalculoPorFaixa(herancaDe2003a2017('SOBRE_O_TOTAL', '')),
    doacao: semCalculoPorFaixa(doacaoDe2003a2017('SOBRE_O_TOTAL', '')),
} as const;

export const MT: LeiItcdUf = {
    tabelas: [
        {
            ...LIDA_NO_DIARIO,
            desde: '1998-01-01',
            norma: 'Lei/MT nº 6.893/1997',
            url: `${DIARIO_OFICIAL}/11817`,
            causaMortis: aliquotaUnica(0.02, 'art. 4º'),
            doacao: aliquotaUnica(0.02, 'art. 4º'),
            dividas: { abate: 'controvertido', fonte: 'a Lei/MT nº 6.893/1997 não tratava das dívidas do falecido' },
        },
        {
            ...LIDA_NO_DIARIO,
            desde: '2003-01-01',
            norma: 'Lei/MT nº 7.850/2002, redação original',
            url: `${DIARIO_OFICIAL}/13177`,
            causaMortis: herancaDe2003a2017('FAIXA_A_FAIXA', ' e §§ 1º e 2º'),
            doacao: doacaoDe2003a2017('FAIXA_A_FAIXA', ' e §§ 1º e 2º'),
            dividas: DIVIDAS_PROIBIDAS,
        },
        { ...LEI_8631, desde: '2007-01-01', dividas: DIVIDAS_PROIBIDAS },
        // A Lei nº 10.488/2016 liberou as dívidas na publicação e só trocou a tabela em abril de 2017.
        { ...LEI_8631, desde: '2016-12-29' },
        {
            desde: '2017-04-01',
            norma: 'Lei/MT nº 7.850/2002, redação da Lei nº 10.488/2016',
            url: `${DIARIO_OFICIAL}/14711`,
            fonte: 'OFICIAL',
            consultadaEm: '2026-12-30',
            causaMortis: {
                metodo: 'FAIXA_A_FAIXA',
                emUnidadeFiscal: true,
                faixas: emFaixas([1_500, 0], [4_000, 0.02], [8_000, 0.04], [16_000, 0.06], [Infinity, 0.08]),
                artigos: 'arts. 6º, I, "a", e 19, I e §§ 3º e 4º',
            },
            doacao: {
                metodo: 'FAIXA_A_FAIXA',
                emUnidadeFiscal: true,
                faixas: emFaixas([500, 0], [1_000, 0.02], [4_000, 0.04], [10_000, 0.06], [Infinity, 0.08]),
                artigos: 'arts. 6º, II, "a", e 19, II e §§ 3º e 4º',
            },
        },
    ],
    dividas: {
        abate: 'controvertido',
        fonte: 'a Lei/MT nº 10.488/2016, art. 4º, revogou a proibição de abater dívidas, e a Lei nº 7.850/2002 não passou a mandar abater',
    },
    fonteQuinhao: 'Lei/MT nº 7.850/2002, art. 19, I',
    naoAplicado: [
        'Dispensa do imposto menor que 1 UPF/MT (art. 19, § 6º).',
        'Soma das doações entre as mesmas pessoas no ano civil (art. 19, § 5º).',
        'De 1998 a 2002, não incidência sobre o imóvel de moradia ou de sustento da família de até 250 UPF/MT (Lei nº 6.893/1997, art. 2º, V).',
    ],
};

import { aliquotaUnica, emFaixas, LeiItcdUf, RegraItcd, RessalvaItcd, TabelaItcd } from '../tabelas';

const SINJ = 'https://www.sinj.df.gov.br/sinj/Norma';
/** Base de legislação da Receita do DF: `tipo` 4 é lei complementar; 5, lei; 452, ato declaratório da SUREC. */
const naReceitaDoDf = (numero: number, ano: number, tipo: number): string =>
    `https://ww1.receita.fazenda.df.gov.br/legislacao/visualizar-legislacao?txtNumero=${numero}&txtAno=${ano}&txtTipo=${tipo}&txtParte=.`;

const LIDA_NA_RECEITA = { fonte: 'OFICIAL', consultadaEm: '2026-12-31' } as const;
const LEI_3804 = naReceitaDoDf(3804, 2006, 5);
const ALIQUOTA_DE_4 = 0.04;

/** De 2007 a 15/10/2015 a lei só falava em "patrimônio transmitido pelo de cujus", e a Receita negava a isenção pelo espólio. */
const isencaoPelaHerancaInteira = (limite: number, ...ressalvas: RessalvaItcd[]): RegraItcd => ({
    ...aliquotaUnica(ALIQUOTA_DE_4, 'art. 9º'),
    isencao: { limite, medidaPor: 'TOTAL', efeito: 'SO_ATE_O_LIMITE', artigo: 'art. 6º, II' },
    ressalvas: [
        {
            ate: limite,
            texto:
                'a isenção do art. 6º, II, olhava o "patrimônio transmitido pelo de cujus", e a Lei nº 5.549/2015 só depois a mediu por herdeiro. ' +
                'O cálculo compara o limite com a herança inteira; comparado com o quinhão, não haveria imposto.',
        },
        ...ressalvas,
    ],
});

/** O limite de 2007 e de 2008 foi corrigido pelo INPC, mas só aparece em despachos, e não em ato declaratório. */
const limiteCorrigidoSemAto = (limiteDosDespachos: number, valorEscrito: string): RessalvaItcd[] =>
    [false, true].map(comVariosBeneficiarios => ({
        acimaDe: 60_000,
        ate: limiteDosDespachos,
        ...(comVariosBeneficiarios && { comVariosBeneficiarios }),
        texto:
            `a lei manda corrigir todo ano o limite de R$ 60.000,00 da isenção, mas os atos declaratórios deste ano não trazem o valor corrigido; despachos da Receita do DF usaram ${valorEscrito}. ` +
            'O cálculo usa R$ 60.000,00; com o limite corrigido, a herança entre os dois valores seria isenta.',
    }));

const ateOutubroDe2015 = (ano: number, norma: string, url: string, causaMortis: RegraItcd): TabelaItcd => ({
    ...LIDA_NA_RECEITA,
    desde: `${ano}-01-01`,
    norma: `Lei/DF nº 3.804/2006, redação original${norma}`,
    url,
    causaMortis,
    doacao: aliquotaUnica(ALIQUOTA_DE_4, 'art. 9º'),
});

const comLimiteDoAto = (ano: number, limite: number, ato: string, url: string): TabelaItcd =>
    ateOutubroDe2015(ano, `, com o limite do Ato Declaratório ${ato}`, url, isencaoPelaHerancaInteira(limite));

/** Isenção medida por herdeiro, em vigor desde 16/10/2015. */
const isencaoPorHerdeiro = (limite: number, desde: string): Pick<RegraItcd, 'isencao' | 'ressalvas'> => {
    const pelaLei6466 = desde >= '2020-01-01';
    const [artigo, citacao] = pelaLei6466
        ? ['Lei/DF nº 6.466/2019, art. 6º, V', 'a isenção da Lei nº 6.466/2019, art. 6º, V, fala em "patrimônio transmitido pelo de cujus", e o § 5º']
        : ['art. 6º, II e § 3º', 'a isenção da Lei nº 3.804/2006, art. 6º, II, fala em "patrimônio transmitido pelo de cujus", e o § 3º'];
    return {
        isencao: { limite, medidaPor: 'QUINHAO', efeito: 'SO_ATE_O_LIMITE', artigo },
        ressalvas: [
            {
                sobreValorIsento: true,
                comVariosBeneficiarios: true,
                acimaDe: limite,
                texto:
                    `${citacao}, em patrimônio transmitido "ao herdeiro". ` +
                    'O cálculo compara o limite com o quinhão; comparado com a herança inteira, haveria imposto.',
            },
        ],
    };
};

const comAliquotaUnicaPorHerdeiro = (desde: string, limite: number, ato: string, url: string): TabelaItcd => ({
    ...LIDA_NA_RECEITA,
    desde,
    norma: `Lei/DF nº 3.804/2006, com a isenção da Lei nº 5.549/2015 e o limite do Ato Declaratório ${ato}`,
    url,
    causaMortis: { ...aliquotaUnica(ALIQUOTA_DE_4, 'art. 9º'), ...isencaoPorHerdeiro(limite, desde) },
    doacao: aliquotaUnica(ALIQUOTA_DE_4, 'art. 9º'),
});

/** Os limites são corrigidos todo ano pelo INPC (LC/DF nº 435/2001) e publicados em ato declaratório. */
const tabelaProgressiva = (
    desde: string,
    [primeiroLimite, segundoLimite, limiteDaIsencao]: [number, number, number],
    ato: string,
    url: string,
    consultadaEm = '2026-12-31'
): TabelaItcd => {
    const regra = {
        metodo: 'FAIXA_A_FAIXA' as const,
        faixas: emFaixas([primeiroLimite, 0.04], [segundoLimite, 0.05], [Infinity, 0.06]),
        artigos: 'art. 9º',
    };
    return {
        desde,
        norma: `Lei/DF nº 3.804/2006, redação da Lei nº 5.549/2015, com os limites do ${ato}`,
        url,
        fonte: 'OFICIAL',
        consultadaEm,
        causaMortis: { ...regra, ...isencaoPorHerdeiro(limiteDaIsencao, desde) },
        doacao: regra,
    };
};

const tabelaDoAno = (ano: number, limites: [number, number, number], ato: string, url: string): TabelaItcd =>
    tabelaProgressiva(`${ano}-01-01`, limites, ato, url, '2026-12-30');

const tabelaDoAtoDaSurec = (ano: number, numero: number, limites: [number, number, number]): TabelaItcd =>
    tabelaProgressiva(`${ano}-01-01`, limites, `Ato Declaratório SUREC nº ${numero}/${ano - 1}`, naReceitaDoDf(numero, ano - 1, 452));

const ATO_DE_2025 = `${SINJ}/f240766a60394ab39e3945edaebe4280/seec_sefaz_surec_atd_38_2024.html`;
const ATO_DE_2016 = naReceitaDoDf(100, 2015, 452);

export const DF: LeiItcdUf = {
    tabelas: [
        {
            // A lei manda produzir efeitos desde 1º de março de 1988, antes dela mesma: vale a data do novo sistema tributário (ADCT, art. 34).
            ...LIDA_NA_RECEITA,
            desde: '1989-03-01',
            norma: 'Lei/DF nº 10/1988',
            url: naReceitaDoDf(10, 1988, 5),
            causaMortis: aliquotaUnica(ALIQUOTA_DE_4, 'art. 6º'),
            doacao: aliquotaUnica(ALIQUOTA_DE_4, 'art. 6º'),
            dividas: {
                abate: 'controvertido',
                fonte: 'a Lei/DF nº 10/1988 não tratava das dívidas do falecido, e o Decreto nº 16.116/1994, art. 8º, só deduzia a parte do preço do bem que ele não tinha pagado',
            },
        },
        ateOutubroDe2015(2007, '', LEI_3804, isencaoPelaHerancaInteira(60_000, ...limiteCorrigidoSemAto(61_557.24, 'R$ 61.557,24'))),
        ateOutubroDe2015(2008, '', LEI_3804, isencaoPelaHerancaInteira(60_000, ...limiteCorrigidoSemAto(64_503.14, 'R$ 64.503,14'))),
        comLimiteDoAto(2009, 69_146.61, 'DIRAR nº 23/2008', naReceitaDoDf(23, 2008, 151)),
        comLimiteDoAto(2010, 72_030.03, 'SUREC nº 1/2010', naReceitaDoDf(1, 2010, 452)),
        comLimiteDoAto(2011, 76_409.45, 'SUREC nº 2/2010', naReceitaDoDf(2, 2010, 452)),
        comLimiteDoAto(2012, 81_123.91, 'SUREC nº 3/2011', naReceitaDoDf(3, 2011, 452)),
        comLimiteDoAto(2013, 85_958.90, 'SUREC nº 2/2012', naReceitaDoDf(2, 2012, 452)),
        comLimiteDoAto(2014, 90_755.41, 'SUREC nº 108/2013', naReceitaDoDf(108, 2013, 452)),
        comLimiteDoAto(2015, 96_500.22, 'SUREC nº 106/2014', naReceitaDoDf(106, 2014, 452)),
        comAliquotaUnicaPorHerdeiro('2015-10-16', 96_500.22, 'SUREC nº 106/2014', naReceitaDoDf(106, 2014, 452)),
        comAliquotaUnicaPorHerdeiro('2016-01-01', 107_086.30, 'SUREC nº 100/2015', ATO_DE_2016),
        // As alíquotas da Lei nº 5.549/2015 esperaram 90 dias; a isenção por herdeiro valeu na publicação.
        tabelaProgressiva('2016-01-14', [1_000_000, 2_000_000, 107_086.30], 'texto da lei e a isenção do Ato Declaratório SUREC nº 100/2015', LEI_3804),
        tabelaDoAtoDaSurec(2017, 81, [1_073_900, 2_147_800, 114_999.98]),
        tabelaDoAtoDaSurec(2018, 106, [1_094_733.66, 2_189_467.32, 117_230.98]),
        tabelaDoAtoDaSurec(2019, 9, [1_133_706.18, 2_267_412.36, 121_404.40]),
        tabelaDoAtoDaSurec(2020, 11, [1_171_912.08, 2_343_824.16, 125_495.73]),
        tabelaDoAtoDaSurec(2021, 26, [1_232_851.51, 2_465_703.02, 132_021.51]),
        tabelaDoAtoDaSurec(2022, 29, [1_367_972.04, 2_735_944.07, 146_491.07]),
        tabelaDoAtoDaSurec(2023, 22, [1_449_639.96, 2_899_279.93, 155_236.58]),
        // O ato de 2025 publica, ao lado dos novos, os limites de 2024.
        tabelaDoAno(2024, [1_505_451.10, 3_010_902.20, 161_213.19], 'Ato Declaratório SUREC nº 38/2024 (valores de 2024)', ATO_DE_2025),
        tabelaDoAno(2025, [1_578_314.94, 3_156_629.87, 169_015.91], 'Ato Declaratório SUREC nº 38/2024', ATO_DE_2025),
        tabelaDoAno(2026, [1_644_288.50, 3_288_577.00, 176_080.78], 'Ato Declaratório SUREC nº 25/2025', `${SINJ}/5d5a001e8f024029983a75abc5159ee9/seec_surec_atd_25_2025.html`),
        tabelaDoAno(2027, [1_724_694.21, 3_449_388.42, 184_691.13], 'Ato Declaratório SERT nº 4/2026', `${SINJ}/eb7a16b691b74ad1b323338231d49f8b/seec_sert_atd_4_2026.html`),
    ],
    dividas: { abate: true, fonte: 'Lei/DF nº 3.804/2006, art. 7º, I' },
    fonteQuinhao: 'Lei/DF nº 3.804/2006, art. 9º, § 1º',
    naoAplicado: [
        'Correção da base de cálculo pelo INPC até o vencimento (art. 8º).',
        'Soma das doações entre as mesmas pessoas nos últimos 12 meses (art. 9º, § 2º).',
        'De 1997 a 2006, isenção da herança de até 600 UPDF do dono de um só imóvel, usado como moradia (Lei nº 1.343/1996).',
    ],
};

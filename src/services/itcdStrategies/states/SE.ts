import { aliquotaUnica, emFaixas, IsencaoPorValorItcd, LeiItcdUf, RegraItcd, RessalvaItcd } from '../tabelas';

const isencaoDeAte = (limite: number, artigo = 'art. 8º, IV'): IsencaoPorValorItcd => ({
    limite,
    emUnidadeFiscal: true,
    medidaPor: 'QUINHAO',
    efeito: 'SO_ATE_O_LIMITE',
    artigo,
});

const isencao = isencaoDeAte(500);

const doacaoDeMoveis: RegraItcd = {
    metodo: 'SOBRE_O_TOTAL',
    emUnidadeFiscal: true,
    faixas: emFaixas([Infinity, 0.02]),
    isencao,
    artigos: 'art. 14, III-A',
};

const QUOTAS_DE_SOCIEDADE: RessalvaItcd = {
    texto:
        'quotas de sociedade herdadas pagam 2% (art. 14, I-A), e o cadastro de bens não as separa. O cálculo aplica a tabela geral a todos os bens; ' +
        'havendo quotas, o imposto é menor.',
};

const LEI_7724 = {
    url: 'https://aleselegis.al.se.leg.br/Arquivo/Documents/legislacao/html/L77242013.html',
    fonte: 'OFICIAL',
    consultadaEm: '2026-12-31',
} as const;

const quatroPorCento = (limiteDaIsencao: number, artigos: string, artigoDaIsencao?: string): RegraItcd => ({
    ...aliquotaUnica(0.04, artigos),
    isencao: isencaoDeAte(limiteDaIsencao, artigoDaIsencao),
});

// Lei nº 8.044/2015: até 1.000 UFP/SE a herança não tem alíquota.
const herancaDe2016: RegraItcd = {
    metodo: 'SOBRE_O_TOTAL',
    emUnidadeFiscal: true,
    faixas: emFaixas([1_000, 0], [3_500, 0.02], [7_000, 0.04], [14_000, 0.06], [Infinity, 0.08]),
    isencao: isencaoDeAte(1_000),
    ressalvaDoMetodo:
        'de 2016 a 30/03/2019 o art. 14, I, dava a alíquota "para bem ou direito com valor" em cada faixa. O cálculo mede a faixa pelo quinhão e aplica a alíquota sobre o valor inteiro; ' +
        'bem a bem ou faixa a faixa, o imposto seria menor.',
    artigos: 'art. 14, I',
};

const faixasDaLei8498 = emFaixas([2_417, 0.03], [12_086, 0.06], [Infinity, 0.08]);

const regraDaLei8498: RegraItcd = {
    metodo: 'SOBRE_O_TOTAL',
    emUnidadeFiscal: true,
    faixas: faixasDaLei8498,
    isencao: isencaoDeAte(200),
    artigos: 'art. 14, I a III e § 1º',
};

const TABELA_DA_LEI_8498 = {
    ...LEI_7724,
    norma: 'Lei/SE nº 7.724/2013, redação da Lei nº 8.498/2018',
    causaMortis: regraDaLei8498,
    doacao: regraDaLei8498,
};

const reducaoDe2019 = (aliquota: number): RegraItcd => ({ ...aliquotaUnica(aliquota, 'art. 14, § 4º'), isencao: isencaoDeAte(200) });

const herancaDesde2023: RegraItcd = {
    metodo: 'SOBRE_O_TOTAL',
    emUnidadeFiscal: true,
    faixas: faixasDaLei8498,
    isencao,
    ressalvas: [QUOTAS_DE_SOCIEDADE],
    artigos: 'art. 14, I e § 1º',
};

export const SE: LeiItcdUf = {
    tabelas: [
        {
            ...LEI_7724,
            desde: '1989-04-01',
            norma: 'Lei/SE nº 2.704/1989',
            url: 'https://aleselegis.al.se.leg.br/Arquivo/Documents/legislacao/html/L27041989.html',
            // A isenção era em valores de referência (VR/SE), trocados pela UFP/SE em 1993 (Lei nº 3.294/1992, art. 3º).
            causaMortis: quatroPorCento(200, 'art. 10', 'art. 7º, VI'),
            doacao: quatroPorCento(200, 'art. 10', 'art. 7º, VI'),
            dividas: { abate: 'controvertido', fonte: 'Lei/SE nº 2.704/1989, art. 9º: não manda abater nem proíbe' },
        },
        {
            ...LEI_7724,
            desde: '2013-11-11',
            norma: 'Lei/SE nº 7.724/2013, redação original',
            causaMortis: quatroPorCento(200, 'art. 14, I'),
            doacao: quatroPorCento(200, 'art. 14, II'),
        },
        {
            ...LEI_7724,
            desde: '2016-01-01',
            norma: 'Lei/SE nº 7.724/2013, redação da Lei nº 8.044/2015',
            causaMortis: herancaDe2016,
            doacao: quatroPorCento(1_000, 'art. 14, II'),
        },
        {
            ...LEI_7724,
            desde: '2017-12-26',
            norma: 'Lei/SE nº 7.724/2013, redação da Lei nº 8.044/2015',
            causaMortis: herancaDe2016,
            doacao: {
                ...quatroPorCento(1_000, 'art. 14, II'),
                // O limite da ressalva segue a medida das faixas.
                emUnidadeFiscal: true,
                ressalvas: [
                    {
                        sobreValorIsento: true,
                        acimaDe: 200,
                        texto:
                            'a Lei nº 8.348/2017 baixou a isenção de 1.000 para 200 UFP/SE e diz valer desde a publicação, em 26/12/2017. ' +
                            'O cálculo só a aplica depois de 90 dias, em 26/03/2018, pela regra da Constituição. Antes disso, o fisco pode cobrar 4%.',
                    },
                ],
            },
        },
        {
            // Publicada em 26/12/2017. A lei se diz em vigor na publicação; por reduzir a isenção, aplicam-se aqui os 90 dias da Constituição.
            ...LEI_7724,
            desde: '2018-03-26',
            norma: 'Lei/SE nº 7.724/2013, redação das Leis nº 8.044/2015 e nº 8.348/2017',
            causaMortis: {
                ...herancaDe2016,
                isencao: isencaoDeAte(200),
                ressalvas: [
                    {
                        sobreValorIsento: true,
                        acimaDe: 200,
                        ate: 1_000,
                        texto: 'a herança acima de 200 e até 1.000 UFP/SE não é isenta (art. 8º, IV), mas o art. 14, I, não lhe dá alíquota. O cálculo não cobra imposto.',
                    },
                ],
            },
            doacao: quatroPorCento(200, 'art. 14, II'),
        },
        // Publicada em 31/12/2018, com efeitos 90 dias depois (art. 2º).
        { ...TABELA_DA_LEI_8498, desde: '2019-03-31' },
        {
            // Fatos geradores de 24/04 a 31/07/2019 (Decreto nº 40.363/2019, art. 2º).
            ...LEI_7724,
            desde: '2019-04-24',
            norma: 'Lei/SE nº 7.724/2013, redação da Lei nº 8.520/2019',
            causaMortis: reducaoDe2019(0.02),
            doacao: reducaoDe2019(0.02),
        },
        { ...TABELA_DA_LEI_8498, desde: '2019-08-01' },
        {
            // Fatos geradores de 08 a 30/11/2019 (Decreto nº 40.479/2019, art. 2º).
            ...LEI_7724,
            desde: '2019-11-08',
            norma: 'Lei/SE nº 7.724/2013, redação da Lei nº 8.594/2019',
            causaMortis: reducaoDe2019(0.03),
            doacao: reducaoDe2019(0.03),
        },
        { ...TABELA_DA_LEI_8498, desde: '2019-12-01' },
        {
            ...LEI_7724,
            desde: '2020-08-12',
            norma: 'Lei/SE nº 7.724/2013, redação da Lei nº 8.729/2020',
            causaMortis: { ...regraDaLei8498, artigos: 'art. 14, I e § 1º' },
            doacao: {
                ...regraDaLei8498,
                faixas: emFaixas([6_900, 0.02], [46_019, 0.04], [Infinity, 0.08]),
                artigos: 'art. 14, II e § 1º',
            },
        },
        {
            ...LEI_7724,
            desde: '2023-10-10',
            norma: 'Lei/SE nº 7.724/2013, redação das Leis nº 8.729/2020 e nº 9.297/2023',
            causaMortis: herancaDesde2023,
            doacao: {
                metodo: 'SOBRE_O_TOTAL',
                emUnidadeFiscal: true,
                faixas: emFaixas([6_900, 0.02], [46_019, 0.04], [Infinity, 0.08]),
                isencao,
                regraDosMoveis: doacaoDeMoveis,
                ressalvas: [
                    {
                        acimaDe: 12_086,
                        texto:
                            'as faixas de 6% e 8% da doação de imóveis só valem desde 1º/01/2024 (Lei nº 9.297/2023, art. 4º), e a lei não diz o que cobrar até lá acima de 12.086 UFP/SE. ' +
                            'O cálculo mantém as faixas anteriores: 4% até 46.019 UFP/SE e 8% acima.',
                    },
                ],
                artigos: 'art. 14, II e § 1º',
            },
        },
        {
            // As faixas de 6% e 8% da doação de imóveis só valem desde 2024 (Lei nº 9.297/2023, art. 4º).
            ...LEI_7724,
            desde: '2024-01-01',
            norma: 'Lei/SE nº 7.724/2013, redação das Leis nº 8.729/2020 e nº 9.297/2023',
            consultadaEm: '2026-12-30',
            causaMortis: herancaDesde2023,
            doacao: {
                metodo: 'SOBRE_O_TOTAL',
                emUnidadeFiscal: true,
                faixas: emFaixas([6_900, 0.02], [12_086, 0.04], [27_248, 0.06], [Infinity, 0.08]),
                isencao,
                regraDosMoveis: doacaoDeMoveis,
                artigos: 'art. 14, II e § 1º',
            },
        },
    ],
    dividas: { abate: 'controvertido', fonte: 'Lei/SE nº 7.724/2013, art. 10: não manda abater nem proíbe' },
    fonteQuinhao: 'Lei/SE nº 7.724/2013, arts. 8º, IV, e 14, § 1º',
    naoAplicado: [
        'Alíquota de 3% da herança aberta até 10/10/2023 e paga até 28/12/2023 (Lei nº 9.297/2023, art. 1º).',
        'Alíquotas de 3% e 1% para fatos geradores e pagamentos até 26/12/2025 (art. 14, § 4º).',
        'Isenção do único imóvel do espólio, de até 2.600 UFP/SE (art. 8º).',
        'Soma das doações entre as mesmas pessoas nos últimos 12 meses (art. 10, § 7º).',
    ],
};

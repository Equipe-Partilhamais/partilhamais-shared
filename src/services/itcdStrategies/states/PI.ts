import { aliquotaUnica, emFaixas, LeiItcdUf, RegraItcd, RessalvaItcd } from '../tabelas';

// O art. 8º, § 3º, usa a UFR-PI da data da avaliação, que o caso não informa; aqui vale a do óbito.
const LEI_4261 = {
    url: 'https://portaldalegislacao.sefaz.pi.gov.br/Arquivos/ARQUIVOS_CHRONUS/ARQUIVO_PRINCIPAL_LEGISLACAO/2082/Lei_n_4.261_1989.pdf',
    fonte: 'OFICIAL',
    consultadaEm: '2026-12-30',
} as const;

const DIVIDAS_ATE_2025 = {
    abate: 'controvertido',
    fonte: 'Lei/PI nº 4.261/1989, redação até 21/12/2025: o art. 9º, § 5º, proibia abater dívidas, e o art. 15, § 1º, mandava deduzir as do espólio',
} as const;

const DIVIDAS_ATE_2010 = { abate: 'controvertido', fonte: 'Lei/PI nº 4.261/1989, redação até 29/12/2010: não mandava abater nem proibia' } as const;

const DIVIDAS_ATE_2015 = {
    abate: 'controvertido',
    fonte: 'Lei/PI nº 4.261/1989, redação da Lei nº 6.043/2010: o art. 9º, § 5º, proibia abater as dívidas que oneram o bem e nada dizia das demais',
} as const;

const regraAte2010 = aliquotaUnica(0.04, 'art. 7º');

const isencaoDoQuinhaoAte = (limite: number) =>
    ({ limite, emUnidadeFiscal: true, medidaPor: 'QUINHAO', efeito: 'SO_ATE_O_LIMITE', artigo: 'art. 8º, I, "c"' }) as const;

// O § 3º está no artigo das isenções e não diz se alcança as faixas do art. 15. Índice maior só baixa o imposto.
const INDICE_DA_AVALIACAO: RessalvaItcd = {
    texto:
        'a lei mede a isenção pela UFR-PI da data da avaliação (art. 8º, § 3º) e não diz se isso vale também para as faixas. O cálculo usa a da data do óbito. ' +
        'Em avaliação feita anos depois, o índice é maior, e o imposto pode ser menor.',
};

const herancaDaLei6744 = (limiteDaIsencao: number): RegraItcd => ({
    metodo: 'FAIXA_A_FAIXA',
    emUnidadeFiscal: true,
    faixas: emFaixas([20_000, 0.02], [500_000, 0.04], [Infinity, 0.06]),
    faixaPor: 'TOTAL',
    isencao: isencaoDoQuinhaoAte(limiteDaIsencao),
    artigos: 'art. 15, I e §§ 1º e 2º',
    ressalvas: [INDICE_DA_AVALIACAO],
});

const doacaoAte2025 = {
    ...aliquotaUnica(0.04, 'art. 15, II'),
    isencao: { limite: 1_000, emUnidadeFiscal: true, medidaPor: 'QUINHAO', efeito: 'SO_ATE_O_LIMITE', artigo: 'art. 8º, II, "a"' },
} as const;

const faixasDesde2025 = emFaixas([10_000, 0.02], [150_000, 0.04], [Infinity, 0.06]);

export const PI: LeiItcdUf = {
    tabelas: [
        {
            ...LEI_4261,
            desde: '1989-03-01',
            norma: 'Lei/PI nº 4.261/1989, redação original',
            causaMortis: regraAte2010,
            doacao: regraAte2010,
            dividas: DIVIDAS_ATE_2010,
        },
        {
            ...LEI_4261,
            desde: '2010-12-30',
            norma: 'Lei/PI nº 4.261/1989, redação da Lei nº 6.043/2010',
            causaMortis: { ...aliquotaUnica(0.04, 'art. 15'), isencao: isencaoDoQuinhaoAte(1_000) },
            doacao: { ...doacaoAte2025, artigos: 'art. 15' },
            dividas: DIVIDAS_ATE_2015,
        },
        {
            // Publicada em 23/12/2015: a faixa de 2% vale desde logo; a de 6%, só depois da virada do ano e de 90 dias.
            ...LEI_4261,
            desde: '2015-12-23',
            norma: 'Lei/PI nº 4.261/1989, redação da Lei nº 6.744/2015',
            causaMortis: {
                ...herancaDaLei6744(1_000),
                faixas: emFaixas([20_000, 0.02], [Infinity, 0.04]),
                ressalvas: [
                    INDICE_DA_AVALIACAO,
                    {
                        acimaDe: 500_000,
                        texto:
                            'a Lei nº 6.744/2015 criou a alíquota de 6% acima de 500.000 UFR-PI e entrou em vigor na publicação, em 23/12/2015. O cálculo só a aplica ' +
                            'desde 22/03/2016, pela regra dos 90 dias (Constituição, art. 150, III, "b" e "c"); com ela, o imposto seria maior.',
                    },
                    {
                        comVariosBeneficiarios: true,
                        acimaDe: 500_000,
                        texto:
                            'a herança inteira passa de 500.000 UFR-PI, e a faixa é medida por ela. A alíquota de 6% da Lei nº 6.744/2015 só foi aplicada desde 22/03/2016, ' +
                            'pela regra dos 90 dias.',
                    },
                ],
            },
            doacao: doacaoAte2025,
            dividas: DIVIDAS_ATE_2025,
        },
        {
            ...LEI_4261,
            desde: '2016-03-22',
            norma: 'Lei/PI nº 4.261/1989, redação da Lei nº 6.744/2015',
            causaMortis: herancaDaLei6744(1_000),
            doacao: doacaoAte2025,
            dividas: DIVIDAS_ATE_2025,
        },
        {
            ...LEI_4261,
            desde: '2023-11-17',
            norma: 'Lei/PI nº 4.261/1989, redação da Lei nº 6.744/2015 e da Lei Complementar nº 289/2023',
            causaMortis: herancaDaLei6744(5_000),
            doacao: doacaoAte2025,
            dividas: DIVIDAS_ATE_2025,
        },
        {
            ...LEI_4261,
            desde: '2025-04-01',
            norma: 'Lei/PI nº 4.261/1989, redação da Lei nº 8.558/2024',
            causaMortis: {
                metodo: 'FAIXA_A_FAIXA',
                emUnidadeFiscal: true,
                faixas: faixasDesde2025,
                faixaPor: 'TOTAL',
                isencao: { limite: 15_000, medidaPor: 'TOTAL', efeito: 'SO_ATE_O_LIMITE', artigo: 'art. 8º, I, "c"' },
                artigos: 'art. 15, I e §§ 1º e 2º',
                ressalvas: [INDICE_DA_AVALIACAO],
            },
            doacao: doacaoAte2025,
            dividas: DIVIDAS_ATE_2025,
        },
        {
            ...LEI_4261,
            desde: '2025-12-22',
            norma: 'Lei/PI nº 4.261/1989, redação da Lei nº 8.558/2024 e da Lei Complementar nº 327/2025',
            causaMortis: {
                metodo: 'FAIXA_A_FAIXA',
                emUnidadeFiscal: true,
                faixas: faixasDesde2025,
                isencao: { limite: 15_000, medidaPor: 'TOTAL', efeito: 'SO_ATE_O_LIMITE', artigo: 'art. 8º, I, "c"' },
                artigos: 'art. 15, I e §§ 1º e 2º',
                ressalvas: [INDICE_DA_AVALIACAO],
            },
            doacao: {
                metodo: 'FAIXA_A_FAIXA',
                emUnidadeFiscal: true,
                faixas: emFaixas([10_000, 0.02], [Infinity, 0.04]),
                isencao: { limite: 3_000, medidaPor: 'QUINHAO', efeito: 'SO_ATE_O_LIMITE', artigo: 'art. 8º, II, "a"' },
                artigos: 'art. 15, II e §§ 1º e 2º',
            },
        },
    ],
    dividas: { abate: true, fonte: 'Lei/PI nº 4.261/1989, art. 9º, § 5º, redação da Lei Complementar nº 327/2025' },
    fonteQuinhao: 'Lei/PI nº 4.261/1989, art. 15, § 2º',
    naoAplicado: [
        'UFR-PI da data da avaliação do bem, em vez da data do óbito (art. 8º, § 3º).',
        'Dispensa do imposto de até 50 UFR-PI por contribuinte (art. 40).',
        'Isenções do único imóvel e das verbas trabalhistas (art. 8º, I).',
        'De 30/12/2010 a 22/12/2015, soma das doações entre as mesmas pessoas em 12 meses (art. 12).',
        'Até 29/12/2010, não incidência para herdeiro ou donatário pobre, até 60 UFEPI (art. 5º).',
    ],
};

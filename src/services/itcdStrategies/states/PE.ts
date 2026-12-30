import { emFaixas, LeiItcdUf, RegraItcd, RessalvaItcd } from '../tabelas';

const LEI_13974 = {
    url: 'https://www.sefaz.pe.gov.br/Legislacao/Tributaria/Documents/Legislacao/Leis_Tributarias/2009/Lei13974_2009.htm',
    fonte: 'OFICIAL',
    consultadaEm: '2026-12-30',
} as const;

/** 2025: faixas corrigidas pelo IPCA, em reais, publicadas pela SEFAZ-PE. */
const regraDe2025: RegraItcd = {
    metodo: 'SOBRE_O_TOTAL',
    faixas: emFaixas([317_412.45, 0.02], [476_118.68, 0.04], [634_824.91, 0.06], [Infinity, 0.08]),
    // R$ 50.000,00 de 2016 corrigidos pelos mesmos índices; o valor de 2025 não foi achado em ato oficial.
    isencao: { limite: 79_353.11, medidaPor: 'QUINHAO', efeito: 'SO_ATE_O_LIMITE', artigo: 'art. 3º, I, "b"' },
    ressalvaDoMetodo:
        'até 2025 a tabela só indicava uma alíquota por valor de quinhão, sem dizer se ela incide sobre o valor inteiro ou faixa a faixa. ' +
        'O cálculo aplica sobre o valor inteiro; faixa a faixa, o imposto seria menor.',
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
            ...LEI_13974,
            desde: '2025-01-01',
            norma: 'Lei/PE nº 13.974/2009, redação da Lei nº 15.601/2015',
            url: 'https://www.sefaz.pe.gov.br/Servicos/ICD/Paginas/Perguntas-e-Respostas.aspx',
            causaMortis: regraDe2025,
            doacao: regraDe2025,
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

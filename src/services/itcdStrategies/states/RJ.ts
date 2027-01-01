import { aliquotaUnica, emFaixas, FaixaItcd, LeiItcdUf, RegraItcd } from '../tabelas';

const LEI_1427 = {
    url: 'http://www3.alerj.rj.gov.br/lotus_notes/default.asp?id=53&url=L2NvbnRsZWkubnNmL2M4YWEwOTAwMDI1ZmVlZjYwMzI1NjRlYzAwNjBkZmZmLzU0MTA5OGUwNDZhYTA3YjcwMzI1NjU1NDAwNjZkZjIyP09wZW5Eb2N1bWVudA==',
    fonte: 'OFICIAL',
    consultadaEm: '2026-12-31',
    dividas: { abate: false, fonte: 'Lei/RJ nº 1.427/1989, art. 11, parágrafo único' },
} as const;

const LEI_7174 = {
    url: 'http://www3.alerj.rj.gov.br/lotus_notes/default.asp?id=53&url=L2NvbnRsZWkubnNmL2M4YWEwOTAwMDI1ZmVlZjYwMzI1NjRlYzAwNjBkZmZmLzM4YzZkNDA1ZGQ1Yzg5ZmQ4MzI1N2YxZjAwNmRlYjY1P09wZW5Eb2N1bWVudA==',
    fonte: 'OFICIAL',
} as const;

// A lei fala em 100 UFERJ; a Lei nº 2.657/1996, art. 81, § 1º, fixou 1 UFERJ = 44,2655 UFIR.
const CEM_UFERJ_EM_UFIR = 4_426.55;

const herancaAte2009 = (artigoDaAliquota: string): RegraItcd => ({
    ...aliquotaUnica(0.04, artigoDaAliquota),
    isencao: { limite: CEM_UFERJ_EM_UFIR, emUnidadeFiscal: true, medidaPor: 'TOTAL', efeito: 'SO_ATE_O_LIMITE', artigo: 'art. 3º, VIII' },
});

const pelaTotalidade = (faixas: FaixaItcd[], artigos: string): RegraItcd => ({
    metodo: 'SOBRE_O_TOTAL',
    emUnidadeFiscal: true,
    faixas,
    artigos,
});

const herancaPelaTotalidade = (regra: RegraItcd): RegraItcd => ({
    ...regra,
    isencao: { limite: 13_000, medidaPor: 'TOTAL', efeito: 'SO_ATE_O_LIMITE', artigo: 'art. 8º, VII' },
    ressalvas: [
        {
            comVariosBeneficiarios: true,
            acimaDe: regra.faixas[0].ate,
            texto:
                'o art. 26 escolhe a alíquota pela "totalidade dos bens e direitos transmitidos", e o art. 2º, parágrafo único, trata cada herdeiro como um fato gerador. ' +
                'O cálculo usa o quinhão; pela herança inteira, o imposto seria maior.',
        },
    ],
});

const comAvisoDaDoacaoEmDinheiro = (regra: RegraItcd, limite: number, periodo: string, artigo: string): RegraItcd => ({
    ...regra,
    ressalvas: [
        {
            ate: limite,
            texto: `a doação em dinheiro de até ${limite.toLocaleString('pt-BR')} UFIR-RJ ${periodo} é isenta (${artigo}). O cálculo não aplica a isenção.`,
        },
    ],
});

const regraDe2016 = pelaTotalidade(emFaixas([400_000, 0.045], [Infinity, 0.05]), 'art. 26');
const regrasDe2016 = {
    norma: 'Lei/RJ nº 7.174/2015, redação original',
    consultadaEm: '2026-12-31',
    causaMortis: herancaPelaTotalidade(regraDe2016),
    doacao: comAvisoDaDoacaoEmDinheiro(regraDe2016, 11_250, 'por ano e por donatário', 'art. 8º, VIII'),
} as const;

const regraDoInicioDe2018 = pelaTotalidade(
    emFaixas([70_000, 0.04], [400_000, 0.045], [Infinity, 0.05]),
    'art. 26, e Resolução SEFAZ nº 182/2017, art. 24, III'
);

const regraAtual = pelaTotalidade(
    emFaixas([70_000, 0.04], [100_000, 0.045], [200_000, 0.05], [300_000, 0.06], [400_000, 0.07], [Infinity, 0.08]),
    'art. 26'
);

export const RJ: LeiItcdUf = {
    tabelas: [
        {
            ...LEI_1427,
            desde: '1993-01-01',
            norma: 'Lei/RJ nº 1.427/1989, redação da Lei nº 2.052/1992',
            causaMortis: herancaAte2009('art. 17, I e II'),
            doacao: aliquotaUnica(0.04, 'art. 17, I e II'),
        },
        {
            ...LEI_1427,
            desde: '2001-01-01',
            norma: 'Lei/RJ nº 1.427/1989, redação da Lei nº 3.515/2000',
            causaMortis: herancaAte2009('art. 17'),
            doacao: aliquotaUnica(0.04, 'art. 17'),
        },
        {
            // A Lei nº 5.440/2009, publicada em 06/05/2009, entrou em vigor 30 dias depois (art. 2º).
            ...LEI_1427,
            desde: '2009-06-05',
            norma: 'Lei/RJ nº 1.427/1989, redação da Lei nº 5.440/2009',
            causaMortis: {
                ...aliquotaUnica(0.04, 'art. 17'),
                isencao: { limite: 5_000, limiteExclusivo: true, emUnidadeFiscal: true, medidaPor: 'TOTAL', efeito: 'SO_ATE_O_LIMITE', artigo: 'art. 3º, VIII' },
            },
            doacao: comAvisoDaDoacaoEmDinheiro({ ...aliquotaUnica(0.04, 'art. 17'), emUnidadeFiscal: true }, 1_200, 'por ano', 'art. 3º, IX'),
        },
        {
            ...LEI_7174,
            ...regrasDe2016,
            desde: '2016-03-28',
            // As alíquotas mudaram em 28/03/2016, mas a proibição de abater dívidas só foi revogada em 01/07/2016.
            dividas: {
                abate: false,
                fonte: 'Lei/RJ nº 1.427/1989, art. 11, parágrafo único, em vigor até 30/06/2016 (Lei nº 7.174/2015, arts. 46, parágrafo único, II, e 47)',
            },
        },
        {
            ...LEI_7174,
            ...regrasDe2016,
            desde: '2016-07-01',
        },
        {
            // A Resolução SEFAZ nº 182/2017 aplicou a redução em 01/01/2018 e as altas só depois dos 90 dias da publicação.
            ...LEI_7174,
            desde: '2018-01-01',
            norma: 'Lei/RJ nº 7.174/2015, redação da Lei nº 7.786/2017',
            consultadaEm: '2026-12-31',
            causaMortis: herancaPelaTotalidade(regraDoInicioDe2018),
            doacao: comAvisoDaDoacaoEmDinheiro(regraDoInicioDe2018, 11_250, 'por ano e por donatário', 'art. 8º, VIII'),
        },
        {
            // Início fixado pela Resolução SEFAZ-RJ nº 182/2017, art. 24, IV.
            ...LEI_7174,
            desde: '2018-02-16',
            norma: 'Lei/RJ nº 7.174/2015, redação da Lei nº 7.786/2017',
            consultadaEm: '2026-12-30',
            causaMortis: herancaPelaTotalidade(regraAtual),
            doacao: comAvisoDaDoacaoEmDinheiro(regraAtual, 11_250, 'por ano e por donatário', 'art. 8º, VIII'),
        },
    ],
    dividas: { abate: true, fonte: 'Lei/RJ nº 7.174/2015, art. 14, § 2º' },
    fonteQuinhao: 'Lei/RJ nº 7.174/2015, art. 2º, parágrafo único',
    naoAplicado: [
        'Isenção dos imóveis residenciais herdados por pessoa física, somados até 60.000 UFIR-RJ (art. 8º, XI); de 28/03/2016 a 31/12/2017, até 100.000 UFIR-RJ.',
        'Dispensa da guia de até 20 UFIR-RJ (art. 8º, § 2º).',
        'De 05/06/2009 a 30/06/2016: redução opcional de 14.098 UFIR-RJ na base dos imóveis, para quem renunciasse a impugná-la, e dispensa da guia de até 50 UFIR-RJ (Lei nº 1.427/1989, arts. 10, § 2º, e 29-C).',
        'De 05/06/2009 a 27/03/2016: isenção do imóvel de residência de até 25.800 UFIR-RJ, para herdeiros que nele morem e não tenham outro (Lei nº 1.427/1989, art. 3º, XII).',
        'Até 27/03/2016: UFIR-RJ da data da avaliação na isenção da herança, em vez da data do óbito (Lei nº 1.427/1989, art. 3º, VIII).',
    ],
};

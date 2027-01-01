import { naoCalculada, SELIC_MAIS_UM_NO_PAGAMENTO, semPrevisao } from './regras';
import type { LeiDeMultaEJuros, MultaDeMora } from './tipos';

const SEFA_PARANA = 'https://www.sefanet.pr.gov.br/dados/SEFADOCUMENTOS';
const LEI_18573 = { norma: 'Lei/PR nº 18.573/2015', url: `${SEFA_PARANA}/107201518573.pdf`, fonte: 'OFICIAL' } as const;
const LEI_8927 = { norma: 'Lei/PR nº 8.927/1988', url: `${SEFA_PARANA}/13198808927.pdf`, fonte: 'OFICIAL' } as const;
const LEI_11580 = { norma: 'Lei/PR nº 11.580/1996', url: `${SEFA_PARANA}/7199611580.pdf`, fonte: 'OFICIAL' } as const;

const MORA_ATE_A_DIVIDA_ATIVA: MultaDeMora = {
    tipo: 'MULTA_DE_MORA',
    faixas: [{ ateDias: 30, percentualPorDia: 0.33 }, { percentual: 10 }],
    teto: 10,
};

export const PR: LeiDeMultaEJuros = {
    consultadaEm: '2026-12-31',
    aberturaDoInventario: [
        {
            ...LEI_8927,
            desde: '2000-01-01',
            artigo: 'sem artigo sobre o tema',
            regra: semPrevisao('O Paraná não tem multa por atraso na abertura do inventário: nenhuma foi localizada nas leis do imposto.'),
        },
        {
            ...LEI_18573,
            desde: '2016-01-01',
            artigo: 'sem artigo sobre o tema',
            regra: semPrevisao('O Paraná não tem multa por atraso na abertura do inventário: nenhuma foi localizada nas leis do imposto.'),
        },
    ],
    multaDeMora: [
        { ...LEI_8927, desde: '2000-01-01', artigo: 'art. 18', regra: MORA_ATE_A_DIVIDA_ATIVA },
        {
            ...LEI_18573,
            desde: '2016-01-01',
            artigo: 'art. 31 e § 1º',
            regra: MORA_ATE_A_DIVIDA_ATIVA,
            controversia: {
                texto: 'No Paraná, a denúncia espontânea com o imposto e os juros pagos afasta a multa de mora, mas não vale para quem paga mais de 30 dias depois da declaração (Lei nº 18.573/2015, art. 34, § 5º, II). O cálculo cobra a multa; a outra leitura, para quem está dentro desses 30 dias, não cobra.',
                outraRegra: semPrevisao('Denúncia espontânea (art. 34).'),
                pergunta: 'No Paraná, quem paga o ITCMD fora do prazo, mas em até 30 dias da declaração, fica livre da multa de mora (Lei nº 18.573/2015, art. 34)?',
            },
        },
    ],
    jurosDeMora: [
        {
            ...LEI_11580,
            desde: '2000-01-01',
            artigo: 'art. 38, redação original',
            regra: naoCalculada('DEPENDE_DE_INDICE', 'até 21/01/2007 o Paraná cobrava juros sobre o imposto corrigido, correção que o sistema não calcula'),
        },
        {
            ...LEI_11580,
            norma: 'Lei/PR nº 18.573/2015, art. 27, e Lei nº 11.580/1996, redação da Lei nº 15.610/2007',
            desde: '2007-01-22',
            artigo: 'art. 38 e § 1º',
            regra: SELIC_MAIS_UM_NO_PAGAMENTO,
            controversia: {
                texto: 'No Paraná, a lei soma a SELIC "ao mês ou fração" e deixou de dizer o mês inicial. O cálculo começa no mês seguinte ao do vencimento; a outra leitura inclui o próprio mês do vencimento, como dizia a redação até 2007.',
                outraRegra: { ...SELIC_MAIS_UM_NO_PAGAMENTO, noMesDoVencimento: 'SELIC', pagoNoMesDoVencimento: 1 },
                pergunta: 'No Paraná, a SELIC do ITCMD atrasado (Lei nº 11.580/1996, art. 38) começa no mês do vencimento ou no seguinte?',
            },
        },
    ],
    prazoDePagamento: [
        {
            ...LEI_18573,
            desde: '2016-01-01',
            artigo: 'art. 24',
            texto: '30 dias do trânsito em julgado da sentença que homologa o cálculo ou a partilha amigável; no inventário por escritura, antes da lavratura.',
        },
    ],
    outrasPenalidades: [
        'Depois da inscrição em dívida ativa: multa de 20% do imposto, em vez de 10% (Lei nº 18.573/2015, art. 31).',
        'Declaração fora do prazo: 10 UPF/PR (art. 33, § 1º, IV, "c").',
        'Cobrança em procedimento de ofício: 20% do imposto; bens sonegados, 100% (art. 33, § 1º, I e II).',
    ],
};

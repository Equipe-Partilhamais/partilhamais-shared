import { aposDiasDeAtraso, aposDiasDoObito, moraPorDia, multaPercentual, naoCalculada, SELIC_MAIS_UM_NO_PAGAMENTO, semPrevisao } from './regras';
import type { Controversia, LeiDeMultaEJuros, RegraDeAtraso } from './tipos';

const LEI_10705 = { norma: 'Lei/SP nº 10.705/2000', url: 'https://legislacao.fazenda.sp.gov.br/Paginas/Lei10705.aspx', fonte: 'OFICIAL' } as const;
const LEI_9591 = { norma: 'Lei/SP nº 9.591/1966', url: 'https://www.al.sp.gov.br/repositorio/legislacao/lei/1966/lei-9591-30.12.1966.html', fonte: 'OFICIAL' } as const;

const DEZ_E_VINTE_POR_CENTO = multaPercentual({ dias: 60 }, { percentual: 10 }, aposDiasDeAtraso(20, 180));

const OS_180_DIAS: Controversia<RegraDeAtraso> = {
    texto: 'Em São Paulo, a multa do inventário sobe para 20% "se o atraso exceder a 180 dias". O cálculo conta os 180 dias do fim do prazo de 60, porque antes dele não há atraso; a outra leitura conta do óbito.',
    outraRegra: multaPercentual({ dias: 60 }, { percentual: 10 }, aposDiasDoObito(20, 180)),
    pergunta: 'Em São Paulo, os 180 dias da multa de 20% (Lei nº 10.705/2000, art. 21, I) contam do óbito ou do fim do prazo de 60 dias?',
};

export const SP: LeiDeMultaEJuros = {
    consultadaEm: '2026-12-31',
    aberturaDoInventario: [
        { ...LEI_9591, desde: '2000-01-01', artigo: 'art. 27', regra: DEZ_E_VINTE_POR_CENTO, controversia: OS_180_DIAS },
        {
            ...LEI_10705,
            desde: '2001-01-01',
            artigo: 'art. 21, I',
            regra: DEZ_E_VINTE_POR_CENTO,
            controversia: OS_180_DIAS,
            ressalvas: [
                {
                    via: 'EXTRAJUDICIAL',
                    texto: 'Em São Paulo, a lei fala em inventário "requerido" e não diz qual ato interrompe os 60 dias quando ele é feito por escritura. Confirme a data informada como abertura.',
                },
            ],
        },
    ],
    multaDeMora: [
        {
            ...LEI_9591,
            desde: '2000-01-01',
            artigo: 'art. 28',
            regra: naoCalculada('NAO_VERIFICADA', 'a multa de mora paulista de 2000 (10%) só valia depois de 30 dias do vencimento e não foi conferida com a base da época'),
        },
        { ...LEI_10705, desde: '2001-01-01', artigo: 'art. 19, redação original', regra: semPrevisao('Em 2001 a lei paulista não previa multa de mora, só juros.') },
        { ...LEI_10705, norma: 'Lei/SP nº 10.705/2000, redação da Lei nº 10.992/2001', desde: '2002-01-01', artigo: 'art. 19', regra: moraPorDia(0.33, 20) },
    ],
    jurosDeMora: [
        {
            ...LEI_9591,
            desde: '2000-01-01',
            artigo: 'sem artigo sobre o tema',
            regra: naoCalculada('NAO_LOCALIZADA', 'a regra de juros do imposto paulista anterior a 2001 não foi localizada'),
        },
        {
            ...LEI_10705,
            desde: '2001-01-01',
            artigo: 'art. 20, §§ 1º a 3º; Decreto nº 46.655/2002, art. 32, I',
            regra: {
                ...SELIC_MAIS_UM_NO_PAGAMENTO,
                noMesDoVencimento: 1,
                soSeRestarDiaNoMesDoVencimento: true,
                pagoNoMesDoVencimento: 1,
                minimoPorMes: 1,
            },
            controversia: {
                texto: 'Em São Paulo, os juros correm "a partir do dia seguinte ao do vencimento" e são de 1% por fração de mês, "ainda que igual a um dia". O cálculo cobra 1% pelo resto do mês do vencimento e 1% no do pagamento; a outra leitura cobra 1% só no do pagamento.',
                outraRegra: { ...SELIC_MAIS_UM_NO_PAGAMENTO, pagoNoMesDoVencimento: 1, minimoPorMes: 1 },
                pergunta: 'Em São Paulo, o resto do mês em que o ITCMD venceu conta como fração, com 1% de juros (Lei nº 10.705/2000, art. 20, §§ 1º e 2º)?',
            },
        },
    ],
    prazoDePagamento: [
        {
            ...LEI_10705,
            desde: '2001-01-01',
            artigo: 'art. 17 e § 1º; Decreto nº 46.655/2002, art. 31',
            texto: '30 dias da decisão que homologa o cálculo ou do despacho que manda pagar; na escritura, antes da lavratura. Nunca depois de 180 dias da abertura da sucessão, salvo prorrogação pelo juiz.',
            contadoDoObito: { prazo: { dias: 180 }, vencimentoNasVias: ['EXTRAJUDICIAL'] },
        },
    ],
    outrasPenalidades: [],
};

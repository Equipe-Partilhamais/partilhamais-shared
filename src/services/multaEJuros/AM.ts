import { aposDiasDoObito, moraPorDia, multaPercentual, naoCalculada, SELIC_MAIS_UM_NO_PAGAMENTO, semPrevisao } from './regras';
import type { LeiDeMultaEJuros } from './tipos';

const CODIGO_TRIBUTARIO = {
    norma: 'Lei Complementar/AM nº 19/1997',
    url: 'https://sistemas.sefaz.am.gov.br/get/Normas.do?metodo=viewDoc&uuidDoc=ac5497ab-4fbd-4bc8-a51b-32405f61dc30',
    fonte: 'OFICIAL',
} as const;
const REDACAO_LC_103 = { ...CODIGO_TRIBUTARIO, norma: 'Lei Complementar/AM nº 19/1997, redação da LC nº 103/2012' } as const;

export const AM: LeiDeMultaEJuros = {
    consultadaEm: '2026-12-31',
    aberturaDoInventario: [
        {
            ...CODIGO_TRIBUTARIO,
            desde: '2000-01-01',
            artigo: 'arts. 136-A e 136-B, incluídos só em 2012',
            regra: semPrevisao('A multa por atraso na abertura do inventário só foi criada em 01/03/2012.'),
        },
        {
            ...REDACAO_LC_103,
            desde: '2012-03-01',
            artigo: 'art. 136-B, I',
            regra: multaPercentual({ dias: 60 }, { percentual: 10 }, aposDiasDoObito(20, 120)),
        },
    ],
    multaDeMora: [
        {
            ...CODIGO_TRIBUTARIO,
            desde: '2000-01-01',
            artigo: 'art. 139',
            regra: naoCalculada('NAO_LOCALIZADA', 'a multa de mora do Amazonas para vencimentos anteriores a 01/03/2012 só foi localizada para processos judiciais (30%, art. 139)'),
        },
        {
            ...REDACAO_LC_103,
            desde: '2012-03-01',
            artigo: 'art. 136-A e § 2º',
            regra: moraPorDia(0.33, 20),
            ressalvas: [
                {
                    desde: '2020-03-01',
                    ate: '2021-12-31',
                    texto: 'A Lei/AM nº 5.145/2020 suspendeu multas durante o plano de contingência da COVID-19. O período exato não foi conferido, e a suspensão não está no cálculo.',
                },
            ],
        },
    ],
    jurosDeMora: [
        { ...CODIGO_TRIBUTARIO, norma: 'Lei Complementar/AM nº 19/1997, redação da LC nº 23/2000', desde: '2000-01-31', artigo: 'art. 300', regra: SELIC_MAIS_UM_NO_PAGAMENTO },
    ],
    prazoDePagamento: [
        {
            ...CODIGO_TRIBUTARIO,
            norma: 'Lei Complementar/AM nº 19/1997, redação da LC nº 66/2008',
            desde: '2009-01-01',
            artigo: 'arts. 125, VI, e 127',
            texto: '180 dias da abertura da sucessão; no processo judicial, 10 dias da homologação do cálculo.',
            contadoDoObito: { prazo: { dias: 180 }, vencimentoNasVias: ['EXTRAJUDICIAL'] },
        },
        {
            ...CODIGO_TRIBUTARIO,
            norma: 'Lei Complementar/AM nº 19/1997, redação da LC nº 269/2024',
            desde: '2024-12-23',
            artigo: 'arts. 125-B, parágrafo único, e 127',
            texto: '30 dias do processamento da declaração; no processo judicial, 30 dias do trânsito em julgado da sentença que homologa a partilha.',
        },
    ],
    outrasPenalidades: [
        'Bens sonegados: uma vez o imposto da parte sonegada (art. 137).',
        'Fraude, dolo ou simulação apurados em procedimento fiscal: 100% do imposto (art. 136-B, II).',
    ],
};

import { moraPorDia, multaPercentual, naoCalculada, SELIC_MAIS_UM_NO_PAGAMENTO } from './regras';
import type { DegrauDeMulta, LeiDeMultaEJuros } from './tipos';

const naAssembleia = (codigo: string): string => `http://www3.alerj.rj.gov.br/lotus_notes/default.asp?id=53&url=${codigo}`;
const LEI_7174 = {
    norma: 'Lei/RJ nº 7.174/2015',
    url: naAssembleia('L2NvbnRsZWkubnNmL2M4YWEwOTAwMDI1ZmVlZjYwMzI1NjRlYzAwNjBkZmZmLzM4YzZkNDA1ZGQ1Yzg5ZmQ4MzI1N2YxZjAwNmRlYjY1P09wZW5Eb2N1bWVudA=='),
    fonte: 'OFICIAL',
} as const;
const LEI_1427 = {
    norma: 'Lei/RJ nº 1.427/1989',
    url: naAssembleia('L2NvbnRsZWkubnNmL2M4YWEwOTAwMDI1ZmVlZjYwMzI1NjRlYzAwNjBkZmZmLzU0MTA5OGUwNDZhYTA3YjcwMzI1NjU1NDAwNjZkZjIyP09wZW5Eb2N1bWVudA=='),
    fonte: 'OFICIAL',
} as const;
const DECRETO_LEI_5 = {
    norma: 'Decreto-Lei/RJ nº 5/1975, redação das Leis nº 6.127/2011 e 6.269/2012',
    url: 'https://legislacao.fazenda.rj.gov.br/98925/',
    fonte: 'OFICIAL',
} as const;

const aposMesesDeAtraso = (percentual: number, meses: number): DegrauDeMulta => ({
    percentual,
    quando: { contadoDe: 'FIM_DO_PRAZO', passarDe: { meses } },
});

const MINIMO_DAS_MULTAS = 450;

export const RJ: LeiDeMultaEJuros = {
    consultadaEm: '2026-12-31',
    aberturaDoInventario: [
        { ...LEI_1427, desde: '2000-01-01', artigo: 'art. 20, IV', regra: multaPercentual({ dias: 30 }, { percentual: 10 }) },
        {
            ...LEI_1427,
            norma: 'Lei/RJ nº 1.427/1989, redação das Leis nº 3.633/2001 e 5.440/2009',
            desde: '2001-09-17',
            artigo: 'art. 20, IV',
            regra: multaPercentual({ dias: 60 }, { percentual: 10 }),
            ressalvas: [
                {
                    desde: '2009-06-05',
                    ate: '2016-06-30',
                    via: 'EXTRAJUDICIAL',
                    texto: 'De 05/06/2009 a 30/06/2016, no inventário por escritura, o que precisava ocorrer em 60 dias era o início do lançamento do imposto. Informe essa data como a de abertura.',
                },
            ],
        },
        {
            ...LEI_7174,
            desde: '2016-07-01',
            artigo: 'art. 37, V e § 1º, I',
            regra: {
                ...multaPercentual({ meses: 2 }, { percentual: 10 }),
                vias: ['JUDICIAL'],
                minimoEmUnidadesFiscais: MINIMO_DAS_MULTAS,
            },
        },
    ],
    declaracao: [
        {
            ...LEI_1427,
            desde: '2000-01-01',
            artigo: 'art. 20, I',
            regra: naoCalculada('NAO_VERIFICADA', 'até 30/06/2016 a lei fluminense multava em 50% do imposto quem não prestava as informações no prazo, e não foi conferido se isso alcançava quem declarava por conta própria'),
        },
        {
            ...LEI_7174,
            desde: '2016-07-01',
            artigo: 'arts. 27, § 4º, e 37, I e § 1º, I',
            regra: {
                ...multaPercentual(
                    { dias: 90 },
                    { percentual: 10 },
                    aposMesesDeAtraso(20, 12),
                    aposMesesDeAtraso(30, 24),
                    aposMesesDeAtraso(40, 36)
                ),
                prazoContadoDoProcesso: ['JUDICIAL'],
                minimoEmUnidadesFiscais: MINIMO_DAS_MULTAS,
            },
        },
    ],
    multaDeMora: [
        {
            ...DECRETO_LEI_5,
            norma: 'Decreto-Lei/RJ nº 5/1975, redação da Lei nº 3.521/2000',
            url: 'https://legislacao.fazenda.rj.gov.br/104848/',
            desde: '2001-01-01',
            artigo: 'art. 173',
            regra: naoCalculada('DEPENDE_DE_INDICE', 'para óbitos até 01/01/2013 o Rio de Janeiro cobrava acréscimos de 5% a 30% sobre o imposto atualizado, que o sistema não calcula'),
        },
        {
            // Perguntas frequentes da SEFAZ-RJ: "É aplicada somente a óbitos e doações a partir de 02/01/2013".
            ...DECRETO_LEI_5,
            desde: '2013-01-02',
            soParaObitosDesdeEssaData: true,
            artigo: 'art. 173, II',
            regra: moraPorDia(0.33, 20),
        },
    ],
    jurosDeMora: [
        {
            ...DECRETO_LEI_5,
            norma: 'Decreto-Lei/RJ nº 5/1975, redação da Lei nº 3.521/2000',
            url: 'https://legislacao.fazenda.rj.gov.br/104848/',
            desde: '2001-01-01',
            artigo: 'art. 173',
            regra: naoCalculada('DEPENDE_DE_INDICE', 'até 01/01/2013 o Rio de Janeiro cobrava acréscimos de 5% a 30% sobre o imposto atualizado, que o sistema não calcula'),
        },
        { ...DECRETO_LEI_5, desde: '2013-01-02', artigo: 'art. 173, I', regra: SELIC_MAIS_UM_NO_PAGAMENTO },
    ],
    prazoDePagamento: [
        {
            ...LEI_1427,
            norma: 'Lei/RJ nº 1.427/1989, redação da Lei nº 5.440/2009',
            desde: '2009-06-05',
            artigo: 'art. 18, I e § 1º',
            texto: '90 dias da intimação da decisão que homologa o cálculo ou da ciência da homologação da partilha.',
        },
        { ...LEI_7174, desde: '2016-07-01', artigo: 'art. 30, I', texto: '60 dias da ciência do lançamento, que ocorre com a emissão da guia.' },
    ],
    outrasPenalidades: [
        'Óbitos até 30/06/2016: 50% do imposto por falta de informação ou de pagamento no prazo (Lei nº 1.427/1989, art. 20, I).',
        'Em procedimento fiscal, a multa pelo atraso do inventário judicial dobra (20%) e a da declaração vai a 80% do imposto (Lei nº 7.174/2015, art. 37, I e V).',
        'Declaração com omissão ou erro que reduza o imposto: 20% do imposto não pago, ou 100% se houver fraude (art. 37, III).',
    ],
};

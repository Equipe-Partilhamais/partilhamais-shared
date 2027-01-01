import { moraPorDia, multaPercentual, naoCalculada, SELIC_MAIS_UM_NO_PAGAMENTO } from './regras';
import type { Controversia, LeiDeMultaEJuros, RegraDeAtraso } from './tipos';

const SEF_SANTA_CATARINA = 'https://legislacao.sef.sc.gov.br/html';
const LEI_7540 = { norma: 'Lei/SC nº 7.540/1988', url: `${SEF_SANTA_CATARINA}/leis/1988/lei_88_7540.htm`, fonte: 'OFICIAL' } as const;
const LEI_13136 = { norma: 'Lei/SC nº 13.136/2004', url: `${SEF_SANTA_CATARINA}/leis/2004/lei_04_13136_pas.htm`, fonte: 'OFICIAL' } as const;
const LEI_5983 = { norma: 'Lei/SC nº 5.983/1981', url: `${SEF_SANTA_CATARINA}/leis/1981/lei_81_5983.htm`, fonte: 'OFICIAL' } as const;

// A lei catarinense multa quem não abre o inventário "dentro de prazo legal", sem dizer qual é. O prazo
// usado é o da lei processual: 30 dias, 60 desde a Lei nº 11.441/2007 e dois meses desde o CPC de 2015.
const PRAZO_LEGAL_SEM_DEFINICAO: Controversia<RegraDeAtraso> = {
    texto: 'Em Santa Catarina, a lei multa quem não abre o inventário "dentro de prazo legal", mas não diz qual é o prazo. O cálculo usa o da lei processual (dois meses do óbito desde 2016; antes, 60 ou 30 dias).',
    pergunta: 'Em Santa Catarina, o "prazo legal" para abrir o inventário sem multa (Lei nº 13.136/2004, art. 13, I, "a") é o de dois meses do CPC, art. 611?',
};
const comPrazoDaLeiProcessual = (prazo: { dias?: number; meses?: number }) => ({
    regra: multaPercentual(prazo, { percentual: 20 }),
    controversia: PRAZO_LEGAL_SEM_DEFINICAO,
});

export const SC: LeiDeMultaEJuros = {
    consultadaEm: '2026-12-31',
    aberturaDoInventario: [
        { ...LEI_7540, desde: '2000-01-01', artigo: 'art. 11', ...comPrazoDaLeiProcessual({ dias: 30 }) },
        { ...LEI_13136, desde: '2005-03-01', artigo: 'art. 13, I, "a"', ...comPrazoDaLeiProcessual({ dias: 30 }) },
        { ...LEI_13136, desde: '2007-01-05', artigo: 'art. 13, I, "a"', ...comPrazoDaLeiProcessual({ dias: 60 }) },
        { ...LEI_13136, desde: '2016-03-18', artigo: 'art. 13, I, "a"', ...comPrazoDaLeiProcessual({ meses: 2 }) },
    ],
    multaDeMora: [
        {
            ...LEI_7540,
            desde: '2000-01-01',
            artigo: 'art. 14',
            regra: { tipo: 'MULTA_DE_MORA', faixas: [{ percentual: 10 }], teto: 10, sobreValorCorrigidoPor: 'definido na época (não localizado)' },
        },
        {
            ...LEI_13136,
            norma: 'Lei/SC nº 13.136/2004, redação da Lei nº 14.967/2009',
            desde: '2009-12-07',
            artigo: 'art. 14, I',
            regra: { ...moraPorDia(0.3, 20), sobreValorCorrigidoPor: 'definido na época (não localizado)' },
        },
        {
            ...LEI_5983,
            norma: 'Lei/SC nº 13.136/2004, art. 14, redação da Lei nº 18.721/2023, e Lei nº 5.983/1981',
            desde: '2023-10-31',
            artigo: 'art. 69-A',
            regra: moraPorDia(0.3, 20),
        },
    ],
    jurosDeMora: [
        {
            ...LEI_5983,
            desde: '2000-01-01',
            artigo: 'art. 69, redações anteriores',
            regra: naoCalculada('NAO_VERIFICADA', 'não foi conferido desde quando vale a redação atual dos juros de Santa Catarina; o cálculo começa em 31/10/2023, quando a lei do imposto passou a remeter a ela'),
        },
        {
            ...LEI_5983,
            norma: 'Lei/SC nº 13.136/2004, art. 14, redação da Lei nº 18.721/2023, e Lei nº 5.983/1981',
            desde: '2023-10-31',
            artigo: 'art. 69, I e II',
            regra: SELIC_MAIS_UM_NO_PAGAMENTO,
        },
    ],
    prazoDePagamento: [
        {
            norma: 'Decreto/SC nº 2.884/2004 (RITCMD)',
            url: `${SEF_SANTA_CATARINA}/regulamentos/itcmd/ritcmd_04_pas.htm`,
            fonte: 'OFICIAL',
            desde: '2005-03-01',
            artigo: 'art. 14',
            texto: '30 dias do envio da declaração (DIEF-ITCMD).',
        },
    ],
    outrasPenalidades: [
        'Notificação fiscal: 50% do imposto (Lei nº 13.136/2004, art. 14, II, "b").',
        'Bens não submetidos à tributação: 75% do imposto (art. 13, IV).',
    ],
};

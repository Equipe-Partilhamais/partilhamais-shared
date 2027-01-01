import { aposDiasDoObito, multaPercentual, naoCalculada, SELIC_MAIS_UM_NO_PAGAMENTO, semPrevisao } from './regras';
import type { LeiDeMultaEJuros } from './tipos';

const FAZENDA_DE_MINAS = 'https://www.fazenda.mg.gov.br/empresas/legislacao_tributaria';
const LEI_14941 = { norma: 'Lei/MG nº 14.941/2003', url: `${FAZENDA_DE_MINAS}/leis/l14941_2003.html`, fonte: 'OFICIAL' } as const;
const LEI_12426 = { norma: 'Lei/MG nº 12.426/1996', url: `${FAZENDA_DE_MINAS}/leis/l12426_1996.html`, fonte: 'OFICIAL' } as const;
const RESOLUCAO_2880 = {
    norma: 'Lei/MG nº 6.763/1975, art. 226, e Resolução SEF/MG nº 2.880/1997',
    url: `${FAZENDA_DE_MINAS}/resolucoes/1997/rr2880_1997.html`,
    fonte: 'OFICIAL',
} as const;

const SELIC_SOBRE_IMPOSTO_E_MULTA = { ...SELIC_MAIS_UM_NO_PAGAMENTO, incideSobreMultaDeMora: true } as const;

export const MG: LeiDeMultaEJuros = {
    consultadaEm: '2026-12-31',
    aberturaDoInventario: [
        {
            ...LEI_14941,
            desde: '2004-01-01',
            artigo: 'art. 27',
            regra: multaPercentual({ dias: 90 }, { percentual: 10 }, aposDiasDoObito(20, 120)),
        },
        {
            ...LEI_14941,
            norma: 'Lei/MG nº 17.272/2007',
            desde: '2007-12-29',
            artigo: 'art. 5º, que revogou o art. 27 da Lei nº 14.941/2003',
            regra: semPrevisao('Minas Gerais não multa o atraso na abertura do inventário desde 29/12/2007.'),
        },
    ],
    multaDeMora: [
        {
            ...LEI_12426,
            desde: '2000-01-01',
            artigo: 'art. 16',
            regra: naoCalculada('DEPENDE_DE_INDICE', 'para óbitos até 31/12/2003 Minas Gerais cobrava 0,2% ao dia, sem teto, sobre o imposto corrigido, correção que o sistema não calcula'),
        },
        {
            ...LEI_14941,
            desde: '2004-01-01',
            soParaObitosDesdeEssaData: true,
            artigo: 'art. 22, I',
            regra: {
                tipo: 'MULTA_DE_MORA',
                faixas: [{ ateDias: 30, percentualPorDia: 0.15 }, { ateDias: 60, percentual: 9 }, { percentual: 12 }],
                teto: 12,
            },
        },
    ],
    jurosDeMora: [
        { ...RESOLUCAO_2880, desde: '2000-01-01', artigo: 'arts. 1º, §§ 1º e 2º, e 2º', regra: { ...SELIC_SOBRE_IMPOSTO_E_MULTA, minimoPorMes: 1 } },
        {
            ...RESOLUCAO_2880,
            norma: 'Lei/MG nº 6.763/1975, art. 226, e Resolução SEF/MG nº 2.880/1997, redação da Resolução nº 4.404/2012',
            desde: '2012-03-06',
            artigo: 'arts. 1º, § 2º, e 2º',
            regra: SELIC_SOBRE_IMPOSTO_E_MULTA,
        },
    ],
    prazoDePagamento: [
        {
            ...LEI_14941,
            desde: '2004-01-01',
            artigo: 'art. 13, I',
            texto: '180 dias da abertura da sucessão.',
            contadoDoObito: { prazo: { dias: 180 }, vencimentoNasVias: ['JUDICIAL', 'EXTRAJUDICIAL'] },
        },
    ],
    outrasPenalidades: [
        'Cobrança em ação fiscal: 50% do imposto, com reduções (Lei nº 14.941/2003, art. 22, II).',
        'Declaração não entregue, omissa ou falsa: 20% do imposto (art. 25).',
        'Pagamento só do imposto, sem a multa e os juros, e com ação fiscal depois: a multa de mora dobra, até 20% do imposto não recolhido (art. 22, § 1º).',
        'Parcelamento espontâneo: multa de 18% (art. 22, § 2º, I).',
    ],
};

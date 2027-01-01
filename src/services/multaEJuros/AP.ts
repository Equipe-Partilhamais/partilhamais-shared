import { aposDiasDeAtraso, aposDiasDoObito, moraPorDia, multaPercentual, naoCalculada, SELIC_MAIS_UM_NO_PAGAMENTO } from './regras';
import type { LeiDeMultaEJuros } from './tipos';

const LEI_3149 = { norma: 'Lei/AP nº 3.149/2024', url: 'https://elegis.al.ap.leg.br/portal/proposicao/91327/texto-integral', fonte: 'OFICIAL' } as const;
const LEI_400 = { norma: 'Lei/AP nº 400/1997', url: 'https://elegis.al.ap.leg.br/portal/legislacao/2012', fonte: 'OFICIAL' } as const;

export const AP: LeiDeMultaEJuros = {
    consultadaEm: '2026-12-31',
    aberturaDoInventario: [
        {
            ...LEI_400,
            desde: '2000-01-01',
            artigo: 'capítulo do ITCD',
            regra: naoCalculada('NAO_LOCALIZADA', 'não foi localizada regra do Amapá sobre atraso na abertura do inventário antes de 01/01/2025'),
        },
        {
            ...LEI_3149,
            desde: '2025-01-01',
            artigo: 'art. 21, I',
            regra: multaPercentual({ dias: 60 }, { percentual: 10 }, aposDiasDeAtraso(20, 180)),
            controversia: {
                texto: 'No Amapá, a multa do inventário sobe para 20% "se o atraso exceder a 180 dias". O cálculo conta os 180 dias do fim do prazo de 60; a outra leitura conta do óbito.',
                outraRegra: multaPercentual({ dias: 60 }, { percentual: 10 }, aposDiasDoObito(20, 180)),
                pergunta: 'No Amapá, os 180 dias da multa de 20% (Lei nº 3.149/2024, art. 21, I) contam do óbito ou do fim do prazo de 60 dias?',
            },
        },
    ],
    multaDeMora: [
        {
            ...LEI_400,
            desde: '2005-01-01',
            artigo: 'art. 78-A',
            regra: { ...moraPorDia(0.33, 20), sobreValorCorrigidoPor: 'UPF/AP' },
        },
        { ...LEI_3149, desde: '2025-01-01', artigo: 'art. 16', regra: moraPorDia(0.33, 20) },
    ],
    jurosDeMora: [
        {
            ...LEI_400,
            desde: '2005-01-01',
            artigo: 'art. 78-A',
            regra: naoCalculada('DEPENDE_DE_INDICE', 'até 31/12/2024 o Amapá cobrava 1% ao mês sobre o imposto corrigido pela UPF/AP, correção que o sistema não calcula'),
        },
        {
            ...LEI_3149,
            desde: '2025-01-01',
            artigo: 'art. 17, §§ 1º e 2º',
            regra: { ...SELIC_MAIS_UM_NO_PAGAMENTO, pagoNoMesDoVencimento: 1 },
            controversia: {
                texto: 'No Amapá, a lei cobra 1% por fração, "ainda que igual a um dia", no mês do pagamento. Para quem paga atrasado dentro do próprio mês do vencimento, o cálculo cobra esse 1%; a outra leitura não cobra juros.',
                outraRegra: SELIC_MAIS_UM_NO_PAGAMENTO,
                pergunta: 'No Amapá, quem paga o ITCMD atrasado dentro do próprio mês do vencimento deve 1% de juros (Lei nº 3.149/2024, art. 17, § 1º, "b")?',
            },
        },
    ],
    prazoDePagamento: [
        {
            ...LEI_3149,
            desde: '2025-01-01',
            artigo: 'art. 14, III e § 1º',
            texto: '30 dias do trânsito em julgado da sentença que homologa a partilha, sem passar de 180 dias da abertura da sucessão, salvo prorrogação pelo juiz.',
            contadoDoObito: { prazo: { dias: 180 }, vencimentoNasVias: ['EXTRAJUDICIAL'] },
        },
    ],
    outrasPenalidades: [
        'Lançamento de ofício por omissão: uma vez o imposto não recolhido (art. 21, III).',
        'Declaração falsa ou inexata com intuito de fraude: 60% do imposto (art. 21, II).',
        'Obrigação acessória descumprida: 100 UPF/AP (art. 21, V).',
    ],
};

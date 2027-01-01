import { aposDiasDeAtraso, aposDiasDoObito, moraPorDia, multaPercentual, naoCalculada, SELIC_MAIS_UM_NO_PAGAMENTO } from './regras';
import type { LeiDeMultaEJuros } from './tipos';

const DIARIO_OFICIAL = 'https://www.iomat.mt.gov.br/portal/edicoes/download';
const noDiario = (norma: string, edicao: number) => ({ norma, url: `${DIARIO_OFICIAL}/${edicao}`, fonte: 'OFICIAL' }) as const;

const LEI_7850 = noDiario('Lei/MT nº 7.850/2002', 13177);

export const MT: LeiDeMultaEJuros = {
    consultadaEm: '2027-01-01',
    aberturaDoInventario: [
        { ...noDiario('Lei/MT nº 6.893/1997', 11817), desde: '2000-01-01', artigo: 'art. 8º, II', regra: multaPercentual({ dias: 30 }, { percentual: 15 }) },
        {
            ...LEI_7850,
            desde: '2003-01-01',
            artigo: 'art. 25, I',
            regra: multaPercentual({ dias: 30 }, { percentual: 10 }, aposDiasDeAtraso(20, 180)),
            controversia: {
                texto: 'Em Mato Grosso, de 2003 a 2008, a multa do inventário subia para 20% se o atraso passasse de 180 dias. O cálculo conta os 180 dias do fim do prazo; a outra leitura conta do óbito.',
                outraRegra: multaPercentual({ dias: 30 }, { percentual: 10 }, aposDiasDoObito(20, 180)),
                pergunta: 'Em Mato Grosso, antes de 2016, os 180 dias da multa de 20% (Lei nº 7.850/2002, art. 25, I) contavam do óbito ou do fim do prazo?',
            },
        },
        {
            ...noDiario('Lei/MT nº 7.850/2002, redação da Lei nº 9.061/2008', 2154),
            desde: '2008-12-23',
            artigo: 'art. 25, I',
            regra: multaPercentual({ dias: 60 }, { percentual: 10 }, aposDiasDeAtraso(20, 180)),
            controversia: {
                texto: 'Em Mato Grosso, de 2008 a 2016, a multa do inventário subia para 20% se o atraso passasse de 180 dias. O cálculo conta os 180 dias do fim do prazo; a outra leitura conta do óbito.',
                outraRegra: multaPercentual({ dias: 60 }, { percentual: 10 }, aposDiasDoObito(20, 180)),
                pergunta: 'Em Mato Grosso, antes de 2016, os 180 dias da multa de 20% (Lei nº 7.850/2002, art. 25, I) contavam do óbito ou do fim do prazo?',
            },
        },
        {
            ...noDiario('Lei/MT nº 7.850/2002, redação da Lei nº 10.488/2016', 14711),
            desde: '2016-12-29',
            artigo: 'art. 25, I e I-A',
            regra: multaPercentual({ dias: 120 }, { percentual: 5 }, aposDiasDeAtraso(10, 240)),
            controversia: {
                texto: 'Em Mato Grosso, a multa do inventário sobe para 10% "se o atraso exceder a 240 dias". O cálculo conta os 240 dias do fim do prazo de 120; a outra leitura conta do óbito.',
                outraRegra: multaPercentual({ dias: 120 }, { percentual: 5 }, aposDiasDoObito(10, 240)),
                pergunta: 'Em Mato Grosso, os 240 dias da multa de 10% (Lei nº 7.850/2002, art. 25, I e I-A) contam do óbito ou do fim do prazo de 120 dias?',
            },
        },
    ],
    multaDeMora: [
        {
            ...LEI_7850,
            desde: '2003-01-01',
            artigo: 'art. 24',
            regra: {
                tipo: 'MULTA_DE_MORA',
                faixas: [{ ateDias: 15, percentual: 4 }, { ateDias: 30, percentual: 6 }, { percentual: 8 }],
                teto: 8,
                sobreValorCorrigidoPor: 'IGP-DI',
            },
        },
        {
            ...noDiario('Lei/MT nº 7.850/2002, redação da Lei nº 8.631/2006', 1168),
            desde: '2007-05-01',
            artigo: 'art. 24',
            regra: { ...moraPorDia(0.333, 20), sobreValorCorrigidoPor: 'IGP-DI (IPCA desde 2021)' },
        },
        {
            ...noDiario('Lei/MT nº 7.850/2002, redação da Lei nº 8.631/2006, e Decreto nº 762/2024', 17787),
            desde: '2024-03-01',
            artigo: 'art. 24; Decreto, art. 1º, § 2º',
            regra: moraPorDia(0.333, 20),
        },
    ],
    jurosDeMora: [
        {
            ...noDiario('Lei/MT nº 7.850/2002, redação da Lei nº 7.900/2003', 13285),
            desde: '2003-01-01',
            artigo: 'arts. 22 e 23',
            regra: naoCalculada('DEPENDE_DE_INDICE', 'até 29/02/2024 Mato Grosso cobrava 1% ao mês sobre o imposto corrigido pelo IGP-DI (IPCA desde 2021), correção que o sistema não calcula'),
        },
        {
            ...noDiario('Lei/MT nº 12.358/2023 e Decreto nº 762/2024', 17787),
            desde: '2024-03-01',
            artigo: 'Lei, art. 1º, V; Decreto, art. 1º; RICMS, art. 922, §§ 1º e 2º',
            regra: SELIC_MAIS_UM_NO_PAGAMENTO,
        },
    ],
    prazoDePagamento: [
        { ...LEI_7850, desde: '2003-01-01', artigo: 'art. 21, I', texto: '30 dias da decisão que homologa o cálculo ou do despacho que manda pagar.' },
        {
            ...LEI_7850,
            norma: 'Lei/MT nº 7.850/2002 e Decreto/MT nº 2.125/2003',
            url: 'https://app1.sefaz.mt.gov.br/Sistema/legislacao/legislacaotribut.nsf/07fa81bed2760c6b84256710004d3940/bba30ab496b6275904256dfd006d480c?OpenDocument=',
            desde: '2004-01-01',
            artigo: 'Lei, art. 21, I; Decreto, art. 28, I e § 1º',
            texto:
                '30 dias da decisão que homologa o cálculo ou do despacho que manda pagar; sem inventário judicial, a SEFAZ informa 30 dias da emissão da guia. ' +
                'Nunca depois de 180 dias da abertura da sucessão, salvo prorrogação pelo juiz.',
            contadoDoObito: { prazo: { dias: 180 }, vencimentoNasVias: [] },
        },
    ],
    outrasPenalidades: [],
};

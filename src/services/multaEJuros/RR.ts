import { multaPercentual } from './regras';
import type { LeiDeMultaEJuros, RessalvaDoPeriodo } from './tipos';

const CODIGO_TRIBUTARIO = { norma: 'Lei/RR nº 59/1993', url: 'https://sapl.al.rr.leg.br/norma/557', fonte: 'OFICIAL' } as const;

const DENUNCIA_ESPONTANEA: RessalvaDoPeriodo = {
    texto:
        'Em Roraima, a LC nº 387, de 24/12/2026, passou a dispensar também a multa de mora na denúncia espontânea, com o imposto e os juros pagos antes de ação do Fisco (Lei nº 59/1993, art. 168, § 2º). ' +
        'Os arts. 88 e 161 continuam cobrando essa multa de quem paga por conta própria. O cálculo cobra a multa; em pagamento desde essa data, confirme se ela é devida.',
};

export const RR: LeiDeMultaEJuros = {
    consultadaEm: '2027-01-01',
    aberturaDoInventario: [
        { ...CODIGO_TRIBUTARIO, desde: '2000-01-01', artigo: 'art. 87', regra: multaPercentual({ dias: 30 }, { percentual: 10 }) },
        {
            ...CODIGO_TRIBUTARIO,
            norma: 'Lei/RR nº 59/1993, redação da Lei nº 964/2014',
            desde: '2014-02-14',
            artigo: 'art. 87',
            regra: multaPercentual({ dias: 60 }, { percentual: 0.5 }),
        },
    ],
    multaDeMora: [
        {
            ...CODIGO_TRIBUTARIO,
            norma: 'Lei/RR nº 59/1993, redação da Lei nº 244/1999',
            desde: '1999-12-30',
            artigo: 'arts. 88 e 161',
            regra: {
                tipo: 'MULTA_DE_MORA',
                faixas: [{ ateDias: 30, percentual: 3 }, { ateDias: 60, percentual: 6 }, { percentual: 9 }],
                teto: 9,
            },
            controversia: {
                texto: 'Em Roraima, o art. 84 cobra 50% do imposto não recolhido no prazo, e os arts. 88 e 161 cobram só 3%, 6% ou 9% de quem paga por conta própria. O cálculo aplica a regra do pagamento espontâneo; a outra leitura aplica os 50%.',
                outraRegra: { tipo: 'MULTA_DE_MORA', faixas: [{ percentual: 50 }], teto: 50 },
                pergunta: 'Em Roraima, quem paga o ITCD atrasado por conta própria deve 3%, 6% ou 9% (Lei nº 59/1993, arts. 88 e 161) ou 50% (art. 84)?',
            },
            ressalvas: [DENUNCIA_ESPONTANEA],
        },
    ],
    jurosDeMora: [
        {
            ...CODIGO_TRIBUTARIO,
            norma: 'Lei/RR nº 59/1993, redação da Lei nº 244/1999',
            desde: '1999-12-30',
            artigo: 'arts. 160 e 162',
            regra: {
                tipo: 'JUROS_POR_MES_OU_FRACAO',
                percentual: 1,
                correcaoNaoCalculada: 'Roraima a manda fazer pela unidade usada nos tributos federais (Lei nº 59/1993, art. 160), sem índice definido hoje',
            },
            controversia: {
                texto: 'Em Roraima, os juros são de 1% "ao mês ou fração", desde o dia seguinte ao do vencimento. O cálculo conta os meses de data a data; a outra leitura conta cada mês do calendário tocado pelo atraso.',
                outraRegra: { tipo: 'JUROS_POR_MES_OU_FRACAO', percentual: 1, porMesDoCalendario: true },
                pergunta: 'Em Roraima, o "mês ou fração" dos juros (Lei nº 59/1993, art. 162) é contado de data a data ou por mês do calendário? E qual é o índice da correção do art. 160?',
            },
        },
    ],
    prazoDePagamento: [
        {
            ...CODIGO_TRIBUTARIO,
            desde: '2000-01-01',
            artigo: 'art. 82, III, V e VII',
            texto: '15 dias do trânsito em julgado da sentença que homologa o cálculo ou a partilha amigável; no arrolamento, 180 dias do óbito.',
        },
    ],
    outrasPenalidades: ['Pagamento em atraso depois de procedimento do Fisco: 50% do imposto (Lei nº 59/1993, art. 84).'],
};

import { aposDiasDoObito, multaPercentual, naoCalculada, SELIC_MAIS_UM_NO_PAGAMENTO, semPrevisao } from './regras';
import type { LeiDeMultaEJuros } from './tipos';

const CODIGO_TRIBUTARIO = { norma: 'Lei/TO nº 1.287/2001', url: 'https://www.al.to.leg.br/arquivo/68306', fonte: 'OFICIAL' } as const;
const redacao = (lei: string) => ({ ...CODIGO_TRIBUTARIO, norma: `Lei/TO nº 1.287/2001, redação da Lei nº ${lei}` }) as const;

export const TO: LeiDeMultaEJuros = {
    consultadaEm: '2027-01-01',
    aberturaDoInventario: [
        {
            ...CODIGO_TRIBUTARIO,
            desde: '2002-01-01',
            artigo: 'art. 64, redações anteriores',
            regra: semPrevisao('No Tocantins, até 2015, o atraso na abertura do inventário só gerava multa depois de iniciado o procedimento fiscal.'),
        },
        {
            ...redacao('3.019/2015'),
            desde: '2016-01-01',
            artigo: 'art. 64, I',
            regra: semPrevisao('No Tocantins, a multa é pelo atraso na declaração do imposto, e não na abertura do inventário.'),
        },
    ],
    declaracao: [
        {
            ...CODIGO_TRIBUTARIO,
            desde: '2002-01-01',
            artigo: 'art. 64, redações anteriores',
            regra: semPrevisao('A multa pelo atraso na declaração só existe desde 01/01/2016.'),
        },
        {
            ...redacao('3.019/2015'),
            desde: '2016-01-01',
            artigo: 'art. 64, I, "a" e "b"',
            regra: multaPercentual({ dias: 60 }, { percentual: 10 }, aposDiasDoObito(20, 180)),
        },
    ],
    multaDeMora: [
        {
            ...CODIGO_TRIBUTARIO,
            desde: '2002-01-01',
            artigo: 'art. 128, §§ 2º e 3º',
            regra: { tipo: 'MULTA_DE_MORA', faixas: [{ ateDias: 30, percentualPorDia: 0.2 }, { percentual: 10 }], teto: 10 },
        },
    ],
    jurosDeMora: [
        {
            ...CODIGO_TRIBUTARIO,
            desde: '2002-01-01',
            artigo: 'arts. 130 e 131, redação anterior',
            regra: naoCalculada('DEPENDE_DE_INDICE', 'até 30/04/2023 o Tocantins cobrava 1% ao mês mais a correção pelo IGP-DI, que o sistema não calcula'),
        },
        {
            ...redacao('4.148/2023'),
            desde: '2023-05-01',
            artigo: 'art. 131 e § 3º',
            regra: SELIC_MAIS_UM_NO_PAGAMENTO,
            controversia: {
                texto: 'No Tocantins, a lei manda somar a SELIC de cada mês "na conformidade do regulamento", e o do ITCD (Decreto nº 5.425/2016) não trata de juros. O cálculo usa o critério dos tributos federais (§ 3º): começa no mês seguinte ao do vencimento e cobra 1% no do pagamento; a outra leitura não cobra esse 1%.',
                outraRegra: { ...SELIC_MAIS_UM_NO_PAGAMENTO, noMesDoPagamento: 0 },
                pergunta: 'No Tocantins, os juros do ITCD (Lei nº 1.287/2001, art. 131) começam no mês seguinte ao do vencimento e incluem 1% no mês do pagamento?',
            },
        },
    ],
    prazoDePagamento: [
        {
            ...redacao('3.019/2015'),
            desde: '2016-01-01',
            artigo: 'art. 62, I',
            texto: '30 dias da ciência da homologação do cálculo do imposto pela Fazenda, e sempre antes da escritura ou do registro.',
        },
    ],
    outrasPenalidades: ['Lançamento de ofício: 40% do imposto não recolhido no prazo (Lei nº 1.287/2001, art. 64, II).'],
};

import { multaPercentual, naoCalculada, SELIC_MAIS_UM_NO_PAGAMENTO, semPrevisao } from './regras';
import type { LeiDeMultaEJuros } from './tipos';

const naReceitaDoDf = (numero: number, ano: number, tipo: number): string =>
    `https://ww1.receita.fazenda.df.gov.br/legislacao/visualizar-legislacao?txtNumero=${numero}&txtAno=${ano}&txtTipo=${tipo}&txtParte=.`;

const LC_435 = { norma: 'Lei Complementar/DF nº 435/2001', url: naReceitaDoDf(435, 2001, 4), fonte: 'OFICIAL' } as const;

export const DF: LeiDeMultaEJuros = {
    consultadaEm: '2026-12-31',
    aberturaDoInventario: [
        {
            norma: 'Lei/DF nº 3.804/2006',
            url: naReceitaDoDf(3804, 2006, 5),
            fonte: 'OFICIAL',
            desde: '2000-01-01',
            artigo: 'sem artigo sobre o tema até 18/02/2015',
            regra: semPrevisao('A multa por atraso na abertura do inventário só existiu de 19/02/2015 a 15/10/2015.'),
        },
        {
            // "Prazo legal" é o do CPC de 1973, art. 983: 60 dias.
            norma: 'Lei/DF nº 3.804/2006, redação da Lei nº 5.452/2015',
            url: naReceitaDoDf(5452, 2015, 5),
            fonte: 'OFICIAL',
            desde: '2015-02-19',
            artigo: 'art. 11-A',
            regra: multaPercentual({ dias: 60 }, { percentual: 20 }),
        },
        {
            norma: 'Lei/DF nº 5.549/2015',
            url: naReceitaDoDf(5549, 2015, 5),
            fonte: 'OFICIAL',
            desde: '2015-10-16',
            artigo: 'revogação do art. 11-A da Lei nº 3.804/2006',
            regra: semPrevisao('O Distrito Federal não multa o atraso na abertura do inventário: o art. 11-A foi revogado em 16/10/2015.'),
        },
    ],
    multaDeMora: [
        {
            ...LC_435,
            desde: '2002-01-01',
            artigo: 'art. 2º, II e § 3º',
            regra: {
                tipo: 'MULTA_DE_MORA',
                faixas: [{ ateDias: 30, prorrogaLimite: true, percentual: 5 }, { percentual: 10 }],
                teto: 10,
                sobreValorCorrigidoPor: 'INPC',
            },
        },
        {
            ...LC_435,
            norma: 'Lei Complementar/DF nº 435/2001, redação da LC nº 943/2018',
            desde: '2018-06-01',
            artigo: 'art. 2º e § 1º',
            regra: { tipo: 'MULTA_DE_MORA', faixas: [{ ateDias: 30, prorrogaLimite: true, percentual: 5 }, { percentual: 10 }], teto: 10 },
        },
    ],
    jurosDeMora: [
        {
            ...LC_435,
            desde: '2002-01-01',
            artigo: 'art. 2º, I e III',
            regra: naoCalculada('DEPENDE_DE_INDICE', 'até 31/05/2018 o Distrito Federal cobrava 1% ao mês sobre o imposto corrigido pelo INPC, correção que o sistema não calcula'),
        },
        {
            ...LC_435,
            norma: 'Lei Complementar/DF nº 435/2001, redação da LC nº 943/2018',
            desde: '2018-06-01',
            artigo: 'art. 2º, § 2º',
            regra: SELIC_MAIS_UM_NO_PAGAMENTO,
            controversia: {
                texto: 'No Distrito Federal, os juros incidem "sobre o montante a que se refere o caput", que fala do tributo vencido e da multa. O cálculo aplica os juros só sobre o imposto; a outra leitura inclui a multa de mora.',
                outraRegra: { ...SELIC_MAIS_UM_NO_PAGAMENTO, incideSobreMultaDeMora: true },
                pergunta: 'No Distrito Federal, a SELIC incide só sobre o imposto ou também sobre a multa de mora (LC nº 435/2001, art. 2º, § 2º)?',
            },
        },
    ],
    prazoDePagamento: [
        {
            norma: 'Decreto/DF nº 34.982/2013, redação do Decreto nº 36.754/2015',
            url: naReceitaDoDf(34982, 2013, 6),
            fonte: 'OFICIAL',
            desde: '2013-12-20',
            artigo: 'art. 17',
            texto: 'Antes da escritura ou da sentença; se houver lançamento, 30 dias da ciência dele.',
        },
    ],
    outrasPenalidades: [],
};

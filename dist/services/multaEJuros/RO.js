"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RO = void 0;
const regras_1 = require("./regras");
const LEI_959 = { norma: 'Lei/RO nº 959/2000', url: 'https://legislacao.sefin.ro.gov.br/normas/541', fonte: 'OFICIAL' };
const DECRETO_15474 = { norma: 'Decreto/RO nº 15.474/2010', url: 'https://legislacao.sefin.ro.gov.br/normas/537', fonte: 'OFICIAL' };
const REGRA_DA_LEI = (0, regras_1.multaPercentual)({ dias: 30 }, { percentual: 10 }, (0, regras_1.aposDiasDoObito)(20, 60));
const ANTES_DE_FEVEREIRO_DE_2021 = (0, regras_1.naoCalculada)('DEPENDE_DE_INDICE', 'até 31/01/2021 Rondônia cobrava 1% ao mês sobre o imposto corrigido pela UPF/RO, correção que o sistema não calcula, e a regra de transição foi derrubada na Justiça');
exports.RO = {
    consultadaEm: '2026-12-31',
    aberturaDoInventario: [
        { ...LEI_959, desde: '2001-01-01', artigo: 'art. 18, II', regra: REGRA_DA_LEI },
        {
            ...DECRETO_15474,
            desde: '2010-10-29',
            artigo: 'art. 51, I',
            regra: (0, regras_1.multaPercentual)({ dias: 60 }, { percentual: 10 }, (0, regras_1.aposDiasDoObito)(20, 120)),
            controversia: {
                texto: 'Em Rondônia, a lei multa o inventário aberto depois de 30 dias do óbito (10%) ou de 60 (20%), "conforme prevê o Código de Processo Civil"; o regulamento, mais novo, fala em 60 e 120 dias. O cálculo aplica o regulamento; a outra leitura aplica a lei.',
                outraRegra: REGRA_DA_LEI,
                pergunta: 'Em Rondônia, a multa do inventário segue os 30/60 dias da Lei nº 959/2000 (art. 18, II) ou os 60/120 dias do Decreto nº 15.474/2010 (art. 51, I)?',
            },
        },
    ],
    multaDeMora: [
        {
            ...LEI_959,
            norma: 'Lei/RO nº 959/2000, redação da Lei nº 2.228/2009',
            desde: '2009-12-28',
            artigo: 'art. 17',
            regra: { ...(0, regras_1.moraPorDia)(0.33, 20), sobreValorCorrigidoPor: 'UPF/RO' },
        },
        {
            ...DECRETO_15474,
            norma: 'Lei/RO nº 959/2000, art. 17, e Decreto nº 15.474/2010, redação do Decreto nº 26.005/2021',
            desde: '2021-02-01',
            artigo: 'art. 42',
            regra: (0, regras_1.moraPorDia)(0.33, 20),
            controversia: {
                texto: 'Em Rondônia, o regulamento cobra 0,33% ao dia, até 20%, mas o art. 18, I, da lei, não revogado, fala em 5% ao mês, por dia, até 10%, para quem paga por conta própria. O cálculo aplica o regulamento; a outra leitura aplica esse artigo.',
                outraRegra: { tipo: 'MULTA_DE_MORA', faixas: [{ percentualPorMes: 5 }], teto: 10 },
                pergunta: 'Em Rondônia, a multa de mora é de 0,33% ao dia até 20% (Decreto nº 15.474/2010, art. 42) ou de 5% ao mês até 10% (Lei nº 959/2000, art. 18, I)?',
            },
        },
    ],
    jurosDeMora: [
        { ...LEI_959, desde: '2001-01-01', artigo: 'art. 17, I e II, redação anterior', regra: ANTES_DE_FEVEREIRO_DE_2021 },
        {
            ...DECRETO_15474,
            norma: 'Lei/RO nº 959/2000, art. 17, e Decreto nº 15.474/2010, redação do Decreto nº 26.005/2021',
            desde: '2021-02-01',
            artigo: 'art. 41 e § 7º',
            regra: regras_1.SELIC_MAIS_UM_NO_PAGAMENTO,
        },
    ],
    prazoDePagamento: [
        {
            ...DECRETO_15474,
            desde: '2011-02-01',
            artigo: 'art. 33',
            texto: 'Antes da escritura; na partilha litigiosa, antes da sentença; na amigável ou no arrolamento, 30 dias do trânsito em julgado; nos demais casos, 60 dias do óbito. ' +
                'Não pode passar de 30 dias do envio da declaração (DIEF), salvo na partilha amigável.',
        },
    ],
    outrasPenalidades: [
        'Cobrança depois de iniciado o procedimento fiscal: 50% do imposto (Lei nº 959/2000, art. 18, III).',
        'Declaração (DIEF) fora do prazo de 30 dias: 10 UPF/RO (Decreto nº 15.474/2010, arts. 30 e 51, IV).',
        'Fraude, dolo ou simulação: 200% do imposto (Lei nº 959/2000, art. 18, IV).',
    ],
};

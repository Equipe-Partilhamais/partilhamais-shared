"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ES = void 0;
const regras_1 = require("./regras");
const ASSEMBLEIA = 'https://www3.al.es.gov.br/Arquivo/Documents/legislacao/html';
const LEI_4215 = { norma: 'Lei/ES nº 4.215/1989', url: `${ASSEMBLEIA}/LEI42151989.html`, fonte: 'OFICIAL' };
const LEI_4215_DE_2007 = { ...LEI_4215, norma: 'Lei/ES nº 4.215/1989, redação da Lei nº 8.673/2007' };
const LEI_10011 = { norma: 'Lei/ES nº 10.011/2013', url: `${ASSEMBLEIA}/LEI100112013.html`, fonte: 'OFICIAL' };
exports.ES = {
    consultadaEm: '2026-12-31',
    aberturaDoInventario: [
        { ...LEI_4215, desde: '2000-01-01', artigo: 'art. 17, § 1º', regra: (0, regras_1.multaPercentual)({ dias: 30 }, { percentual: 20 }) },
        { ...LEI_4215_DE_2007, desde: '2007-11-28', artigo: 'art. 17, § 1º', regra: (0, regras_1.multaPercentual)({ dias: 60 }, { percentual: 10 }) },
        { ...LEI_10011, desde: '2014-01-01', artigo: 'art. 16, § 2º', regra: (0, regras_1.multaPercentual)({ dias: 60 }, { percentual: 10 }) },
    ],
    multaDeMora: [
        { ...LEI_4215, desde: '2000-01-01', artigo: 'art. 17', regra: { tipo: 'MULTA_DE_MORA', faixas: [{ percentual: 20 }], teto: 20 } },
        {
            ...LEI_4215_DE_2007,
            desde: '2007-11-28',
            artigo: 'art. 17',
            regra: { tipo: 'MULTA_DE_MORA', faixas: [{ ateDias: 30, percentualPorDia: 0.33 }, { percentual: 10 }], teto: 10 },
        },
        {
            ...LEI_10011,
            desde: '2014-01-01',
            artigo: 'art. 16, I e II',
            regra: { tipo: 'MULTA_DE_MORA', faixas: [{ ateDias: 60, percentualPorDia: 0.33 }, { percentual: 20 }], teto: 20 },
        },
    ],
    jurosDeMora: [
        {
            ...LEI_10011,
            desde: '2000-01-01',
            artigo: 'art. 15, I e II, redação original',
            regra: (0, regras_1.naoCalculada)('DEPENDE_DE_INDICE', 'para vencimentos até 31/12/2023 o Espírito Santo cobra 1% ao mês sobre o imposto corrigido pelo VRTE até essa data, correção que o sistema não calcula'),
        },
        {
            ...LEI_10011,
            norma: 'Lei/ES nº 10.011/2013, redação da Lei nº 12.008/2023',
            desde: '2024-01-01',
            artigo: 'art. 15-A',
            regra: { tipo: 'JUROS_POR_VMAC', atualizaAte: 'MES_ANTERIOR_AO_PAGAMENTO', noMesDoPagamento: 1 },
            controversia: {
                texto: 'No Espírito Santo, o imposto é atualizado "até o mês anterior ao corrente" pelo VMAC. O cálculo usa o VMAC do mês anterior ao do pagamento; a outra leitura usa o do próprio mês do pagamento, que traz a SELIC do mês anterior.',
                outraRegra: { tipo: 'JUROS_POR_VMAC', atualizaAte: 'MES_DO_PAGAMENTO', noMesDoPagamento: 1 },
                pergunta: 'No Espírito Santo, o ITCMD vencido é atualizado pelo VMAC do mês anterior ou do próprio mês do pagamento (Lei nº 10.011/2013, art. 15-A)?',
            },
        },
    ],
    prazoDePagamento: [
        {
            norma: 'Decreto/ES nº 3.469-R/2013',
            url: 'https://sefaz.es.gov.br/media/Legisla%C3%A7%C3%A3o/Legislacao-em-Destaque/Dec3469-R%20-%20Atualizada%20-%20RITCMD-1.pdf',
            fonte: 'OFICIAL',
            desde: '2014-01-01',
            artigo: 'art. 15',
            texto: '30 dias do trânsito em julgado da decisão que homologa o cálculo ou a partilha amigável; no inventário por escritura, antes da lavratura.',
        },
    ],
    outrasPenalidades: [
        'Recolhimento motivado por ação fiscal: 60% do imposto (Lei nº 10.011/2013, art. 16, III).',
        'Declaração falsa ou inexata para sonegar: 100% do imposto sonegado (art. 17).',
    ],
};

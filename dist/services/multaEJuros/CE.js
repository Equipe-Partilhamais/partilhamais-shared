"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CE = void 0;
const regras_1 = require("./regras");
const SEFAZ_CEARA = 'https://servicos.sefaz.ce.gov.br/internet/itcd/legislacao';
const LEI_13417 = { norma: 'Lei/CE nº 13.417/2003', url: `${SEFAZ_CEARA}/Lei_n%C2%BA_13.417,_de_2003.pdf`, fonte: 'OFICIAL' };
const LEI_15812 = { norma: 'Lei/CE nº 15.812/2015', url: `${SEFAZ_CEARA}/Lei_n%C2%BA_15.812,_de_2015.pdf`, fonte: 'OFICIAL' };
const DECRETO_32082 = { norma: 'Decreto/CE nº 32.082/2016', url: `${SEFAZ_CEARA}/Decreto_n%C2%BA_32.082,_de_2016.pdf`, fonte: 'OFICIAL' };
const LEI_20075 = { norma: 'Lei/CE nº 20.075/2026', url: 'https://www.legisweb.com.br/legislacao/?id=506852', fonte: 'SECUNDARIA' };
const PRAZO_DA_LEI_PROCESSUAL = {
    texto: 'No Ceará, a multa do inventário sobe para 20% "quando o atraso ultrapassar 180 dias". O cálculo conta os 180 dias do óbito, como diz o regulamento (Decreto nº 32.082/2016, arts. 38 e 63); a outra leitura, pelo texto da lei, conta do fim do prazo.',
    pergunta: 'No Ceará, até 31/12/2026, os 180 dias da multa de 20% contam do óbito (Decreto nº 32.082/2016, art. 63) ou do fim do prazo para abrir o inventário (Lei nº 15.812/2015, art. 34, I)?',
};
exports.CE = {
    consultadaEm: '2027-01-01',
    aberturaDoInventario: [
        {
            ...LEI_13417,
            desde: '2004-01-01',
            artigo: 'art. 20, I',
            regra: (0, regras_1.multaPercentual)({ dias: 30 }, { percentual: 1 }, (0, regras_1.aposDiasDeAtraso)(5, 180)),
            controversia: {
                texto: 'No Ceará, de 2004 a 2015, a multa do inventário subia para 5% "quando o atraso ultrapassar 180 dias". O cálculo conta os 180 dias do fim do prazo de 30; a outra leitura conta do óbito.',
                outraRegra: (0, regras_1.multaPercentual)({ dias: 30 }, { percentual: 1 }, (0, regras_1.aposDiasDoObito)(5, 180)),
                pergunta: 'No Ceará, de 2004 a 2015, os 180 dias da multa de 5% (Lei nº 13.417/2003, art. 20, I) contavam do óbito ou do fim do prazo de 30 dias?',
            },
        },
        {
            // A lei remete ao prazo da lei processual: 60 dias no CPC de 1973 (art. 983).
            ...LEI_15812,
            desde: '2016-01-01',
            artigo: 'art. 34, I',
            regra: (0, regras_1.multaPercentual)({ dias: 60 }, { percentual: 10 }, (0, regras_1.aposDiasDoObito)(20, 180)),
            controversia: { ...PRAZO_DA_LEI_PROCESSUAL, outraRegra: (0, regras_1.multaPercentual)({ dias: 60 }, { percentual: 10 }, (0, regras_1.aposDiasDeAtraso)(20, 180)) },
        },
        {
            // Dois meses no CPC de 2015 (art. 611), em vigor desde 18/03/2016.
            ...LEI_15812,
            desde: '2016-03-18',
            artigo: 'art. 34, I; Decreto nº 32.082/2016, arts. 38 e 63',
            regra: (0, regras_1.multaPercentual)({ meses: 2 }, { percentual: 10 }, (0, regras_1.aposDiasDoObito)(20, 180)),
            controversia: { ...PRAZO_DA_LEI_PROCESSUAL, outraRegra: (0, regras_1.multaPercentual)({ meses: 2 }, { percentual: 10 }, (0, regras_1.aposDiasDeAtraso)(20, 180)) },
        },
        {
            ...LEI_20075,
            desde: '2027-01-01',
            artigo: 'art. 54, I',
            regra: (0, regras_1.multaPercentual)({ meses: 2 }, { percentual: 10 }, (0, regras_1.aposDiasDeAtraso)(20, 180)),
            controversia: {
                texto: 'No Ceará, desde 2027, a multa do inventário sobe para 20% "quando o atraso ultrapassar 180 dias". O cálculo conta os 180 dias do fim do prazo de dois meses, como diz a lei nova, ainda sem regulamento; a outra leitura conta do óbito, como fazia o regulamento anterior (Decreto nº 32.082/2016, art. 63).',
                outraRegra: (0, regras_1.multaPercentual)({ meses: 2 }, { percentual: 10 }, (0, regras_1.aposDiasDoObito)(20, 180)),
                pergunta: 'No Ceará, desde 2027, os 180 dias da multa de 20% (Lei nº 20.075/2026, art. 54, I) contam do fim do prazo para abrir o inventário ou do óbito, como no regulamento anterior?',
            },
        },
    ],
    multaDeMora: [
        { ...LEI_13417, desde: '2004-01-01', artigo: 'art. 19', regra: (0, regras_1.moraPorDia)(0.3, 21) },
        { ...LEI_15812, desde: '2016-01-01', artigo: 'art. 33', regra: (0, regras_1.moraPorDia)(0.15, 15) },
        { ...LEI_20075, desde: '2027-01-01', artigo: 'art. 36', regra: (0, regras_1.moraPorDia)(0.15, 15) },
    ],
    jurosDeMora: [
        {
            ...LEI_13417,
            desde: '2004-01-01',
            artigo: 'art. 17',
            regra: (0, regras_1.naoCalculada)('NAO_VERIFICADA', 'até 10/11/2016 o Ceará cobrava os juros do ICMS, cuja regra da época não foi lida'),
        },
        {
            ...DECRETO_32082,
            desde: '2016-11-11',
            artigo: 'art. 41, parágrafo único',
            regra: regras_1.SELIC_MAIS_UM_NO_PAGAMENTO,
            controversia: {
                texto: 'No Ceará, o regulamento manda somar a SELIC de cada mês, mas não diz o mês inicial nem a taxa do mês do pagamento. O cálculo começa no mês seguinte ao do vencimento e cobra 1% no do pagamento (a taxa do CTN, art. 161, § 1º); a outra leitura não cobra esse 1%.',
                outraRegra: { ...regras_1.SELIC_MAIS_UM_NO_PAGAMENTO, noMesDoPagamento: 0 },
                pergunta: 'No Ceará, os juros do ITCD (Decreto nº 32.082/2016, art. 41, parágrafo único) começam no mês seguinte ao do vencimento e incluem 1% no mês do pagamento?',
            },
        },
        {
            // O § 1º fixou o início no mês seguinte ao do vencimento; a taxa do mês do pagamento continua sem regra.
            ...LEI_20075,
            desde: '2027-01-01',
            artigo: 'art. 37',
            regra: regras_1.SELIC_MAIS_UM_NO_PAGAMENTO,
            controversia: {
                texto: 'No Ceará, a lei de 2026 soma a SELIC desde o mês seguinte ao do vencimento, mas não diz a taxa do mês do pagamento. O cálculo cobra 1% nesse mês (a taxa do CTN, art. 161, § 1º); a outra leitura não cobra esse 1%.',
                outraRegra: { ...regras_1.SELIC_MAIS_UM_NO_PAGAMENTO, noMesDoPagamento: 0 },
                pergunta: 'No Ceará, desde 2027, os juros do ITCMD (Lei nº 20.075/2026, art. 37) incluem 1% no mês do pagamento?',
            },
        },
    ],
    prazoDePagamento: [
        { ...LEI_13417, desde: '2004-01-01', artigo: 'art. 13', texto: 'Dia 10 do terceiro mês seguinte ao do lançamento.' },
        { ...LEI_15812, desde: '2016-01-01', artigo: 'art. 22', texto: '60 dias da notificação da Fazenda.' },
        { ...LEI_20075, desde: '2027-01-01', artigo: 'art. 34', texto: 'A lei deixou o prazo para o regulamento, ainda não localizado.' },
    ],
    outrasPenalidades: [
        'Até 31/12/2026, fraude, dolo ou simulação: três vezes o imposto (Decreto nº 32.082/2016, art. 63, III).',
        'Desde 2027, imposto não recolhido e lançado de ofício: 75% do imposto (Lei nº 20.075/2026, art. 54, II).',
        'Desde 2027, bem ou direito fora da declaração sem justificativa: 5% do imposto sobre ele, até 20% do imposto total (Lei nº 20.075/2026, art. 57, II).',
    ],
};

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GO = void 0;
const regras_1 = require("./regras");
const CODIGO_TRIBUTARIO = {
    norma: 'Lei/GO nº 11.651/1991',
    url: 'https://appasp.economia.go.gov.br/legislacao/arquivos/Cte/CTE.htm',
    fonte: 'OFICIAL',
};
const redacao = (lei) => ({ ...CODIGO_TRIBUTARIO, norma: `Lei/GO nº 11.651/1991, redação da Lei nº ${lei}` });
// Até 30/06/2021 a multa era mensal, "pro rata die", sobre o imposto corrigido.
const moraPorMes = (percentualPorMes, teto) => ({
    tipo: 'MULTA_DE_MORA',
    faixas: [{ percentualPorMes }],
    teto,
    sobreValorCorrigidoPor: 'IGP-DI',
});
exports.GO = {
    consultadaEm: '2026-12-31',
    aberturaDoInventario: [
        {
            ...redacao('13.772'),
            desde: '2001-01-01',
            artigo: 'art. 89, I',
            regra: (0, regras_1.multaPercentual)({ dias: 30 }, { percentual: 10 }, (0, regras_1.aposDiasDoObito)(20, 60)),
        },
        {
            ...redacao('16.169'),
            desde: '2007-12-14',
            artigo: 'art. 89, I',
            regra: (0, regras_1.semPrevisao)('Em Goiás, a multa é pelo atraso na declaração do imposto, e não na abertura do inventário.'),
        },
    ],
    declaracao: [
        {
            ...redacao('13.772'),
            desde: '2001-01-01',
            artigo: 'art. 89, I',
            regra: (0, regras_1.semPrevisao)('Até 13/12/2007 a multa era pelo atraso na abertura do inventário, e não na declaração.'),
        },
        {
            ...redacao('16.169'),
            desde: '2007-12-14',
            artigo: 'art. 89, I',
            regra: (0, regras_1.naoCalculada)('NAO_VERIFICADA', 'de 14/12/2007 a 06/11/2008 o prazo goiano da declaração contava do ajuizamento do inventário, e não do óbito'),
        },
        {
            ...redacao('16.169'),
            desde: '2008-11-07',
            artigo: 'art. 89, I; RCTE, art. 387, § 2º, I',
            regra: (0, regras_1.multaPercentual)({ dias: 60 }, { percentual: 10 }, (0, regras_1.aposDiasDeAtraso)(20, 60)),
        },
        {
            ...redacao('18.002'),
            desde: '2013-08-03',
            artigo: 'art. 89, I e I-A; RCTE, art. 387, § 2º, I',
            regra: (0, regras_1.multaPercentual)({ dias: 60 }, (0, regras_1.aposDiasDeAtraso)(10, 60), (0, regras_1.aposDiasDeAtraso)(20, 120)),
            controversia: {
                texto: 'Em Goiás, a multa é de 10% pelo atraso na declaração "por mais de 60 dias" e de 20% "por mais de 120". O prazo da declaração já é de 60 dias do óbito: o cálculo conta o atraso do fim desse prazo; a outra leitura conta do óbito.',
                outraRegra: (0, regras_1.multaPercentual)({ dias: 60 }, { percentual: 10 }, (0, regras_1.aposDiasDoObito)(20, 120)),
                pergunta: 'Em Goiás, os 60 e os 120 dias de atraso da declaração (CTE, art. 89, I e I-A) contam do óbito ou do fim do prazo de 60 dias para declarar?',
            },
        },
    ],
    multaDeMora: [
        { ...redacao('13.194'), desde: '2000-01-01', artigo: 'art. 169, II', regra: moraPorMes(5, 15) },
        { ...redacao('15.505'), desde: '2005-12-29', artigo: 'art. 169, II', regra: moraPorMes(4, 12) },
        { ...redacao('16.440'), desde: '2008-12-30', artigo: 'art. 169, II', regra: moraPorMes(2, 6) },
        { ...redacao('19.665'), desde: '2017-06-12', artigo: 'art. 169, II', regra: moraPorMes(3, 12) },
        { ...redacao('21.004'), desde: '2021-07-01', artigo: 'art. 169, II e § 5º', regra: (0, regras_1.moraPorDia)(0.33, 20) },
        {
            ...redacao('21.612'),
            desde: '2022-12-01',
            artigo: 'art. 169, II e § 5º',
            regra: (0, regras_1.moraPorDia)(0.33, 20),
            controversia: {
                texto: 'Em Goiás, desde 01/12/2022 não há multa de mora no pagamento à vista e integral de tributo que não tenha sido "declarado previamente". Como o ITCD é pago depois da declaração, o cálculo cobra a multa; a outra leitura a dispensa.',
                outraRegra: (0, regras_1.semPrevisao)('Pagamento à vista e integral de tributo não declarado (art. 169, II, "a").'),
                pergunta: 'Em Goiás, o ITCD pago à vista, depois da Declaração do ITCD e fora do prazo, fica livre da multa de mora (CTE, art. 169, II, "a")?',
            },
        },
    ],
    jurosDeMora: [
        {
            ...CODIGO_TRIBUTARIO,
            desde: '2000-01-01',
            artigo: 'art. 167, redações até 30/06/2021',
            regra: (0, regras_1.naoCalculada)('DEPENDE_DE_INDICE', 'até 30/06/2021 Goiás cobrava juros fixos (1% ou 0,5% ao mês) sobre o imposto corrigido, correção que o sistema não calcula'),
        },
        { ...redacao('21.004'), desde: '2021-07-01', artigo: 'art. 167', regra: regras_1.SELIC_MAIS_UM_NO_PAGAMENTO },
    ],
    prazoDePagamento: [
        {
            norma: 'Decreto/GO nº 4.852/1997 (RCTE), redação do Decreto nº 10.268/2023',
            url: 'https://appasp.economia.go.gov.br/legislacao/arquivos/Rcte/RCTE.htm',
            fonte: 'OFICIAL',
            desde: '2023-05-08',
            artigo: 'art. 385-B',
            texto: '30 dias da entrega da declaração do ITCD; no inventário judicial, 30 dias da intimação da decisão que julga o cálculo.',
        },
    ],
    outrasPenalidades: [
        'Omissão de bens ou falta da declaração: 75% do imposto (CTE, art. 89, II-A).',
        'Fraude, dolo ou simulação: 100% do imposto (art. 89, III).',
    ],
};

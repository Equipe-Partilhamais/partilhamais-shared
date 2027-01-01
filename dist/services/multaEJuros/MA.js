"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MA = void 0;
const regras_1 = require("./regras");
const LEI_ORIGINAL = { norma: 'Lei/MA nº 7.799/2002', url: 'http://arquivos.al.ma.leg.br:8080/ged/legislacao/LEI_7799', fonte: 'OFICIAL' };
const LEI_COMPILADA = {
    url: 'https://portal.sefaz.ma.gov.br/sgc/api/portal/arquivos/public/identificador?identificador=2e774d84-6990-4fd3-bdfb-863829fd3c08',
    fonte: 'OFICIAL',
};
const REDACAO_DE_2009 = { ...LEI_COMPILADA, norma: 'Lei/MA nº 7.799/2002, redação da MP nº 69/2009 e da Lei nº 9.127/2010' };
exports.MA = {
    consultadaEm: '2026-12-31',
    aberturaDoInventario: [
        {
            ...LEI_ORIGINAL,
            desde: '2003-01-01',
            artigo: 'arts. 113 a 120',
            regra: (0, regras_1.semPrevisao)('A multa por atraso na abertura do inventário só existe desde 21/03/2021.'),
        },
        {
            ...LEI_COMPILADA,
            norma: 'Lei/MA nº 7.799/2002, redação da Lei nº 11.387/2020',
            desde: '2021-03-21',
            artigo: 'arts. 113, § 3º, e 119-A',
            regra: { tipo: 'MULTA_POR_ATRASO', prazo: { meses: 2 }, penalidade: { forma: 'POR_DIA', percentual: 0.33, teto: 10 } },
            ressalvas: [
                {
                    via: 'EXTRAJUDICIAL',
                    texto: 'No inventário por escritura, o Maranhão também exige a declaração do imposto (DIT) em dois meses do óbito, com a mesma multa. Se ela foi entregue depois da abertura, confirme com a Fazenda até que dia a multa conta.',
                },
            ],
        },
    ],
    multaDeMora: [
        { ...LEI_ORIGINAL, desde: '2003-01-01', artigo: 'art. 119', regra: { tipo: 'MULTA_DE_MORA', faixas: [{ percentual: 20 }], teto: 20 } },
        { ...REDACAO_DE_2009, desde: '2009-12-10', artigo: 'art. 119', regra: { tipo: 'MULTA_DE_MORA', faixas: [{ percentual: 2 }], teto: 2 } },
    ],
    jurosDeMora: [
        {
            ...LEI_ORIGINAL,
            norma: 'Lei/MA nº 4.912/1988',
            desde: '2000-01-01',
            artigo: 'não lido',
            regra: (0, regras_1.naoCalculada)('NAO_VERIFICADA', 'a regra de juros do Maranhão anterior a 2003 não foi lida'),
        },
        { ...LEI_ORIGINAL, desde: '2003-01-01', artigo: 'art. 231, §§ 3º e 4º', regra: regras_1.SELIC_MAIS_UM_NO_PAGAMENTO },
        {
            ...REDACAO_DE_2009,
            desde: '2009-12-10',
            artigo: 'art. 231, §§ 3º e 4º',
            regra: { ...regras_1.SELIC_MAIS_UM_NO_PAGAMENTO, noMesDoVencimento: 'SELIC', pagoNoMesDoVencimento: 1 },
            controversia: {
                texto: 'No Maranhão, os juros correm "a partir do primeiro dia após a data do vencimento" (até 2009, a lei dizia "do mês subsequente"). O cálculo soma a SELIC do próprio mês do vencimento; a outra leitura começa no mês seguinte.',
                outraRegra: regras_1.SELIC_MAIS_UM_NO_PAGAMENTO,
                pergunta: 'No Maranhão, a SELIC do mês do vencimento entra inteira nos juros (Lei nº 7.799/2002, art. 231, § 3º, redação da Lei nº 9.127/2010)?',
            },
        },
    ],
    prazoDePagamento: [
        {
            ...LEI_COMPILADA,
            norma: 'Lei/MA nº 7.799/2002',
            desde: '2003-01-01',
            artigo: 'art. 113',
            texto: 'Antes do formal de partilha ou da carta de adjudicação, ou antes da escritura pública; prazo em dias não localizado no regulamento.',
        },
    ],
    outrasPenalidades: ['Cobrança em ação fiscal: 50% do imposto (Lei nº 7.799/2002, art. 116).'],
};

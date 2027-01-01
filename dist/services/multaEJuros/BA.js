"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BA = void 0;
const regras_1 = require("./regras");
const LEI_4826 = {
    norma: 'Lei/BA nº 4.826/1989',
    url: 'http://mbusca.sefaz.ba.gov.br/DITRI/leis/leis_estaduais/legest_1989_4826_lei_itd.pdf',
    fonte: 'OFICIAL',
};
const CODIGO_TRIBUTARIO = {
    norma: 'Lei/BA nº 3.956/1981, redação da Lei nº 7.753/2000',
    url: 'http://mbusca.sefaz.ba.gov.br/DITRI/leis/leis_estaduais/legest_1981_3956_codtribbahia_texto.pdf',
    fonte: 'OFICIAL',
};
exports.BA = {
    consultadaEm: '2026-12-31',
    aberturaDoInventario: [
        { ...LEI_4826, desde: '2000-01-01', artigo: 'art. 13, I', regra: (0, regras_1.multaPercentual)({ dias: 30 }, { percentual: 5 }) },
        {
            ...LEI_4826,
            norma: 'Lei/BA nº 4.826/1989, redação da Lei nº 10.847/2007',
            desde: '2007-11-28',
            artigo: 'art. 13, I',
            regra: (0, regras_1.multaPercentual)({ dias: 60 }, { percentual: 5 }),
        },
    ],
    multaDeMora: [
        {
            ...CODIGO_TRIBUTARIO,
            desde: '2001-01-01',
            artigo: 'art. 102, § 2º, I',
            regra: (0, regras_1.moraPorDia)(0.11, 10),
            ressalvas: [{ texto: 'Na Bahia, a lei publicada traz "0,11% (onze décimos por cento)": o número e o extenso divergem. O cálculo usa o número.' }],
        },
    ],
    jurosDeMora: [
        {
            ...CODIGO_TRIBUTARIO,
            desde: '2001-01-01',
            artigo: 'art. 102, § 2º, I',
            regra: regras_1.SELIC_MAIS_UM_NO_PAGAMENTO,
            controversia: {
                texto: 'Na Bahia, a lei diz até quando a SELIC é somada, mas não diz o mês em que começa. O cálculo começa no mês seguinte ao do vencimento; a outra leitura inclui o próprio mês do vencimento.',
                outraRegra: { ...regras_1.SELIC_MAIS_UM_NO_PAGAMENTO, noMesDoVencimento: 'SELIC', pagoNoMesDoVencimento: 1 },
                pergunta: 'Na Bahia, a SELIC do ITD atrasado (Lei nº 3.956/1981, art. 102, § 2º, I) começa no mês do vencimento ou no seguinte?',
            },
        },
    ],
    prazoDePagamento: [
        {
            norma: 'Decreto/BA nº 2.487/1989',
            url: 'http://mbusca.sefaz.ba.gov.br/DITRI/normas_complementares/decretos/decreto_1989_2487_itd_regulamento.pdf',
            fonte: 'OFICIAL',
            desde: '2000-01-01',
            artigo: 'art. 40, "b"',
            texto: '30 dias da publicação da sentença que julga os cálculos ou da decisão que manda recolher o imposto; no inventário por escritura não há prazo próprio, e o imposto é pago antes do registro.',
        },
    ],
    outrasPenalidades: ['Lançamento de ofício: 60% do imposto, ou 100% se houver fraude, com reduções conforme o momento do pagamento (Lei nº 4.826, arts. 13, II e III, e 13-A).'],
};

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RS = void 0;
const regras_1 = require("./regras");
const ASSEMBLEIA = 'https://ww3.al.rs.gov.br/filerepository/replegiscomp';
const LEI_8821 = { norma: 'Lei/RS nº 8.821/1989', url: `${ASSEMBLEIA}/Lei%20n%C2%BA%2008.821.pdf`, fonte: 'OFICIAL' };
const LEI_6537 = { norma: 'Lei/RS nº 6.537/1973', url: `${ASSEMBLEIA}/Lei%20n%C2%BA%2006.537.pdf`, fonte: 'OFICIAL' };
exports.RS = {
    consultadaEm: '2026-12-31',
    aberturaDoInventario: [
        {
            ...LEI_8821,
            desde: '2000-01-01',
            artigo: 'sem artigo sobre o tema',
            regra: (0, regras_1.semPrevisao)('O Rio Grande do Sul não tem multa por atraso na abertura do inventário: nenhuma foi localizada nas leis do imposto.'),
        },
    ],
    multaDeMora: [
        {
            ...LEI_6537,
            desde: '2000-01-01',
            artigo: 'art. 71, redações anteriores',
            regra: (0, regras_1.naoCalculada)('NAO_VERIFICADA', 'as datas das redações gaúchas da multa de mora anteriores a 2012 não foram conferidas'),
        },
        // A redação é da Lei nº 13.711/2011, cuja data de efeitos não foi lida: em 2012 ela já valia.
        {
            ...LEI_6537,
            norma: 'Lei/RS nº 6.537/1973, redação das Leis nº 13.711/2011 e 15.576/2020',
            desde: '2012-01-01',
            artigo: 'art. 71',
            regra: (0, regras_1.moraPorDia)(0.334, 20),
        },
    ],
    jurosDeMora: [
        {
            ...LEI_6537,
            desde: '2000-01-01',
            artigo: 'art. 69, redação da Lei nº 10.904/1996',
            regra: (0, regras_1.naoCalculada)('DEPENDE_DE_INDICE', 'para vencimentos até 31/12/2009 o Rio Grande do Sul cobrava 1% ao mês sobre o imposto corrigido, correção que o sistema não calcula'),
        },
        {
            ...LEI_6537,
            norma: 'Lei/RS nº 6.537/1973, redação da Lei nº 13.379/2010',
            desde: '2010-01-01',
            artigo: 'art. 69, § 1º',
            regra: regras_1.SELIC_MAIS_UM_NO_PAGAMENTO,
        },
    ],
    prazoDePagamento: [
        {
            norma: 'Decreto/RS nº 33.156/1989 (RITCD)',
            url: 'https://legislacao.sefaz.rs.gov.br/Site/DocumentView.aspx?inpKey=109696',
            fonte: 'OFICIAL',
            desde: '2000-01-01',
            artigo: 'art. 30',
            texto: '30 dias do trânsito em julgado da sentença que homologa o cálculo ou a partilha; no inventário por escritura, antes da lavratura.',
        },
    ],
    outrasPenalidades: ['Dado omitido ou errado na declaração que reduza a base de cálculo: 100 UPF-RS (Lei nº 6.537/1973, art. 11).'],
};

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PA = void 0;
const regras_1 = require("./regras");
const ASSEMBLEIA = 'https://bancodeleis.alepa.pa.gov.br/arquivos';
const LEI_5529 = { norma: 'Lei/PA nº 5.529/1989, redação da Lei nº 6.428/2001', url: `${ASSEMBLEIA}/lei5529_1989_11964.pdf`, fonte: 'OFICIAL' };
const LEI_5529_DE_2019 = { norma: 'Lei/PA nº 5.529/1989, redação da Lei nº 8.868/2019', url: `${ASSEMBLEIA}/lei8868_2019_91629.pdf`, fonte: 'OFICIAL' };
const LEI_6182 = {
    norma: 'Lei/PA nº 6.182/1998',
    url: 'https://www.cge.pa.gov.br/sites/default/files/2023-02/lei_estadual_n_6182_de_30_12_1998.pdf',
    fonte: 'OFICIAL',
};
const SO_EM_PROCEDIMENTO_FISCAL = (0, regras_1.semPrevisao)('No Pará, a multa pelo atraso na abertura do inventário depende de procedimento fiscal (Lei nº 5.529/1989, art. 18) e por isso não entra na conta.');
const PERGUNTA = 'No Pará, a multa por abrir o inventário fora do prazo (Lei nº 5.529/1989, art. 18, I) só é cobrada em procedimento fiscal, como diz o caput, ou também de quem paga por conta própria?';
exports.PA = {
    consultadaEm: '2026-12-31',
    aberturaDoInventario: [
        {
            ...LEI_5529,
            desde: '2001-12-28',
            artigo: 'art. 18, I',
            regra: SO_EM_PROCEDIMENTO_FISCAL,
            controversia: {
                texto: 'No Pará, o inventário aberto depois de 30 dias do óbito tinha multa de 5% do imposto, "apurada mediante procedimento fiscal". O cálculo não a cobra de quem paga por conta própria; a outra leitura cobra.',
                outraRegra: (0, regras_1.multaPercentual)({ dias: 30 }, { percentual: 5 }),
                pergunta: PERGUNTA,
            },
        },
        {
            // A Lei nº 8.868, publicada em 12/06/2019, entrou em vigor 90 dias depois.
            ...LEI_5529_DE_2019,
            desde: '2019-09-10',
            artigo: 'art. 18, I',
            regra: SO_EM_PROCEDIMENTO_FISCAL,
            controversia: {
                texto: 'No Pará, o inventário aberto depois de dois meses do óbito tem multa fixa de 300 UPF-PA, "apurada mediante procedimento fiscal". O cálculo não a cobra de quem paga por conta própria; a outra leitura cobra.',
                outraRegra: { tipo: 'MULTA_POR_ATRASO', prazo: { meses: 2 }, penalidade: { forma: 'VALOR_FIXO', unidadesFiscais: 300 } },
                pergunta: PERGUNTA,
            },
        },
    ],
    multaDeMora: [
        { ...LEI_6182, desde: '2000-01-01', artigo: 'art. 6º, I', regra: { ...(0, regras_1.moraPorDia)(0.1, 36), sobreValorCorrigidoPor: 'UPF-PA' } },
        {
            ...LEI_6182,
            norma: 'Lei/PA nº 6.182/1998, redação da Lei nº 9.259/2021',
            desde: '2021-04-15',
            artigo: 'art. 6º, I',
            regra: (0, regras_1.moraPorDia)(0.1, 12),
        },
    ],
    jurosDeMora: [
        {
            ...LEI_6182,
            desde: '2000-01-01',
            artigo: 'art. 6º, II e III, redação anterior',
            regra: (0, regras_1.naoCalculada)('DEPENDE_DE_INDICE', 'até 2021 o Pará cobrava 1% ao mês mais a correção pela UPF-PA, que o sistema não calcula'),
        },
        {
            // A Lei nº 9.389 é de 16/12/2021: janeiro de 2022 é o primeiro mês inteiro sob ela.
            ...LEI_6182,
            norma: 'Lei/PA nº 6.182/1998, redação da Lei nº 9.389/2021',
            desde: '2022-01-01',
            artigo: 'art. 6º, III',
            regra: {
                ...regras_1.SELIC_MAIS_UM_NO_PAGAMENTO,
                noMesDoVencimento: 1,
                soSeRestarDiaNoMesDoVencimento: true,
                pagoNoMesDoVencimento: 1,
            },
            controversia: {
                texto: 'No Pará, a lei cobra a SELIC por mês e 1% por "fração de mês", desde o dia em que o imposto deveria ser pago. O cálculo cobra 1% pelo resto do mês do vencimento e 1% no do pagamento; a outra leitura cobra 1% só no do pagamento.',
                outraRegra: regras_1.SELIC_MAIS_UM_NO_PAGAMENTO,
                pergunta: 'No Pará, o resto do mês em que o ITCD venceu conta como fração, com 1% de juros (Lei nº 6.182/1998, art. 6º, III, "b")?',
            },
        },
    ],
    prazoDePagamento: [
        { ...LEI_5529, desde: '2001-12-28', artigo: 'art. 6º, II', texto: '5 dias da homologação do cálculo.' },
        { ...LEI_5529_DE_2019, desde: '2019-09-10', artigo: 'art. 6º, II', texto: '15 dias da homologação do cálculo.' },
    ],
    outrasPenalidades: [
        'Abertura do inventário depois de dois meses do óbito, apurada em procedimento fiscal: 300 UPF-PA (Lei nº 5.529/1989, art. 18, I).',
        'Falta de recolhimento apurada em procedimento fiscal: 10% do imposto (art. 18, II).',
    ],
};

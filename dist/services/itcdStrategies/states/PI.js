"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PI = void 0;
const tabelas_1 = require("../tabelas");
// O art. 8º, § 3º, usa a UFR-PI da data da avaliação, que o caso não informa; aqui vale a do óbito.
const LEI_4261 = {
    url: 'https://portaldalegislacao.sefaz.pi.gov.br/Arquivos/ARQUIVOS_CHRONUS/ARQUIVO_PRINCIPAL_LEGISLACAO/2082/Lei_n_4.261_1989.pdf',
    fonte: 'OFICIAL',
    consultadaEm: '2026-12-30',
};
const DIVIDAS_ATE_2025 = {
    abate: 'controvertido',
    fonte: 'Lei/PI nº 4.261/1989, redação até 21/12/2025: o art. 9º, § 5º, proibia abater dívidas, e o art. 15, § 1º, mandava deduzir as do espólio',
};
const doacaoAte2025 = {
    ...(0, tabelas_1.aliquotaUnica)(0.04, 'art. 15, II'),
    isencao: { limite: 1000, emUnidadeFiscal: true, medidaPor: 'QUINHAO', efeito: 'SO_ATE_O_LIMITE', artigo: 'art. 8º, II, "a"' },
};
const faixasDesde2025 = (0, tabelas_1.emFaixas)([10000, 0.02], [150000, 0.04], [Infinity, 0.06]);
exports.PI = {
    tabelas: [
        {
            ...LEI_4261,
            desde: '2023-11-17',
            norma: 'Lei/PI nº 4.261/1989, redação da Lei nº 6.744/2015',
            causaMortis: {
                metodo: 'FAIXA_A_FAIXA',
                emUnidadeFiscal: true,
                faixas: (0, tabelas_1.emFaixas)([20000, 0.02], [500000, 0.04], [Infinity, 0.06]),
                faixaPor: 'TOTAL',
                isencao: { limite: 5000, medidaPor: 'QUINHAO', efeito: 'SO_ATE_O_LIMITE', artigo: 'art. 8º, I, "c"' },
                artigos: 'art. 15, I e §§ 1º e 2º',
            },
            doacao: doacaoAte2025,
            dividas: DIVIDAS_ATE_2025,
        },
        {
            ...LEI_4261,
            desde: '2025-04-01',
            norma: 'Lei/PI nº 4.261/1989, redação da Lei nº 8.558/2024',
            causaMortis: {
                metodo: 'FAIXA_A_FAIXA',
                emUnidadeFiscal: true,
                faixas: faixasDesde2025,
                faixaPor: 'TOTAL',
                isencao: { limite: 15000, medidaPor: 'TOTAL', efeito: 'SO_ATE_O_LIMITE', artigo: 'art. 8º, I, "c"' },
                artigos: 'art. 15, I e §§ 1º e 2º',
            },
            doacao: doacaoAte2025,
            dividas: DIVIDAS_ATE_2025,
        },
        {
            ...LEI_4261,
            desde: '2025-12-22',
            norma: 'Lei/PI nº 4.261/1989, redação da Lei nº 8.558/2024 e da Lei Complementar nº 327/2025',
            causaMortis: {
                metodo: 'FAIXA_A_FAIXA',
                emUnidadeFiscal: true,
                faixas: faixasDesde2025,
                isencao: { limite: 15000, medidaPor: 'TOTAL', efeito: 'SO_ATE_O_LIMITE', artigo: 'art. 8º, I, "c"' },
                artigos: 'art. 15, I e §§ 1º e 2º',
            },
            doacao: {
                metodo: 'FAIXA_A_FAIXA',
                emUnidadeFiscal: true,
                faixas: (0, tabelas_1.emFaixas)([10000, 0.02], [Infinity, 0.04]),
                isencao: { limite: 3000, medidaPor: 'QUINHAO', efeito: 'SO_ATE_O_LIMITE', artigo: 'art. 8º, II, "a"' },
                artigos: 'art. 15, II e §§ 1º e 2º',
            },
        },
    ],
    dividas: { abate: true, fonte: 'Lei/PI nº 4.261/1989, art. 9º, § 5º, redação da Lei Complementar nº 327/2025' },
    fonteQuinhao: 'Lei/PI nº 4.261/1989, art. 15, § 2º',
    naoAplicado: [
        'UFR-PI da data da avaliação do bem, em vez da data do óbito (art. 8º, § 3º).',
        'Dispensa do imposto de até 50 UFR-PI por contribuinte (art. 40).',
        'Isenções do único imóvel e das verbas trabalhistas (art. 8º, I).',
    ],
};

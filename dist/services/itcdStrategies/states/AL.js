"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AL = void 0;
const tabelas_1 = require("../tabelas");
// Texto compilado do CTE/AL no portal da SEFAZ-AL. O art. 163, I, põe o fato gerador da herança no
// último dia do mês seguinte ao óbito; aqui a tabela segue a data do óbito (abertura da sucessão).
const CTE_AL = {
    url: 'https://gcs2.sefaz.al.gov.br/sfz-gcs-api/api/documentos/visualizarDocumento?acess=1&key=xJSGC3TyDuQ%253D',
    fonte: 'OFICIAL',
    consultadaEm: '2026-12-30',
};
const RESSALVA_DA_PARCELA = 'o art. 168 fala em "parcela da base de cálculo", e o cálculo aplica a alíquota da faixa sobre o valor inteiro. ' +
    'Faixa a faixa, como manda a Lei Complementar federal nº 227/2026, art. 156, § 2º, o imposto seria menor.';
const herancaDesde2025 = {
    metodo: 'SOBRE_O_TOTAL',
    faixas: (0, tabelas_1.emFaixas)([1000000, 0.04], [10000000, 0.06], [Infinity, 0.08]),
    ressalvaDoMetodo: RESSALVA_DA_PARCELA,
    artigos: 'art. 168, I',
};
const doacaoDesde2025 = {
    metodo: 'SOBRE_O_TOTAL',
    faixas: (0, tabelas_1.emFaixas)([50000, 0.01], [100000, 0.015], [Infinity, 0.02]),
    ressalvaDoMetodo: RESSALVA_DA_PARCELA,
    artigos: 'art. 168, II',
};
const porParentesco = (0, tabelas_1.aliquotaUnica)(0.02, 'art. 168, I');
const ATE_MARCO_DE_2017 = {
    ...CTE_AL,
    causaMortis: porParentesco,
    emRevisao: 'até 30/03/2017 (herança) e 31/12/2016 (doação) a alíquota dependia do parentesco: 2% para parentes consanguíneos até o 2º grau (filhos, pais, netos, avós e irmãos) ' +
        'e 4% para os demais. O cálculo usa 2%; para cônjuge, sobrinhos, tios e não parentes, o imposto é o dobro',
};
exports.AL = {
    tabelas: [
        {
            // Eficácia no 30º dia da publicação, de 12/06/1989 (art. 197).
            ...ATE_MARCO_DE_2017,
            desde: '1989-07-12',
            norma: 'Lei/AL nº 5.077/1989, redação original',
            doacao: porParentesco,
        },
        {
            // Os 4%, antes dos "demais graus de parentesco", passaram a valer para as "demais hipóteses".
            ...ATE_MARCO_DE_2017,
            desde: '2004-01-01',
            norma: 'Lei/AL nº 5.077/1989, redação da Lei nº 6.374/2003',
            doacao: porParentesco,
        },
        {
            // A Lei nº 7.861/2016 vale desde 1º/01/2017 na doação; na herança, que subiu, só depois de 90 dias.
            ...ATE_MARCO_DE_2017,
            desde: '2017-01-01',
            norma: 'Lei/AL nº 5.077/1989, redação da Lei nº 6.374/2003 na herança e da Lei nº 7.861/2016 na doação',
            doacao: (0, tabelas_1.aliquotaUnica)(0.02, 'art. 168, II'),
        },
        {
            ...CTE_AL,
            desde: '2017-03-31',
            norma: 'Lei/AL nº 5.077/1989, redação da Lei nº 7.861/2016',
            causaMortis: (0, tabelas_1.aliquotaUnica)(0.04, 'art. 168'),
            doacao: (0, tabelas_1.aliquotaUnica)(0.02, 'art. 168'),
        },
        {
            ...CTE_AL,
            desde: '2025-04-01',
            norma: 'Lei/AL nº 5.077/1989, redação da Lei nº 9.440/2024',
            causaMortis: herancaDesde2025,
            doacao: doacaoDesde2025,
        },
        {
            ...CTE_AL,
            desde: '2026-11-10',
            norma: 'Lei/AL nº 5.077/1989, redação das Leis nº 9.440/2024 e nº 10.091/2026',
            causaMortis: {
                ...herancaDesde2025,
                isencao: { limite: 4000, emUnidadeFiscal: true, medidaPor: 'TOTAL', efeito: 'SO_ATE_O_LIMITE', artigo: 'art. 166, VIII' },
            },
            doacao: doacaoDesde2025,
        },
    ],
    dividas: { abate: 'controvertido', fonte: 'Lei/AL nº 5.077/1989, art. 167, e Decreto nº 10.306/2011, art. 8º: não mandam abater nem proíbem' },
    fonteQuinhao: 'Lei/AL nº 5.077/1989, art. 164',
    naoAplicado: [
        'Alíquota de 1% para fatos geradores até 30/09/2026, pagos à vista até 30/12/2026 (art. 168, § 2º).',
        'Desconto de 5% no pagamento em até 90 dias do óbito (Decreto nº 10.306/2011, art. 30, § 2º).',
        'Soma das doações entre as mesmas pessoas nos últimos 12 meses (art. 168, § 1º, I).',
    ],
};

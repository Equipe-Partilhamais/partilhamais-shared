"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MA = void 0;
const tabelas_1 = require("../tabelas");
const LEI_7799 = {
    url: 'https://portal.sefaz.ma.gov.br/sgc/api/portal/arquivos/public/identificador?identificador=2e774d84-6990-4fd3-bdfb-863829fd3c08',
    fonte: 'OFICIAL',
};
const regraAte2002 = (0, tabelas_1.aliquotaUnica)(0.04, 'art. 7º');
const regraAte2009 = (0, tabelas_1.aliquotaUnica)(0.04, 'art. 110');
const ISENCAO_DA_HERANCA = { limite: 32, emUnidadeFiscal: true, medidaPor: 'TOTAL', efeito: 'SO_ATE_O_LIMITE', artigo: 'art. 107-A, IV' };
const ISENCAO_DA_DOACAO = { limite: 21, emUnidadeFiscal: true, medidaPor: 'QUINHAO', efeito: 'SO_ATE_O_LIMITE', artigo: 'art. 107-A, III' };
const SOMA_DOS_VALORES = {
    comVariosBeneficiarios: true,
    acimaDe: 300000,
    texto: 'o art. 110 escolhe a alíquota pela "soma dos valores venais", sem dizer se é a do quinhão ou a da herança. O cálculo usa o quinhão ' +
        '(arts. 105, § 2º, e 108, § 11); pela herança inteira, o imposto seria maior.',
};
const doacaoDesde2015 = {
    metodo: 'SOBRE_O_TOTAL',
    faixas: (0, tabelas_1.emFaixas)([100000, 0.01], [300000, 0.015], [Infinity, 0.02]),
    isencao: ISENCAO_DA_DOACAO,
    artigos: 'art. 110, I',
};
exports.MA = {
    tabelas: [
        {
            desde: '1989-03-01',
            norma: 'Lei/MA nº 4.912/1988',
            url: 'https://www.normasbrasil.com.br/norma/?id=128792',
            fonte: 'SECUNDARIA',
            consultadaEm: '2026-12-31',
            causaMortis: regraAte2002,
            doacao: regraAte2002,
            dividas: { abate: 'controvertido', fonte: 'Lei/MA nº 4.912/1988: não manda abater nem proíbe' },
        },
        {
            desde: '2003-01-01',
            norma: 'Lei/MA nº 7.799/2002, redação original',
            url: 'http://arquivos.al.ma.leg.br:8080/ged/legislacao/LEI_7799',
            fonte: 'OFICIAL',
            consultadaEm: '2026-12-31',
            causaMortis: regraAte2009,
            doacao: regraAte2009,
        },
        {
            ...LEI_7799,
            desde: '2009-12-10',
            norma: 'Lei/MA nº 7.799/2002, redação da Medida Provisória nº 69/2009 (Lei nº 9.127/2010)',
            consultadaEm: '2026-12-31',
            causaMortis: { ...(0, tabelas_1.aliquotaUnica)(0.04, 'art. 110, II'), isencao: ISENCAO_DA_HERANCA },
            doacao: { ...(0, tabelas_1.aliquotaUnica)(0.02, 'art. 110, I'), isencao: ISENCAO_DA_DOACAO },
        },
        {
            // Lei publicada em 17/07/2015: o que ela reduziu vale desde logo; o aumento, só no exercício seguinte.
            ...LEI_7799,
            desde: '2015-07-17',
            norma: 'Lei/MA nº 7.799/2002, redação da Lei nº 10.283/2015',
            consultadaEm: '2026-12-31',
            causaMortis: {
                metodo: 'SOBRE_O_TOTAL',
                faixas: (0, tabelas_1.emFaixas)([300000, 0.03], [Infinity, 0.04]),
                isencao: ISENCAO_DA_HERANCA,
                ressalvas: [
                    SOMA_DOS_VALORES,
                    {
                        acimaDe: 600000,
                        texto: 'a Lei nº 10.283/2015 criou alíquotas de 5% a 7% acima de R$ 600.000,00 e entrou em vigor na publicação, em 17/07/2015. O cálculo mantém 4% até ' +
                            '31/12/2015, porque o aumento de imposto só vale no exercício seguinte (Constituição, art. 150, III, "b"); com ele, o imposto seria maior.',
                    },
                ],
                artigos: 'art. 110, II',
            },
            doacao: doacaoDesde2015,
        },
        {
            ...LEI_7799,
            desde: '2016-01-01',
            norma: 'Lei/MA nº 7.799/2002, redação da Lei nº 10.283/2015',
            consultadaEm: '2026-12-30',
            causaMortis: {
                metodo: 'SOBRE_O_TOTAL',
                faixas: (0, tabelas_1.emFaixas)([300000, 0.03], [600000, 0.04], [900000, 0.05], [1200000, 0.06], [Infinity, 0.07]),
                isencao: ISENCAO_DA_HERANCA,
                ressalvas: [SOMA_DOS_VALORES],
                artigos: 'art. 110, II',
            },
            doacao: doacaoDesde2015,
        },
    ],
    dividas: { abate: 'controvertido', fonte: 'Lei/MA nº 7.799/2002, arts. 105 a 119-A: não mandam abater nem proíbem' },
    fonteQuinhao: 'Leis/MA nº 4.912/1988, art. 2º, § 2º, e nº 7.799/2002, art. 105, § 2º',
    naoAplicado: [
        'Isenções do único imóvel, da habitação social e do imóvel tombado (art. 107-A).',
        'Soma das doações entre as mesmas pessoas no exercício fiscal (art. 110).',
    ],
};

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TO = void 0;
const tabelas_1 = require("../tabelas");
const ASSEMBLEIA = 'https://www.al.to.leg.br/arquivo';
const LIDA_NA_ASSEMBLEIA = { fonte: 'OFICIAL', consultadaEm: '2026-12-31' };
const isencaoAte = (limite, artigo) => ({
    limite,
    medidaPor: 'QUINHAO',
    efeito: 'SO_ATE_O_LIMITE',
    artigo,
});
const SEM_REGRA_DE_DIVIDAS = {
    abate: 'controvertido',
    fonte: 'a lei do Tocantins só passou a mandar deduzir as dívidas do falecido em 01/01/2016 (Lei nº 3.019/2015)',
};
const regraAte2001 = (isencao) => ({ ...(0, tabelas_1.aliquotaUnica)(0.04, 'art. 76'), isencao });
const regraAte2000 = regraAte2001({ ...isencaoAte(1000, 'art. 73, VI'), emUnidadeFiscal: true });
const regraDe2001 = regraAte2001(isencaoAte(1000, 'art. 73, VI, e Lei nº 1.202/2000, art. 14'));
const regraDe2002a2015 = {
    metodo: 'SOBRE_O_TOTAL',
    faixas: (0, tabelas_1.emFaixas)([20000, 0.02], [100000, 0.03], [Infinity, 0.04]),
    isencao: isencaoAte(1000, 'art. 55, IV'),
    artigos: 'art. 61',
};
const faixas = (0, tabelas_1.emFaixas)([25000, 0], [100000, 0.02], [500000, 0.04], [2000000, 0.06], [Infinity, 0.08]);
exports.TO = {
    tabelas: [
        {
            ...LIDA_NA_ASSEMBLEIA,
            desde: '1997-01-01',
            norma: 'Lei/TO nº 888/1996',
            url: `${ASSEMBLEIA}/7145`,
            causaMortis: regraAte2000,
            doacao: regraAte2000,
            dividas: SEM_REGRA_DE_DIVIDAS,
        },
        {
            ...LIDA_NA_ASSEMBLEIA,
            desde: '2001-01-01',
            norma: 'Lei/TO nº 888/1996, com as quantias em reais da Lei nº 1.202/2000',
            url: `${ASSEMBLEIA}/7145`,
            causaMortis: regraDe2001,
            doacao: regraDe2001,
            dividas: SEM_REGRA_DE_DIVIDAS,
        },
        {
            ...LIDA_NA_ASSEMBLEIA,
            desde: '2002-01-01',
            norma: 'Lei/TO nº 1.287/2001, redação original',
            url: `${ASSEMBLEIA}/68306`,
            causaMortis: regraDe2002a2015,
            doacao: regraDe2002a2015,
            dividas: SEM_REGRA_DE_DIVIDAS,
        },
        {
            desde: '2016-01-01',
            norma: 'Lei/TO nº 1.287/2001, redação da Lei nº 3.019/2015',
            url: `${ASSEMBLEIA}/68306`,
            fonte: 'OFICIAL',
            consultadaEm: '2026-12-30',
            causaMortis: {
                metodo: 'SOBRE_O_TOTAL',
                faixas,
                isencao: isencaoAte(25000, 'art. 55, I'),
                ressalvas: [
                    {
                        comVariosBeneficiarios: true,
                        acimaDe: 100000,
                        texto: 'o art. 61, § 1º, escolhe a alíquota pelo "valor total dos bens e direitos tributáveis por este Estado", sem dizer se é o do quinhão ou o da herança. ' +
                            'O cálculo usa o quinhão; pela herança inteira, o imposto seria maior.',
                    },
                ],
                artigos: 'art. 61',
            },
            doacao: {
                metodo: 'SOBRE_O_TOTAL',
                faixas,
                isencao: isencaoAte(1000, 'art. 55, IV'),
                ressalvas: [
                    {
                        sobreValorIsento: true,
                        acimaDe: 1000,
                        ate: 25000,
                        texto: 'a doação acima de R$ 1.000,00 e até R$ 25.000,00 não é isenta (art. 55, IV), mas o art. 61 não lhe dá alíquota. O cálculo não cobra imposto.',
                    },
                ],
                artigos: 'art. 61',
            },
        },
    ],
    dividas: { abate: true, fonte: 'Lei/TO nº 1.287/2001, art. 60, § 9º' },
    naoAplicado: [
        'Soma das doações entre as mesmas pessoas em cinco anos (art. 60, § 8º).',
        'Até 2015, isenção do único imóvel de moradia ou de sustento da família (Lei nº 888/1996, art. 73, V, e Lei nº 1.287/2001, art. 55, I).',
    ],
};

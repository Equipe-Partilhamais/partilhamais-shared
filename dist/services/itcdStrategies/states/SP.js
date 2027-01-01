"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SP = void 0;
const tabelas_1 = require("../tabelas");
// A Lei nº 9.591/1966 só alcançava imóveis e direitos sobre eles; o imposto sobre móveis nasceu com a Lei nº 10.705/2000.
const regraAte2000 = {
    ...(0, tabelas_1.aliquotaUnica)(0.04, 'art. 11, III'),
    regraDosMoveis: (0, tabelas_1.aliquotaUnica)(0, 'art. 1º'),
};
const regraDe2001 = {
    metodo: 'FAIXA_A_FAIXA',
    emUnidadeFiscal: true,
    faixas: (0, tabelas_1.emFaixas)([12000, 0.025], [Infinity, 0.04]),
    artigos: 'art. 16 e parágrafo único',
};
exports.SP = {
    tabelas: [
        {
            desde: '1982-01-01',
            norma: 'Lei/SP nº 9.591/1966, redação da Lei nº 3.199/1981',
            url: 'https://www.al.sp.gov.br/repositorio/legislacao/lei/1981/compilacao-lei-3199-23.12.1981.html',
            fonte: 'OFICIAL',
            consultadaEm: '2026-12-31',
            causaMortis: regraAte2000,
            doacao: regraAte2000,
            dividas: { abate: false, fonte: 'Lei/SP nº 9.591/1966, art. 21' },
            emRevisao: 'até 31/12/2000 a Lei nº 9.591/1966, art. 1º, só cobrava o imposto de imóveis e de direitos sobre eles, e o cálculo da herança não separa os bens móveis. ' +
                'O valor só serve se todos os bens herdados forem imóveis; havendo dinheiro, veículos ou quotas, o imposto é menor',
        },
        {
            desde: '2001-01-01',
            norma: 'Lei/SP nº 10.705/2000, redação original',
            url: 'https://www.al.sp.gov.br/repositorio/legislacao/lei/2000/lei-10705-28.12.2000.html',
            fonte: 'OFICIAL',
            consultadaEm: '2026-12-31',
            // O Decreto nº 45.837/2001, arts. 6º, § 1º, e 25, § 2º, reparte a isenção pelos quinhões e a desconta antes das faixas.
            causaMortis: {
                ...regraDe2001,
                isencao: { limite: 7500, medidaPor: 'TOTAL', efeito: 'DEDUZ_DA_BASE', artigo: 'art. 6º, I, "a", e parágrafo único' },
            },
            doacao: {
                ...regraDe2001,
                isencao: { limite: 2500, medidaPor: 'QUINHAO', efeito: 'DEDUZ_DA_BASE', artigo: 'art. 6º, II, "a", e parágrafo único' },
            },
            dividas: { abate: false, fonte: 'Lei/SP nº 10.705/2000, art. 12, e Decreto nº 45.837/2001, art. 13' },
        },
        {
            desde: '2002-01-01',
            norma: 'Lei/SP nº 10.705/2000, redação da Lei nº 10.992/2001',
            url: 'https://legislacao.fazenda.sp.gov.br/Paginas/Lei10705.aspx',
            fonte: 'OFICIAL',
            consultadaEm: '2026-12-30',
            causaMortis: (0, tabelas_1.aliquotaUnica)(0.04, 'art. 16'),
            doacao: {
                ...(0, tabelas_1.aliquotaUnica)(0.04, 'art. 16'),
                isencao: { limite: 2500, emUnidadeFiscal: true, medidaPor: 'QUINHAO', efeito: 'SO_ATE_O_LIMITE', artigo: 'art. 6º, II, "a"' },
            },
        },
    ],
    dividas: { abate: false, fonte: 'Lei/SP nº 10.705/2000, art. 12, e Decreto nº 46.655/2002, art. 14' },
    fonteQuinhao: 'Lei/SP nº 10.705/2000, art. 2º, § 1º',
    naoAplicado: [
        'Desconto de 5% no pagamento em até 90 dias do óbito (Decreto nº 46.655/2002, art. 31, § 1º, 2).',
        'Isenções da residência da família, do único imóvel e dos depósitos de até 1.000 UFESP (art. 6º, I).',
        'Soma das doações entre as mesmas pessoas no ano civil (art. 9º, § 3º).',
    ],
};

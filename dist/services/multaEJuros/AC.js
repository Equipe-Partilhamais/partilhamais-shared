"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AC = void 0;
const regras_1 = require("./regras");
const SEFAZ_ACRE = 'https://sefaz.ac.gov.br/2021/?p=';
const LC_373 = { norma: 'Lei Complementar/AC nº 373/2020', url: `${SEFAZ_ACRE}5118`, fonte: 'OFICIAL' };
const LC_271 = { norma: 'Lei Complementar/AC nº 271/2013', url: `${SEFAZ_ACRE}12300`, fonte: 'OFICIAL' };
const LC_112 = { norma: 'Lei Complementar/AC nº 112/2002', url: `${SEFAZ_ACRE}12249`, fonte: 'OFICIAL' };
const PORTARIA_338 = { norma: 'Portaria SEFAZ/AC nº 338/2025', url: `${SEFAZ_ACRE}22744`, fonte: 'OFICIAL' };
const PERCENTUAL_NAO_LOCALIZADO = (0, regras_1.naoCalculada)('NAO_LOCALIZADA', 'a Lei Complementar/AC nº 373/2020 manda cobrar multa e juros de mora sem dizer o percentual, e a norma que o fixava de 14/03/2021 a 30/06/2025 não foi localizada');
const upfDoAcre = (ano, value, decreto, pagina) => ({
    vigenciaInicio: `${ano}-01-01`,
    vigenciaFim: `${ano}-12-31`,
    value,
    source: `Decreto/AC nº ${decreto}: ${SEFAZ_ACRE}${pagina}`,
    conferida: false,
});
exports.AC = {
    consultadaEm: '2026-12-31',
    aberturaDoInventario: [
        { ...LC_112, desde: '2003-01-01', artigo: 'arts. 12 e 18', regra: (0, regras_1.semPrevisao)('A lei da época não multava o atraso na abertura do inventário.') },
        { ...LC_271, desde: '2014-01-01', artigo: 'arts. 18 e 27', regra: (0, regras_1.semPrevisao)('A lei da época não multava o atraso na abertura do inventário.') },
        {
            ...LC_373,
            desde: '2021-03-14',
            artigo: 'arts. 31 e 43, I',
            regra: { tipo: 'MULTA_POR_ATRASO', prazo: { dias: 180 }, penalidade: { forma: 'VALOR_FIXO', unidadesFiscais: 200 } },
        },
    ],
    declaracao: [
        { ...LC_112, desde: '2003-01-01', artigo: 'art. 18', regra: (0, regras_1.semPrevisao)('A lei da época não multava o atraso na declaração.') },
        {
            ...LC_373,
            desde: '2021-03-14',
            artigo: 'arts. 32, § 4º, e 43, II',
            regra: {
                tipo: 'MULTA_POR_ATRASO',
                prazo: { dias: 90 },
                prazoContadoDoProcesso: ['JUDICIAL'],
                penalidade: { forma: 'VALOR_FIXO', unidadesFiscais: 140 },
            },
        },
        {
            // A portaria restringe a multa ao inventário judicial, embora a lei também fixe prazo para a escritura.
            ...PORTARIA_338,
            desde: '2025-07-01',
            artigo: 'art. 41 e § 1º',
            regra: {
                tipo: 'MULTA_POR_ATRASO',
                prazo: { dias: 90 },
                vias: ['JUDICIAL'],
                prazoContadoDoProcesso: ['JUDICIAL'],
                penalidade: { forma: 'VALOR_FIXO', unidadesFiscais: 140 },
            },
        },
    ],
    multaDeMora: [
        { ...LC_112, desde: '2003-01-01', artigo: 'art. 18, I', regra: (0, regras_1.moraPorDia)(0.11, 10) },
        { ...LC_271, desde: '2014-01-01', artigo: 'art. 27, I', regra: (0, regras_1.moraPorDia)(0.11, 20) },
        { ...LC_373, desde: '2021-03-14', artigo: 'art. 40, § 7º', regra: PERCENTUAL_NAO_LOCALIZADO },
        {
            ...PORTARIA_338,
            desde: '2025-07-01',
            artigo: 'art. 44, § 1º',
            regra: (0, regras_1.moraPorDia)(0.33, 30),
            ressalvas: [{ texto: 'No Acre, o percentual e o teto de 30% da multa de mora estão só em portaria; a lei complementar não os fixa.' }],
        },
    ],
    jurosDeMora: [
        { ...LC_112, desde: '2003-01-01', artigo: 'art. 18', regra: regras_1.SELIC_MAIS_UM_NO_PAGAMENTO },
        { ...LC_271, desde: '2014-01-01', artigo: 'art. 27', regra: regras_1.SELIC_MAIS_UM_NO_PAGAMENTO },
        { ...LC_373, desde: '2021-03-14', artigo: 'art. 40, § 7º', regra: PERCENTUAL_NAO_LOCALIZADO },
        { ...PORTARIA_338, desde: '2025-07-01', artigo: 'art. 44, §§ 2º e 3º', regra: regras_1.SELIC_MAIS_UM_NO_PAGAMENTO },
    ],
    prazoDePagamento: [
        { ...LC_112, desde: '2003-01-01', artigo: 'art. 12', texto: '30 dias da decisão que homologa o cálculo ou do despacho que manda pagar.' },
        {
            ...LC_271,
            desde: '2014-01-01',
            artigo: 'art. 18',
            texto: '180 dias da abertura da sucessão, com suspensão enquanto a Fazenda espera informações pedidas.',
            contadoDoObito: { prazo: { dias: 180 }, vencimentoNasVias: ['JUDICIAL', 'EXTRAJUDICIAL'] },
        },
        { ...LC_373, desde: '2021-03-14', artigo: 'art. 40, I', texto: '30 dias da notificação da Fazenda (dias úteis, segundo a Portaria nº 338/2025, art. 46, § 6º).' },
    ],
    outrasPenalidades: [
        'Omissão ou erro na declaração que reduza o imposto: 20% do imposto não pago, ou 100% se houver fraude (LC nº 373/2020, art. 43, VII).',
    ],
    unidadeFiscal: {
        nome: 'UPF/AC',
        // Faltam 2021 e 2027: os decretos não foram localizados no site da SEFAZ em 31/12/2026.
        valores: [
            upfDoAcre(2022, 11.72, '10.903/2021', 8721),
            upfDoAcre(2023, 12.42, '11.158/2022', 11493),
            upfDoAcre(2024, 13, '11.392/2024', 18937),
            upfDoAcre(2025, 13.63, '11.614/2024', 21444),
            upfDoAcre(2026, 14.24, '11.807/2025', 23205),
        ],
    },
};

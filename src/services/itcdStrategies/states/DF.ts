import { emFaixas, LeiItcdUf, TabelaItcd } from '../tabelas';

/** Os limites são corrigidos todo ano pelo INPC (LC/DF nº 435/2001) e publicados em ato declaratório. */
const tabelaDoAno = (
    ano: number,
    [primeiroLimite, segundoLimite, limiteDaIsencao]: [number, number, number],
    ato: string,
    url: string
): TabelaItcd => {
    const regra = {
        metodo: 'FAIXA_A_FAIXA' as const,
        faixas: emFaixas([primeiroLimite, 0.04], [segundoLimite, 0.05], [Infinity, 0.06]),
        artigos: 'art. 9º',
    };
    return {
        desde: `${ano}-01-01`,
        norma: `Lei/DF nº 3.804/2006, redação da Lei nº 5.549/2015, com os limites do ${ato}`,
        url,
        fonte: 'OFICIAL',
        consultadaEm: '2026-12-30',
        causaMortis: {
            ...regra,
            isencao: { limite: limiteDaIsencao, medidaPor: 'QUINHAO', efeito: 'SO_ATE_O_LIMITE', artigo: 'Lei/DF nº 6.466/2019, art. 6º, V' },
            ressalvas: [
                {
                    sobreValorIsento: true,
                    comVariosBeneficiarios: true,
                    acimaDe: limiteDaIsencao,
                    texto:
                        'a isenção da Lei nº 6.466/2019, art. 6º, V, fala em "patrimônio transmitido pelo de cujus", e o § 5º, em patrimônio transmitido "ao herdeiro". ' +
                        'O cálculo compara o limite com o quinhão; comparado com a herança inteira, haveria imposto.',
                },
            ],
        },
        doacao: regra,
    };
};

const SINJ = 'https://www.sinj.df.gov.br/sinj/Norma';
const ATO_DE_2025 = `${SINJ}/f240766a60394ab39e3945edaebe4280/seec_sefaz_surec_atd_38_2024.html`;

export const DF: LeiItcdUf = {
    tabelas: [
        // O ato de 2025 publica, ao lado dos novos, os limites de 2024.
        tabelaDoAno(2024, [1_505_451.10, 3_010_902.20, 161_213.19], 'Ato Declaratório SUREC nº 38/2024 (valores de 2024)', ATO_DE_2025),
        tabelaDoAno(2025, [1_578_314.94, 3_156_629.87, 169_015.91], 'Ato Declaratório SUREC nº 38/2024', ATO_DE_2025),
        tabelaDoAno(2026, [1_644_288.50, 3_288_577.00, 176_080.78], 'Ato Declaratório SUREC nº 25/2025', `${SINJ}/5d5a001e8f024029983a75abc5159ee9/seec_surec_atd_25_2025.html`),
        tabelaDoAno(2027, [1_724_694.21, 3_449_388.42, 184_691.13], 'Ato Declaratório SERT nº 4/2026', `${SINJ}/eb7a16b691b74ad1b323338231d49f8b/seec_sert_atd_4_2026.html`),
    ],
    dividas: { abate: true, fonte: 'Lei/DF nº 3.804/2006, art. 7º, I' },
    fonteQuinhao: 'Lei/DF nº 3.804/2006, art. 9º, § 1º',
    naoAplicado: [
        'Correção da base de cálculo pelo INPC até o vencimento (art. 8º).',
        'Soma das doações entre as mesmas pessoas nos últimos 12 meses (art. 9º, § 2º).',
    ],
};

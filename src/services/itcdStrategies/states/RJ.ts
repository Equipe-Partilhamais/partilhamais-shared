import { emFaixas, LeiItcdUf, RegraItcd } from '../tabelas';

const regra: RegraItcd = {
    metodo: 'SOBRE_O_TOTAL',
    emUnidadeFiscal: true,
    faixas: emFaixas([70_000, 0.04], [100_000, 0.045], [200_000, 0.05], [300_000, 0.06], [400_000, 0.07], [Infinity, 0.08]),
    artigos: 'art. 26',
};

export const RJ: LeiItcdUf = {
    tabelas: [
        {
            // Início fixado pela Resolução SEFAZ-RJ nº 182/2017, art. 24, IV.
            desde: '2018-02-16',
            norma: 'Lei/RJ nº 7.174/2015, redação da Lei nº 7.786/2017',
            url: 'http://www3.alerj.rj.gov.br/lotus_notes/default.asp?id=53&url=L2NvbnRsZWkubnNmL2M4YWEwOTAwMDI1ZmVlZjYwMzI1NjRlYzAwNjBkZmZmLzM4YzZkNDA1ZGQ1Yzg5ZmQ4MzI1N2YxZjAwNmRlYjY1P09wZW5Eb2N1bWVudA==',
            fonte: 'OFICIAL',
            consultadaEm: '2026-12-30',
            causaMortis: {
                ...regra,
                isencao: { limite: 13_000, medidaPor: 'TOTAL', efeito: 'SO_ATE_O_LIMITE', artigo: 'art. 8º, VII' },
                ressalvas: [
                    {
                        comVariosBeneficiarios: true,
                        acimaDe: 70_000,
                        texto:
                            'o art. 26 escolhe a alíquota pela "totalidade dos bens e direitos transmitidos", e o art. 2º, parágrafo único, trata cada herdeiro como um fato gerador. ' +
                            'O cálculo usa o quinhão; pela herança inteira, o imposto seria maior.',
                    },
                ],
            },
            doacao: {
                ...regra,
                ressalvas: [
                    {
                        ate: 11_250,
                        texto: 'a doação em dinheiro de até 11.250 UFIR-RJ por ano e por donatário é isenta (art. 8º, VIII). O cálculo não aplica a isenção.',
                    },
                ],
            },
        },
    ],
    dividas: { abate: true, fonte: 'Lei/RJ nº 7.174/2015, art. 14, § 2º' },
    fonteQuinhao: 'Lei/RJ nº 7.174/2015, art. 2º, parágrafo único',
    naoAplicado: [
        'Isenção dos imóveis residenciais herdados por pessoa física, somados até 60.000 UFIR-RJ (art. 8º, XI).',
        'Dispensa da guia de até 20 UFIR-RJ (art. 8º, § 2º).',
    ],
};

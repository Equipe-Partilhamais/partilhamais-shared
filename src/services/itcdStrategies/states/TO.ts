import { emFaixas, LeiItcdUf } from '../tabelas';

const faixas = emFaixas([25_000, 0], [100_000, 0.02], [500_000, 0.04], [2_000_000, 0.06], [Infinity, 0.08]);

export const TO: LeiItcdUf = {
    tabelas: [
        {
            desde: '2016-01-01',
            norma: 'Lei/TO nº 1.287/2001, redação da Lei nº 3.019/2015',
            url: 'https://www.al.to.leg.br/arquivo/68306',
            fonte: 'OFICIAL',
            consultadaEm: '2026-12-30',
            causaMortis: {
                metodo: 'SOBRE_O_TOTAL',
                faixas,
                isencao: { limite: 25_000, medidaPor: 'QUINHAO', efeito: 'SO_ATE_O_LIMITE', artigo: 'art. 55, I' },
                ressalvas: [
                    {
                        comVariosBeneficiarios: true,
                        acimaDe: 100_000,
                        texto:
                            'o art. 61, § 1º, escolhe a alíquota pelo "valor total dos bens e direitos tributáveis por este Estado", sem dizer se é o do quinhão ou o da herança. ' +
                            'O cálculo usa o quinhão; pela herança inteira, o imposto seria maior.',
                    },
                ],
                artigos: 'art. 61',
            },
            doacao: {
                metodo: 'SOBRE_O_TOTAL',
                faixas,
                isencao: { limite: 1_000, medidaPor: 'QUINHAO', efeito: 'SO_ATE_O_LIMITE', artigo: 'art. 55, IV' },
                ressalvas: [
                    {
                        sobreValorIsento: true,
                        acimaDe: 1_000,
                        ate: 25_000,
                        texto:
                            'a doação acima de R$ 1.000,00 e até R$ 25.000,00 não é isenta (art. 55, IV), mas o art. 61 não lhe dá alíquota. O cálculo não cobra imposto.',
                    },
                ],
                artigos: 'art. 61',
            },
        },
    ],
    dividas: { abate: true, fonte: 'Lei/TO nº 1.287/2001, art. 60, § 9º' },
    naoAplicado: ['Soma das doações entre as mesmas pessoas em cinco anos (art. 60, § 8º).'],
};

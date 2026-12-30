import { emFaixas, LeiItcdUf, RegraItcd, RessalvaItcd } from '../tabelas';

const TOTALIDADE_DOS_BENS: RessalvaItcd = {
    comVariosBeneficiarios: true,
    acimaDe: 10_000,
    texto:
        'a lei define a alíquota pela "totalidade dos bens e direitos transmitidos", e também trata cada herdeiro como um fato gerador. ' +
        'O cálculo mede a faixa pelo quinhão; medida pelo total da herança, o imposto seria maior.',
};

const faixasDaHeranca = emFaixas([10_000, 0.02], [20_000, 0.04], [40_000, 0.06], [Infinity, 0.08]);

const doacao = (artigos: string): RegraItcd => ({
    metodo: 'FAIXA_A_FAIXA',
    emUnidadeFiscal: true,
    faixas: emFaixas([25_000, 0.02], [150_000, 0.04], [250_000, 0.06], [Infinity, 0.08]),
    artigos,
});

const herancaDesde2027 = (ressalvas: readonly RessalvaItcd[]): RegraItcd => ({
    metodo: 'FAIXA_A_FAIXA',
    emUnidadeFiscal: true,
    faixas: faixasDaHeranca,
    isencao: { limite: 7_000, medidaPor: 'QUINHAO', efeito: 'DEDUZ_DA_BASE', deduzAte: 40_000, artigo: 'art. 9º, I, "b", e §§ 1º e 2º' },
    ressalvas: [TOTALIDADE_DOS_BENS, ...ressalvas],
    artigos: 'arts. 25, I, e 26',
});

// O Diário Oficial de 22/12/2026 recusou o acesso: a lei nova foi lida em repositório privado.
const LEI_20075 = {
    norma: 'Lei/CE nº 20.075/2026',
    url: 'https://www.legisweb.com.br/legislacao/?id=506852',
    fonte: 'SECUNDARIA',
    consultadaEm: '2026-12-30',
    dividas: { abate: true, fonte: 'Lei/CE nº 20.075/2026, art. 14, § 6º' },
} as const;

export const CE: LeiItcdUf = {
    tabelas: [
        {
            desde: '2016-01-01',
            norma: 'Lei/CE nº 15.812/2015',
            url: 'https://belt.al.ce.gov.br/index.php/component/k2/item/3589-lei-n-15-812-de-20-07-15-d-o-23-07-15',
            fonte: 'OFICIAL',
            consultadaEm: '2026-12-30',
            causaMortis: {
                metodo: 'FAIXA_A_FAIXA',
                emUnidadeFiscal: true,
                faixas: faixasDaHeranca,
                isencao: { limite: 7_000, medidaPor: 'QUINHAO', efeito: 'DEDUZ_DA_BASE', artigo: 'art. 8º, I, "a", e § 1º' },
                ressalvas: [TOTALIDADE_DOS_BENS],
                artigos: 'arts. 16, I, e 17',
            },
            doacao: doacao('arts. 16, II, e 17'),
        },
        {
            ...LEI_20075,
            desde: '2027-01-01',
            causaMortis: herancaDesde2027([
                {
                    acimaDe: 40_000,
                    texto:
                        'a Lei nº 20.075/2026 tirou a dedução de 7.000 Ufirces de quem chega à faixa de 8%, o que aumenta o imposto. Pela regra dos 90 dias ' +
                        '(Constituição, art. 150, III, "c"), a mudança pode só valer para óbitos a partir de 22/03/2027; o cálculo já não deduz.',
                },
            ]),
            doacao: doacao('arts. 25, II, e 26'),
        },
        {
            ...LEI_20075,
            desde: '2027-03-22',
            causaMortis: herancaDesde2027([
                {
                    acimaDe: 40_000,
                    ate: 47_000,
                    texto:
                        'a dedução de 7.000 Ufirces cai quando o valor chega à faixa de 8%, e a lei não diz se o valor comparado é o quinhão antes ou depois da dedução. ' +
                        'O cálculo compara o quinhão antes dela; na outra leitura, o imposto seria menor.',
                },
            ]),
            doacao: doacao('arts. 25, II, e 26'),
        },
    ],
    dividas: { abate: 'controvertido', fonte: 'Lei/CE nº 15.812/2015 e Decreto nº 32.082/2016: não mandam abater nem proíbem' },
    fonteQuinhao: 'Lei/CE nº 15.812/2015, art. 3º, § 2º, e Lei/CE nº 20.075/2026, art. 5º',
    naoAplicado: [
        'Desde 2027, isenção de até 10.000 Ufirces para herdeiro inscrito no CadÚnico (Lei nº 20.075/2026, art. 9º, I, "a").',
        'Desde 2027, isenção da doação em dinheiro de até 250 Ufirces em 12 meses (art. 9º, III, "a").',
        'Desde 2027, soma das doações entre as mesmas pessoas nos últimos 12 meses (art. 3º, § 5º).',
    ],
};

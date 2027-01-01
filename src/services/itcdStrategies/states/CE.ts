import { emFaixas, LeiItcdUf, RegraItcd, RessalvaItcd } from '../tabelas';

const TOTALIDADE_DOS_BENS: RessalvaItcd = {
    comVariosBeneficiarios: true,
    acimaDe: 10_000,
    texto:
        'a lei define a alíquota pela "totalidade dos bens e direitos transmitidos", e também trata cada herdeiro como um fato gerador. ' +
        'O cálculo mede a faixa pelo quinhão; medida pelo total da herança, o imposto seria maior.',
};

// A Lei nº 11.527/1988 media as faixas em UFECE (1.000 e 3.000). A Lei nº 12.538/1995 trocou a UFECE pela UFIR
// desde 1996, e a Lei nº 13.083/2000 trocou a UFIR pela Ufirce desde 2001.
const UFIR_POR_UFECE = 8.74;
const regraAte2003: RegraItcd = {
    metodo: 'SOBRE_O_TOTAL',
    emUnidadeFiscal: true,
    faixas: emFaixas([1_000 * UFIR_POR_UFECE, 0.04], [3_000 * UFIR_POR_UFECE, 0.06], [Infinity, 0.08]),
    artigos: 'art. 7º',
};

const faixasDaHeranca = emFaixas([10_000, 0.02], [20_000, 0.04], [40_000, 0.06], [Infinity, 0.08]);

const doacao = (artigos: string): RegraItcd => ({
    metodo: 'FAIXA_A_FAIXA',
    emUnidadeFiscal: true,
    faixas: emFaixas([25_000, 0.02], [150_000, 0.04], [250_000, 0.06], [Infinity, 0.08]),
    artigos,
});

export const CE: LeiItcdUf = {
    tabelas: [
        {
            desde: '1996-01-01',
            norma: 'Lei/CE nº 11.527/1988, com a Resolução do Senado nº 9/1992',
            url: 'https://servicos.sefaz.ce.gov.br/internet/itcd/legislacao/Lei_n%C2%B0_11.527,_de_1988.pdf',
            fonte: 'OFICIAL',
            consultadaEm: '2026-12-31',
            causaMortis: regraAte2003,
            doacao: regraAte2003,
            dividas: { abate: 'controvertido', fonte: 'Lei/CE nº 11.527/1988: não manda abater nem proíbe' },
            emRevisao:
                'a lei mede as faixas em UFECE, trocada pela UFIR em 1996. A conversão usada (1 UFECE = 8,74 UFIR) vem de decisão do Conselho de Recursos Tributários de 2000, ' +
                'e não do regulamento, que não foi localizado. A lei também manda usar a unidade da data do pagamento, e o cálculo usa a do fato gerador; e fixa a ' +
                'alíquota pelo limite máximo do Senado, vínculo automático que o STF recusou em lei de outro Estado (RE 213.266)',
        },
        {
            desde: '2004-01-01',
            norma: 'Lei/CE nº 13.417/2003',
            url: 'https://servicos.sefaz.ce.gov.br/internet/itcd/legislacao/Lei_n%C2%BA_13.417,_de_2003.pdf',
            fonte: 'OFICIAL',
            consultadaEm: '2026-12-31',
            causaMortis: {
                metodo: 'FAIXA_A_FAIXA',
                emUnidadeFiscal: true,
                faixas: emFaixas([5_000, 0.02], [15_000, 0.04], [40_000, 0.06], [Infinity, 0.08]),
                isencao: { limite: 3_000, medidaPor: 'TOTAL', efeito: 'SO_ATE_O_LIMITE', artigo: 'art. 6º, I, "c"' },
                ressalvas: [{ ...TOTALIDADE_DOS_BENS, acimaDe: 5_000 }],
                artigos: 'art. 10, "a" e §§ 1º e 2º',
            },
            doacao: {
                metodo: 'FAIXA_A_FAIXA',
                emUnidadeFiscal: true,
                faixas: emFaixas([25_000, 0.02], [Infinity, 0.04]),
                artigos: 'art. 10, "b" e §§ 1º e 2º',
            },
            dividas: { abate: 'controvertido', fonte: 'Lei/CE nº 13.417/2003: não manda abater nem proíbe' },
        },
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
            // O Diário Oficial de 22/12/2026 recusou o acesso: a lei nova foi lida em repositório privado.
            desde: '2027-01-01',
            norma: 'Lei/CE nº 20.075/2026',
            url: 'https://www.legisweb.com.br/legislacao/?id=506852',
            fonte: 'SECUNDARIA',
            consultadaEm: '2026-12-30',
            dividas: { abate: true, fonte: 'Lei/CE nº 20.075/2026, art. 14, § 6º' },
            causaMortis: {
                metodo: 'FAIXA_A_FAIXA',
                emUnidadeFiscal: true,
                faixas: faixasDaHeranca,
                isencao: { limite: 7_000, medidaPor: 'QUINHAO', efeito: 'DEDUZ_DA_BASE', deduzAte: 40_000, artigo: 'art. 9º, I, "b", e §§ 1º e 2º' },
                ressalvas: [
                    TOTALIDADE_DOS_BENS,
                    {
                        acimaDe: 40_000,
                        antesDe: '2027-03-22',
                        texto:
                            'a Lei nº 20.075/2026 tirou a dedução de 7.000 Ufirces de quem chega à faixa de 8%, o que aumenta o imposto. Pela regra dos 90 dias ' +
                            '(Constituição, art. 150, III, "c"), a mudança pode só valer para óbitos a partir de 22/03/2027; o cálculo já não deduz.',
                    },
                    {
                        acimaDe: 40_000,
                        ate: 47_000,
                        texto:
                            'a dedução de 7.000 Ufirces cai quando o valor chega à faixa de 8%, e a lei não diz se o valor comparado é o quinhão antes ou depois da dedução. ' +
                            'O cálculo compara o quinhão antes dela; na outra leitura, o imposto seria menor.',
                    },
                ],
                artigos: 'arts. 25, I, e 26',
            },
            doacao: doacao('arts. 25, II, e 26'),
        },
    ],
    dividas: { abate: 'controvertido', fonte: 'Lei/CE nº 15.812/2015 e Decreto nº 32.082/2016: não mandam abater nem proíbem' },
    fonteQuinhao: 'Leis/CE nº 11.527/1988, art. 2º, § 2º, nº 13.417/2003, art. 2º, § 3º, e nº 15.812/2015, art. 3º, § 2º, e Lei/CE nº 20.075/2026, art. 5º',
    naoAplicado: [
        'Até 2003, isenções por condição pessoal, como a de bens de até 300 UFECE para quem não tem imóvel (Lei nº 11.527/1988, art. 5º).',
        'De 2004 a 2015, isenções do único imóvel e das verbas trabalhistas (Lei nº 13.417/2003, art. 6º, I).',
        'Desde 2027, isenção de até 10.000 Ufirces para herdeiro inscrito no CadÚnico (Lei nº 20.075/2026, art. 9º, I, "a").',
        'Desde 2027, isenção da doação em dinheiro de até 250 Ufirces em 12 meses (art. 9º, III, "a").',
        'Desde 2027, soma das doações entre as mesmas pessoas nos últimos 12 meses (art. 3º, § 5º).',
    ],
};

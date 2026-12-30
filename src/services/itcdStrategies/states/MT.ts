import { emFaixas, LeiItcdUf } from '../tabelas';

export const MT: LeiItcdUf = {
    tabelas: [
        {
            // O compilado da SEFAZ-MT exige captcha: a tabela foi lida no Diário Oficial que a publicou.
            desde: '2017-04-01',
            norma: 'Lei/MT nº 7.850/2002, redação da Lei nº 10.488/2016',
            url: 'https://www.iomat.mt.gov.br/portal/edicoes/download/14711',
            fonte: 'OFICIAL',
            consultadaEm: '2026-12-30',
            causaMortis: {
                metodo: 'FAIXA_A_FAIXA',
                emUnidadeFiscal: true,
                faixas: emFaixas([1_500, 0], [4_000, 0.02], [8_000, 0.04], [16_000, 0.06], [Infinity, 0.08]),
                artigos: 'arts. 6º, I, "a", e 19, I e §§ 3º e 4º',
            },
            doacao: {
                metodo: 'FAIXA_A_FAIXA',
                emUnidadeFiscal: true,
                faixas: emFaixas([500, 0], [1_000, 0.02], [4_000, 0.04], [10_000, 0.06], [Infinity, 0.08]),
                artigos: 'arts. 6º, II, "a", e 19, II e §§ 3º e 4º',
            },
        },
    ],
    dividas: {
        abate: 'controvertido',
        fonte: 'a Lei/MT nº 10.488/2016, art. 4º, revogou a proibição de abater dívidas, e a Lei nº 7.850/2002 não passou a mandar abater',
    },
    fonteQuinhao: 'Lei/MT nº 7.850/2002, art. 19, I',
    naoAplicado: [
        'Dispensa do imposto menor que 1 UPF/MT (art. 19, § 6º).',
        'Soma das doações entre as mesmas pessoas no ano civil (art. 19, § 5º).',
    ],
};

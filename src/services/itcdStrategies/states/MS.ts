import { aliquotaUnica, emFaixas, IsencaoPorValorItcd, LeiItcdUf, MedidaItcd, RegraItcd, RessalvaItcd } from '../tabelas';

const BASE_OFICIAL = 'http://aacpdappls.net.ms.gov.br/appls/legislacao/secoge/govato.nsf/448b683bce4ca84704256c0b00651e9d';
const LEI_1810 = {
    url: `${BASE_OFICIAL}/037448c46af3acaf04256d410048094b?OpenDocument`,
    fonte: 'OFICIAL',
    consultadaEm: '2026-12-31',
} as const;

const isencaoAte = (limite: number, artigo: string, medidaPor: MedidaItcd = 'QUINHAO'): IsencaoPorValorItcd => ({
    limite,
    medidaPor,
    efeito: 'SO_ATE_O_LIMITE',
    artigo,
});

/** Perdão da Lei nº 6.074/2023: `ate` é o valor recebido cujo imposto chega ao débito perdoado. */
const perdaoDosDebitosPequenos = (ate: number, debito: string): RessalvaItcd => ({
    ate,
    texto:
        `a Lei nº 6.074/2023, art. 3º, perdoou o imposto de óbitos e doações ocorridos até 15/06/2023 quando o débito do contribuinte, naquela data, não passava de ${debito}. ` +
        'O cálculo não aplica o perdão.',
});

const ISENCAO_PUBLICADA_EM_2015: RessalvaItcd = {
    ate: 50_000,
    texto:
        'a Lei nº 4.759/2015, publicada em 17/11/2015, isentou as transmissões de até R$ 50.000,00 e, no art. 2º, sujeitou os seus efeitos aos prazos de anterioridade, que só protegem contra aumento. ' +
        'O cálculo só aplica a isenção desde 15/02/2016; se ela valer desde a publicação, não há imposto.',
};

const FATO_GERADOR_NO_MES_SEGUINTE: RessalvaItcd = {
    texto:
        'até 16/12/2021 o art. 123, I, punha o fato gerador da herança no "último dia do mês posterior ao do óbito", já depois do aumento de 15/02/2016. ' +
        'O cálculo usa a alíquota da data do óbito, 4% (Súmula 112 do STF); pelo texto da lei, seria de 6%.',
};

const herancaAte2016 = (...ressalvas: RessalvaItcd[]): RegraItcd => ({
    ...aliquotaUnica(0.04, 'art. 129, I'),
    ressalvas: [perdaoDosDebitosPequenos(150_000, 'R$ 6.000,00'), ...ressalvas],
});

const doacaoAte2016 = (...ressalvas: RessalvaItcd[]): RegraItcd => ({
    ...aliquotaUnica(0.02, 'art. 129, II'),
    isencao: { ...isencaoAte(780, 'art. 126, I'), emUnidadeFiscal: true },
    ressalvas: [perdaoDosDebitosPequenos(150_000, 'R$ 3.000,00'), ...ressalvas],
});

const herancaDe2016a2023 = (isencao: IsencaoPorValorItcd): RegraItcd => ({
    ...aliquotaUnica(0.06, 'art. 129, I'),
    isencao,
    ressalvas: [perdaoDosDebitosPequenos(100_000, 'R$ 6.000,00')],
});

const doacaoDe2016a2023 = (isencao: IsencaoPorValorItcd): RegraItcd => ({
    ...aliquotaUnica(0.03, 'art. 129, II'),
    isencao,
    ressalvas: [perdaoDosDebitosPequenos(100_000, 'R$ 3.000,00')],
});

const REDACAO_ORIGINAL = 'Lei/MS nº 1.810/1997, redação original';

export const MS: LeiItcdUf = {
    tabelas: [
        { ...LEI_1810, desde: '1998-01-01', norma: REDACAO_ORIGINAL, causaMortis: herancaAte2016(), doacao: doacaoAte2016() },
        {
            ...LEI_1810,
            desde: '2015-11-17',
            norma: REDACAO_ORIGINAL,
            causaMortis: herancaAte2016(ISENCAO_PUBLICADA_EM_2015),
            doacao: doacaoAte2016(ISENCAO_PUBLICADA_EM_2015),
        },
        {
            ...LEI_1810,
            desde: '2016-01-01',
            norma: REDACAO_ORIGINAL,
            causaMortis: herancaAte2016(ISENCAO_PUBLICADA_EM_2015, FATO_GERADOR_NO_MES_SEGUINTE),
            doacao: doacaoAte2016(ISENCAO_PUBLICADA_EM_2015),
        },
        {
            // O § 4º media o limite pela transmissão inteira, "independentemente de quantos forem os herdeiros".
            ...LEI_1810,
            desde: '2016-02-15',
            norma: 'Lei/MS nº 1.810/1997, redação da Lei nº 4.759/2015',
            causaMortis: herancaDe2016a2023(isencaoAte(50_000, 'art. 126, III e § 4º', 'TOTAL')),
            doacao: doacaoDe2016a2023(isencaoAte(50_000, 'art. 126, I e § 4º', 'TOTAL')),
        },
        {
            ...LEI_1810,
            desde: '2021-12-17',
            norma: 'Lei/MS nº 1.810/1997, redação das Leis nº 4.759/2015 e nº 5.803/2021',
            causaMortis: herancaDe2016a2023(isencaoAte(50_000, 'art. 126, III e § 4º')),
            doacao: doacaoDe2016a2023(isencaoAte(50_000, 'art. 126, I e § 4º')),
        },
        {
            ...LEI_1810,
            desde: '2023-06-15',
            norma: 'Lei/MS nº 1.810/1997, redação das Leis nº 4.759/2015 e nº 6.074/2023',
            causaMortis: { ...aliquotaUnica(0.06, 'art. 129, I'), isencao: isencaoAte(100_000, 'art. 126, III e § 4º') },
            doacao: { ...aliquotaUnica(0.03, 'art. 129, II'), isencao: isencaoAte(100_000, 'art. 126, I e § 4º') },
        },
        {
            // A anotação da base oficial fala em 1º de janeiro; o art. 5º, II, da lei diz 1º de abril.
            desde: '2027-04-01',
            norma: 'Lei/MS nº 1.810/1997, redação da Lei nº 6.678/2026',
            url: `${BASE_OFICIAL}/251d89f6fcf625cd04258ed000460826?OpenDocument`,
            fonte: 'OFICIAL',
            consultadaEm: '2026-12-30',
            causaMortis: {
                metodo: 'FAIXA_A_FAIXA',
                faixas: emFaixas([50_000, 0.02], [100_000, 0.04], [Infinity, 0.06]),
                isencao: isencaoAte(100_000, 'art. 126, III e § 4º, I'),
                artigos: 'art. 129, §§ 1º e 4º',
            },
            doacao: {
                metodo: 'FAIXA_A_FAIXA',
                faixas: emFaixas([50_000, 0.01], [100_000, 0.02], [Infinity, 0.03]),
                isencao: isencaoAte(100_000, 'art. 126, I e § 4º, II'),
                artigos: 'art. 129, §§ 2º e 4º',
            },
        },
    ],
    dividas: { abate: true, fonte: 'Decreto/MS nº 16.495/2024, art. 5º, § 9º' },
    fonteQuinhao: 'Lei/MS nº 1.810/1997, art. 126, § 4º',
    naoAplicado: [
        'Isenções do imóvel rural até o módulo da região e do imóvel urbano popular usado como moradia (art. 126, II).',
        'Soma das doações entre as mesmas pessoas (arts. 126, §§ 1º a 3º, e 127-B).',
    ],
};

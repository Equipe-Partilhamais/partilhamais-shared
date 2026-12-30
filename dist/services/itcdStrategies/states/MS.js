"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MS = void 0;
const tabelas_1 = require("../tabelas");
const BASE_OFICIAL = 'http://aacpdappls.net.ms.gov.br/appls/legislacao/secoge/govato.nsf/448b683bce4ca84704256c0b00651e9d';
const LEI_1810 = {
    url: `${BASE_OFICIAL}/037448c46af3acaf04256d410048094b?OpenDocument`,
    fonte: 'OFICIAL',
    consultadaEm: '2026-12-30',
};
const isencaoAte = (limite, artigo) => ({ limite, medidaPor: 'QUINHAO', efeito: 'SO_ATE_O_LIMITE', artigo });
exports.MS = {
    tabelas: [
        {
            ...LEI_1810,
            desde: '2016-02-15',
            norma: 'Lei/MS nº 1.810/1997, redação da Lei nº 4.759/2015',
            causaMortis: { ...(0, tabelas_1.aliquotaUnica)(0.06, 'art. 129, I'), isencao: isencaoAte(50000, 'art. 126, III') },
            doacao: { ...(0, tabelas_1.aliquotaUnica)(0.03, 'art. 129, II'), isencao: isencaoAte(50000, 'art. 126, I') },
        },
        {
            ...LEI_1810,
            desde: '2023-06-14',
            norma: 'Lei/MS nº 1.810/1997, redação das Leis nº 4.759/2015 e nº 6.074/2023',
            causaMortis: { ...(0, tabelas_1.aliquotaUnica)(0.06, 'art. 129, I'), isencao: isencaoAte(100000, 'art. 126, III e § 4º') },
            doacao: { ...(0, tabelas_1.aliquotaUnica)(0.03, 'art. 129, II'), isencao: isencaoAte(100000, 'art. 126, I e § 4º') },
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
                faixas: (0, tabelas_1.emFaixas)([50000, 0.02], [100000, 0.04], [Infinity, 0.06]),
                isencao: isencaoAte(100000, 'art. 126, III e § 4º, I'),
                artigos: 'art. 129, §§ 1º e 4º',
            },
            doacao: {
                metodo: 'FAIXA_A_FAIXA',
                faixas: (0, tabelas_1.emFaixas)([50000, 0.01], [100000, 0.02], [Infinity, 0.03]),
                isencao: isencaoAte(100000, 'art. 126, I e § 4º, II'),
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

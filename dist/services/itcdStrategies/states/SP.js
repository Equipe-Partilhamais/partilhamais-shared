"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SP = void 0;
const tabelas_1 = require("../tabelas");
exports.SP = {
    tabelas: [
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

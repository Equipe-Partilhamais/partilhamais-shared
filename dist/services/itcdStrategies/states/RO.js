"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RO = void 0;
const tabelas_1 = require("../tabelas");
const regra = {
    metodo: 'SOBRE_O_TOTAL',
    emUnidadeFiscal: true,
    // "igual ou superior a 6.170 UPFs": quem está no limite exato já paga 4%.
    faixas: [{ ate: 1250, aliquota: 0.02 }, { ate: 6170, aliquota: 0.03, limiteExclusivo: true }, { ate: Infinity, aliquota: 0.04 }],
    isencao: { limite: 62, medidaPor: 'QUINHAO', efeito: 'SO_ATE_O_LIMITE', artigo: 'art. 6º, IV e § 2º' },
    artigos: 'art. 5º',
};
exports.RO = {
    tabelas: [
        {
            desde: '1989-03-01',
            norma: 'Lei/RO nº 217/1988',
            url: 'http://ditel.casacivil.ro.gov.br/COTEL/Livros/Files/L217.pdf',
            fonte: 'OFICIAL',
            consultadaEm: '2026-12-31',
            causaMortis: (0, tabelas_1.aliquotaUnica)(0.05, 'art. 25'),
            doacao: (0, tabelas_1.aliquotaUnica)(0.05, 'art. 25'),
            dividas: { abate: 'controvertido', fonte: 'Lei/RO nº 217/1988: não manda abater nem proíbe' },
            emRevisao: 'a Lei nº 217/1988 tem duas regras: o art. 25 fixa 5%, e o art. 9º cobra 50%, 75% ou 100% da alíquota máxima do Senado, ' +
                'conforme o valor em OTN, índice extinto em 1989. O cálculo usa os 5%; pelo art. 9º, com o teto de 8% da Resolução nº 9/1992, seriam 4%, 6% ou 8%',
        },
        {
            desde: '2001-01-01',
            norma: 'Lei/RO nº 959/2000',
            url: 'https://legislacao.sefin.ro.gov.br/normas/541',
            fonte: 'OFICIAL',
            consultadaEm: '2026-12-30',
            causaMortis: regra,
            doacao: regra,
        },
    ],
    dividas: { abate: 'controvertido', fonte: 'Lei/RO nº 959/2000 e Decreto nº 15.474/2010: não mandam abater nem proíbem' },
    fonteQuinhao: 'Lei/RO nº 959/2000, arts. 2º, § 1º, e 4º-B',
    naoAplicado: ['Isenções do único imóvel urbano de moradia, de até 1.250 UPF, e do imóvel rural de até 60 hectares (art. 6º).'],
};

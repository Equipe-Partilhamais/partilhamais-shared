"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RO = void 0;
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

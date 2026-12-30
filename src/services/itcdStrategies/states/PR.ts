import { aliquotaUnica, LeiItcdUf } from '../tabelas';

const regra = aliquotaUnica(0.04, 'art. 22');

export const PR: LeiItcdUf = {
    tabelas: [
        {
            desde: '2016-01-01',
            norma: 'Lei/PR nº 18.573/2015',
            url: 'https://www.sefanet.pr.gov.br/dados/SEFADOCUMENTOS/107201518573.pdf',
            fonte: 'OFICIAL',
            consultadaEm: '2026-12-30',
            causaMortis: regra,
            doacao: regra,
        },
    ],
    dividas: { abate: true, fonte: 'Lei/PR nº 18.573/2015, art. 18, § 3º' },
    fonteQuinhao: 'Lei/PR nº 18.573/2015, art. 13, § 1º',
    naoAplicado: ['Isenções do imóvel de moradia, do imóvel rural e das verbas não recebidas em vida, com limites em UPF/PR (art. 11, I).'],
};

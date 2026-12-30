import { aliquotaUnica, LeiItcdUf, RegraItcd } from '../tabelas';

const regra: RegraItcd = {
    ...aliquotaUnica(0.04, 'art. 79'),
    isencao: {
        limite: 50,
        limiteExclusivo: true,
        emUnidadeFiscal: true,
        medidaPor: 'QUINHAO',
        efeito: 'SO_ATE_O_LIMITE',
        artigo: 'art. 76, VII',
    },
};

export const RR: LeiItcdUf = {
    tabelas: [
        {
            desde: '1994-01-01',
            norma: 'Lei/RR nº 59/1993',
            url: 'https://sapl.al.rr.leg.br/norma/557',
            fonte: 'OFICIAL',
            consultadaEm: '2026-12-30',
            causaMortis: {
                ...regra,
                ressalvas: [
                    {
                        sobreValorIsento: true,
                        comVariosBeneficiarios: true,
                        texto:
                            'o art. 76, VII, isenta "a herança, legado ou doação" de valor inferior a 50 UFERR, sem dizer se compara cada quinhão ou a herança inteira. ' +
                            'O cálculo compara o quinhão; pela herança inteira, poderia haver imposto.',
                    },
                ],
            },
            doacao: regra,
        },
    ],
    dividas: { abate: 'controvertido', fonte: 'Lei/RR nº 59/1993, arts. 73 a 95: não mandam abater nem proíbem' },
    fonteQuinhao: 'Lei/RR nº 59/1993, art. 73, § 1º',
    naoAplicado: ['Isenções do imóvel rural de até 60 hectares, do ex-combatente e de programas habitacionais (art. 76).'],
};

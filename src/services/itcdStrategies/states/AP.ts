import { aliquotaUnica, emFaixas, LeiItcdUf } from '../tabelas';

export const AP: LeiItcdUf = {
    tabelas: [
        {
            desde: '2005-01-01',
            norma: 'Lei/AP nº 400/1997, redação da Lei nº 868/2004',
            url: 'https://elegis.al.ap.leg.br/portal/legislacao/2012',
            fonte: 'OFICIAL',
            consultadaEm: '2026-12-30',
            causaMortis: aliquotaUnica(0.04, 'art. 78'),
            doacao: aliquotaUnica(0.03, 'art. 78'),
        },
        {
            desde: '2025-01-01',
            norma: 'Lei/AP nº 3.149/2024',
            url: 'https://elegis.al.ap.leg.br/portal/proposicao/91327/texto-integral',
            fonte: 'OFICIAL',
            consultadaEm: '2026-12-30',
            causaMortis: {
                metodo: 'SOBRE_O_TOTAL',
                emUnidadeFiscal: true,
                faixas: emFaixas([5_000, 0.02], [50_000, 0.03], [100_000, 0.04], [200_000, 0.05], [Infinity, 0.06]),
                artigos: 'art. 13, I',
            },
            doacao: {
                metodo: 'SOBRE_O_TOTAL',
                emUnidadeFiscal: true,
                faixas: emFaixas([5_000, 0.02], [50_000, 0.03], [Infinity, 0.04]),
                artigos: 'art. 13, II',
            },
            emRevisao: 'as faixas são em UPF/AP, e nenhum ato oficial com o valor dela em reais foi localizado. Sem esse valor o imposto não pode ser calculado',
        },
    ],
    dividas: { abate: true, fonte: 'Lei/AP nº 3.149/2024, art. 8º, § 6º, e Decreto nº 5.541/2025, art. 11, § 6º' },
    naoAplicado: [
        'Desconto de 20% no pagamento à vista (Lei nº 3.149/2024, art. 15, e Decreto nº 5.541/2025, art. 17).',
        'Isenções por tipo de bem e da residência da família (art. 7º).',
        'Soma das doações entre as mesmas pessoas no ano civil (art. 8º, § 4º).',
    ],
};

import { describe, expect, it } from 'vitest';
import { calculatePartition } from '../services/partilha/motor';
import { bem, caso, conta, filho } from './caracterizacao/cenarios';

// CALC-11: excesso de quinhão não presume doação. Só o excesso declarado gratuito, com todos os
// bens distribuídos, gera ITCD; o que falta classificar sai `null` (a apurar), nunca R$ 0,00.
const partilha = (excessTreatment: string | undefined, percentuais: [number, number] = [80, 20]) =>
    calculatePartition(
        caso({
            settings: { excessTreatment },
            heirs: [filho('a', { name: 'Ana', residenceState: 'SP' }), filho('b', { name: 'Bruno', residenceState: 'SP' })],
            assets: [
                bem('casa', 1_000_000, {
                    assignments: [{ personId: 'a', percentage: percentuais[0] }, { personId: 'b', percentage: percentuais[1] }],
                }),
            ],
        })
    );
const codigos = (r: ReturnType<typeof partilha>) => r.avisos.map(a => a.codigo);

describe('CALC-11 — natureza do excesso de quinhão', () => {
    it.each([undefined, null, 'REVIEW'])('sem classificação (%s): ITCD a apurar, nunca zero, e a minuta trava', tratamento => {
        const r = partilha(tratamento as string | undefined);
        expect(r.excessoDeQuinhao).toEqual({ situacao: 'A_CLASSIFICAR', valor: 300_000, itcd: null });
        expect(r.totalExcessTax).toBeNull();
        expect(r.targets.map(t => t.excessTax)).toEqual([null, 0]);
        expect(r.donationBreakdown).toEqual([]);
        expect(r.minuta.motivos.map(m => m.codigo)).toContain('EXCESSO_A_CLASSIFICAR');
    });

    it('gratuito: doação de R$ 300.000 em SP a 4% = R$ 12.000', () => {
        const r = partilha('GIFT');
        expect(r.excessoDeQuinhao).toEqual({ situacao: 'GRATUITO', valor: 300_000, itcd: 12_000 });
        expect(r.donationBreakdown.map(e => [e.donorId, e.receiverId, e.taxAmount])).toEqual([['b', 'a', 12_000]]);
    });

    it('oneroso: zero de verdade, dito em aviso, sem travar a minuta', () => {
        const r = partilha('PAID');
        expect(r.excessoDeQuinhao).toEqual({ situacao: 'ONEROSO', valor: 300_000, itcd: 0 });
        expect(codigos(r)).toContain('EXCESSO_ONEROSO');
        expect(r.minuta.motivos.map(m => m.codigo)).not.toContain('EXCESSO_ONEROSO');
    });

    it.each([undefined, 'GIFT'])('partilha incompleta (%s): a apurar', tratamento => {
        const r = partilha(tratamento, [80, 10]);
        expect(r.excessoDeQuinhao).toEqual({ situacao: 'PARTILHA_INCOMPLETA', valor: 300_000, itcd: null });
        expect(r.donationBreakdown).toEqual([]);
        expect(codigos(r)).toContain('EXCESSO_COM_PARTILHA_INCOMPLETA');
    });

    it('sem excesso: zero de verdade, sem aviso, com ou sem classificação', () => {
        const r = partilha(undefined, [50, 50]);
        expect(r.excessoDeQuinhao).toEqual({ situacao: 'SEM_EXCESSO', valor: 0, itcd: 0 });
        expect(codigos(r).filter(c => c.startsWith('EXCESSO'))).toEqual([]);
    });

    it('a natureza do excesso não altera o ITCD causa mortis', () => {
        expect(new Set([undefined, 'GIFT', 'PAID'].map(t => partilha(t).taxAmount)).size).toBe(1);
    });
});

describe('CALC-12 — abatimento comprovado da base do ITCD', () => {
    const comAbatimento = (confirmedTaxDeductions?: Record<string, number>) =>
        calculatePartition(
            caso({ settings: { confirmedTaxDeductions }, heirs: [filho('a'), filho('b')], assets: [bem('casa', 1_000_000), conta('cc', 0)] })
        );

    it('reduz a base da UF informada, na proporção dos quinhões', () => {
        const [sp] = comAbatimento({ SP: 300_000 }).itcdBreakdown;
        expect([sp.taxBase, sp.taxAmount, sp.abatimentoConfirmado]).toEqual([700_000, 28_000, 300_000]);
        expect(sp.beneficiarios.map(b => b.base)).toEqual([350_000, 350_000]);
    });

    it.each([[undefined], [{ MG: 300_000 }], [{ SP: -5 }], [{ SP: NaN }]])('ignora %j', deducoes => {
        const [sp] = comAbatimento(deducoes as unknown as Record<string, number>).itcdBreakdown;
        expect([sp.taxBase, sp.taxAmount, sp.abatimentoConfirmado]).toEqual([1_000_000, 40_000, 0]);
    });

    it('maior que a base: zera, avisa, e não acusa falta de herdeiro', () => {
        const r = comAbatimento({ SP: 1_500_000 });
        expect(r.taxAmount).toBe(0);
        expect(r.itcdBreakdown[0].abatimentoConfirmado).toBe(1_000_000);
        expect(r.avisos.map(a => a.codigo)).toContain('ABATIMENTO_MAIOR_QUE_A_BASE');
        expect(r.itcdBreakdown[0].warningMessage ?? '').not.toContain('beneficiári');
    });
});

describe('CALC-13 — quotas testamentárias por base', () => {
    const quota = (basis: 'ESTATE' | 'AVAILABLE', percentage: number, id = `${basis}-${percentage}`) => ({ id, basis, percentage });
    const testamento = (beneficiario: Record<string, unknown>, over: Record<string, unknown> = {}) =>
        calculatePartition(
            caso({
                deceased: { hasWill: true },
                heirs: [filho('f'), { id: 't', name: 'Teresa', type: 'TESTAMENTARIO', ...beneficiario }],
                assets: [bem('casa', 1_000_000)],
                ...over,
            })
        );
    const valorDe = (r: ReturnType<typeof testamento>, id = 't') => r.targets.find(t => t.personId === id)!.testamentaryValue;

    it('20% da disponível é metade de 20% da herança; as quotas somam', () => {
        expect(valorDe(testamento({ testamentaryQuotas: [quota('AVAILABLE', 20)] }))).toBe(100_000);
        expect(valorDe(testamento({ testamentaryQuotas: [quota('ESTATE', 20)] }))).toBe(200_000);
        const r = testamento({ testamentaryQuotas: [quota('AVAILABLE', 20), quota('ESTATE', 20)] });
        expect(valorDe(r)).toBe(300_000);
        expect(r.testamento.disposicoes.map(d => [d.quotaId, d.base, d.percentual])).toEqual([
            ['AVAILABLE-20', 'AVAILABLE', 20],
            ['ESTATE-20', 'ESTATE', 20],
        ]);
    });

    it('a lista, mesmo vazia, substitui o percentual antigo; sem lista, o percentual vale', () => {
        const antigo = { testamentaryMode: 'PERCENTAGE_OF_ESTATE', testamentaryPercentage: 30 };
        expect(valorDe(testamento(antigo))).toBe(300_000);
        expect(valorDe(testamento({ ...antigo, testamentaryQuotas: null }))).toBe(300_000);
        expect(valorDe(testamento({ ...antigo, testamentaryQuotas: [] }))).toBe(0);
    });

    it('quota e legado na mesma pessoa somam; o excesso reduz primeiro a quota (art. 1.967, § 1º)', () => {
        const r = testamento(
            { testamentaryMode: 'SPECIFIC_ASSETS', testamentaryQuotas: [quota('AVAILABLE', 100)] },
            { assets: [bem('casa', 600_000), bem('sitio', 400_000, { assignments: [{ personId: 't', percentage: 100, lockReason: 'TESTAMENT' }] })] }
        );
        expect(r.isTestamentaryExcessive).toBe(true);
        expect(valorDe(r)).toBe(500_000);
        expect([r.testamento.fatorQuota, r.testamento.fatorLegado]).toEqual([0.2, 1]);
    });

    it('com passivo do espólio, 100% da disponível não invade a legítima', () => {
        const r = testamento(
            { testamentaryQuotas: [quota('AVAILABLE', 100)] },
            { liabilities: [{ id: 'd', value: 200_000, origin: 'PARTICULAR', partitionTreatment: 'ESPOLIO' }] }
        );
        expect([r.disposablePortion, r.testamentaryTotal, r.isTestamentaryExcessive]).toEqual([400_000, 400_000, false]);
        expect(valorDe(r)).toBe(500_000); // metade do monte bruto, que suporta metade da dívida
    });

    it('sem herdeiro necessário, a parte disponível é a herança inteira (CC, art. 1.789)', () => {
        const r = testamento({ testamentaryQuotas: [quota('AVAILABLE', 100)] }, { heirs: [{ id: 't', name: 'Teresa', type: 'TESTAMENTARIO', testamentaryQuotas: [quota('AVAILABLE', 100)] }] });
        expect(r.testamento.baseDaParteDisponivel).toBe(1_000_000);
        expect(valorDe(r)).toBe(1_000_000);
    });
});

describe('CALC-14 — bem só com avaliação do ITCD e dívida de bem fora da partilha oficial', () => {
    const calcular = (assets: ReturnType<typeof bem>[], liabilities: unknown[] = [], filtroDeBens: 'TODOS' | 'PARTILHA_OFICIAL' = 'TODOS') =>
        calculatePartition({ ...caso({ heirs: [filho('a')], assets, liabilities: liabilities as never }), visao: { filtroDeBens } });

    it('na base de mercado, o bem sem valor de mercado entra pela avaliação do ITCD', () => {
        const semMercado = bem('casa', 0, { otherDetails: { stateAssessedValue: 300_000 } });
        expect(calcular([semMercado]).totalAssets).toBe(300_000);
    });

    it('a dívida vinculada sai junto com o bem, na proporção do vínculo', () => {
        const bens = [bem('dentro', 500_000), bem('fora', 300_000, { includeInOfficial: false } as never)];
        const divida = (assetLinks: Array<{ assetId: string; deductedValue: number }>) => [
            { id: 'd', value: 100_000, origin: 'PARTICULAR', partitionTreatment: 'BEM_VINCULADO', assetLinks },
        ];
        const soDoBemFora = divida([{ assetId: 'fora', deductedValue: 100_000 }]);
        const dosDois = divida([{ assetId: 'dentro', deductedValue: 60_000 }, { assetId: 'fora', deductedValue: 40_000 }]);
        const totais = (r: ReturnType<typeof calcular>) => [r.totalLiabilities, r.netEstate];
        expect(totais(calcular(bens, soDoBemFora, 'PARTILHA_OFICIAL'))).toEqual([0, 500_000]);
        expect(totais(calcular(bens, dosDois, 'PARTILHA_OFICIAL'))).toEqual([60_000, 440_000]);
        expect(totais(calcular(bens, dosDois))).toEqual([100_000, 700_000]);
    });
});

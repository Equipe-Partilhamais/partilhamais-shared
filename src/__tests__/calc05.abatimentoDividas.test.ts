import { describe, expect, it } from 'vitest';
import { calculatePartition } from '../services/partilha/motor';
import { classifyItcdWarning, getPerfilItcdUf, LEIS_ITCD } from '../services/itcdStrategies';
import { bem, caso, filho } from './caracterizacao/cenarios';

// CALC-05 (Média; Alta em SP): a base do ITCD dependia do "tratamento" escolhido para a dívida
// (ESPOLIO, BEM_VINCULADO, HERDEIRO_TORNA) e não da lei da UF. Em SP a Lei 10.705/2000, art. 12,
// manda NÃO abater dívida nenhuma — o tratamento típico de financiamento subcobrava R$ 12.000.

const doisFilhos = [filho('f1'), filho('f2')];
const divida = (tratamento: string) => {
    const base = { id: 'd1', description: 'Financiamento', value: 300_000, origin: 'PARTICULAR', partitionTreatment: tratamento };
    if (tratamento === 'BEM_VINCULADO') return { ...base, assetLinks: [{ assetId: 'imovel', deductedValue: 300_000 }] };
    if (tratamento === 'HERDEIRO_TORNA') return { ...base, responsibleHeirId: 'f1' };
    return base;
};
const imovelComDivida = (uf: string, tratamento: string) =>
    caso({
        deceased: { lastResidenceState: uf },
        heirs: doisFilhos,
        assets: [bem('imovel', 1_000_000, { state: uf })],
        liabilities: [divida(tratamento)],
        settings: { selectedState: uf },
    });

describe('CALC-05 — SP: dívida não abate a base (Lei 10.705/2000, art. 12)', () => {
    it.each(['ESPOLIO', 'BEM_VINCULADO', 'HERDEIRO_TORNA'])('imóvel 1 mi com dívida de 300 mil (%s), 2 filhos → R$ 40.000', tratamento => {
        const r = calculatePartition(imovelComDivida('SP', tratamento));
        const sp = r.itcdBreakdown.find(i => i.state === 'SP')!;
        expect(sp.taxBase).toBe(1_000_000);
        expect(r.taxAmount).toBe(40_000);
        expect(sp.abateDividas).toBe(false);
    });

    it.each(['ESPOLIO', 'BEM_VINCULADO', 'HERDEIRO_TORNA'])('com a ressalva de que há decisões admitindo o abatimento (%s)', tratamento => {
        const r = calculatePartition(imovelComDivida('SP', tratamento));
        const sp = r.itcdBreakdown.find(i => i.state === 'SP')!;
        expect(classifyItcdWarning(sp.warningMessage)).toContain('BASE_CALCULO');
        const aviso = r.avisos.find(a => a.codigo === 'DIVIDAS_NAO_ABATIDAS')!;
        expect(aviso).toEqual(expect.objectContaining({ categoria: 'BASE_CALCULO', ufs: ['SP'] }));
        expect(aviso.fundamento).toContain('10.705/2000, art. 12');
        expect(aviso.mensagem).toContain('decisões judiciais admitindo o abatimento');
    });
});

describe('CALC-05 — MG: a dívida abate a base (Decreto nº 43.981/2005, art. 11, § 4º)', () => {
    it.each(['ESPOLIO', 'BEM_VINCULADO', 'HERDEIRO_TORNA'])('%s: R$ 35.000, qualquer que seja o tratamento, e sem aviso', tratamento => {
        const r = calculatePartition(imovelComDivida('MG', tratamento));
        const mg = r.itcdBreakdown.find(i => i.state === 'MG')!;
        expect(mg.abateDividas).toBe(true);
        expect(r.taxAmount).toBe(35_000);
        expect(r.avisos.some(a => a.codigo === 'ABATIMENTO_DIVIDAS_CONTROVERTIDO')).toBe(false);
    });
});

describe('CALC-05 — lei que não diz se abate: segue o tratamento da dívida e mostra as duas leituras (ES)', () => {
    it.each([
        ['BEM_VINCULADO', 28_000],
        ['ESPOLIO', 40_000],
    ])('%s: ITCD de R$ %d', (tratamento, itcdAdotado) => {
        const r = calculatePartition(imovelComDivida('ES', tratamento));
        expect(r.taxAmount).toBe(itcdAdotado);
        const aviso = r.avisos.find(a => a.codigo === 'ABATIMENTO_DIVIDAS_CONTROVERTIDO')!;
        expect(aviso).toEqual(expect.objectContaining({ categoria: 'BASE_CALCULO', gravidade: 'ATENCAO', ufs: ['ES'] }));
        expect(aviso.valores).toEqual({ itcdAdotado, itcdBaseBruta: 40_000, itcdTodasAbatidas: 28_000 });
    });

    it('sem dívida não há o que avisar sobre abatimento', () => {
        const r = calculatePartition(caso({ deceased: { lastResidenceState: 'ES' }, heirs: doisFilhos, assets: [bem('imovel', 1_000_000, { state: 'ES' })] }));
        expect(r.avisos.some(a => a.codigo === 'DIVIDAS_NAO_ABATIDAS' || a.codigo === 'ABATIMENTO_DIVIDAS_CONTROVERTIDO')).toBe(false);
    });
});

describe('CALC-05 — registro por UF', () => {
    const ufsCom = (regra: true | false | 'controvertido', data = '2026-03-01') =>
        Object.keys(LEIS_ITCD).filter(uf => getPerfilItcdUf(uf, data).abateDividas === regra);

    it('só PA e SP proíbem abater; onde a lei silencia, a regra é controvertida', () => {
        expect(ufsCom(false)).toEqual(['PA', 'SP']);
        expect(ufsCom('controvertido')).toEqual(['AL', 'AM', 'CE', 'ES', 'MA', 'MT', 'RO', 'RR', 'RS', 'SC', 'SE']);
        expect(getPerfilItcdUf('SP').fonteAbateDividas).toContain('art. 12');
    });

    it('a regra é a da data do óbito: o CE passa a abater em 2027, e o PI passou em 22/12/2025', () => {
        expect(ufsCom(true, '2027-01-01')).toContain('CE');
        expect(getPerfilItcdUf('PI', '2025-12-21').abateDividas).toBe('controvertido');
        expect(getPerfilItcdUf('PI', '2025-12-22').abateDividas).toBe(true);
    });
});

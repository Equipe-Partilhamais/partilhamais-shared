import { describe, expect, it } from 'vitest';
import { calculateItcdForState } from '../services/itcdStrategies';
import { calculatePartition } from '../services/partilha/motor';
import { ItcdTaxType } from '../services/itcdStrategies/types';
import { bem, caso, filho } from './caracterizacao/cenarios';

// Lei/CE nº 15.812/2015, arts. 8º, 16 e 17. Os esperados estão em UFIRCE e foram calculados à mão
// a partir do texto da lei — nunca copiados da saída do código.
const UFIRCE_2026 = 6.29872;
const OBITO = '2026-03-12';

const itcd = (base: number, tipo: ItcdTaxType = 'CAUSA_MORTIS', data: string | undefined = OBITO) =>
    calculateItcdForState('CE', base, { applyInventoryDiscount: false }, data, tipo);
const emUfirce = (ufirces: number, tipo?: ItcdTaxType) => itcd(ufirces * UFIRCE_2026, tipo).taxAmount / UFIRCE_2026;

describe('CE — causa mortis (art. 16, I) por decomposição em faixas (art. 17), depois da dedução de 7.000 Ufirces (art. 8º, § 1º)', () => {
    it.each([
        [10_000, 60],       // 3.000 x 2%
        [17_000, 200],      // 10.000 x 2%
        [27_000, 600],      // 200 + 10.000 x 4%
        [47_000, 1_800],    // 600 + 20.000 x 6%
        [50_000, 2_040],    // 1.800 + 3.000 x 8%
    ])('%d UFIRCE pagam %d UFIRCE', (base, esperado) => {
        expect(emUfirce(base)).toBeCloseTo(esperado, 4);
    });

    it('art. 8º, I, "a": isento até 7.000 UFIRCE, inclusive no limite exato; acima, só o excedente paga', () => {
        const limite = 44_091.04; // 7.000 x 6,29872
        expect(itcd(limite).taxAmount).toBe(0);
        expect(itcd(limite - 0.01).taxAmount).toBe(0);
        expect(itcd(limite + 0.01).taxAmount).toBeCloseTo(0, 2); // só o centavo excedente é tributado
    });

    it('cita a lei do ITCD, e não a do ICMS (Lei nº 12.670/1996)', () => {
        expect(itcd(150_000).legalText).toContain('15.812/2015');
        expect(itcd(150_000).legalText).not.toContain('12.670');
    });
});

describe('CE — doação (art. 16, II)', () => {
    it.each([
        [5_000, 100],       // sem isenção por valor: 5.000 x 2%
        [25_000, 500],      // 25.000 x 2%
        [150_000, 5_500],   // 500 + 125.000 x 4%
        [250_000, 11_500],  // 5.500 + 100.000 x 6%
        [300_000, 15_500],  // 11.500 + 50.000 x 8%
    ])('%d UFIRCE pagam %d UFIRCE', (base, esperado) => {
        expect(emUfirce(base, 'DOACAO')).toBeCloseTo(esperado, 4);
    });
});

describe('CE — partilha e vigência', () => {
    const partilha = (deathDate: string) => {
        const entrada = caso({ heirs: [filho('f1'), filho('f2')], assets: [bem('casa', 300_000, { state: 'CE' })] });
        const r = calculatePartition({ ...entrada, deceased: { ...entrada.deceased, deathDate } });
        return { r, ce: r.itcdBreakdown.find(i => i.state === 'CE')! };
    };

    it('imóvel de R$ 300.000 para dois filhos: R$ 5.953,22', () => {
        // 150.000 / 6,29872 = 23.814,3623 UFIRCE, menos 7.000 = 16.814,3623: 200 + 6.814,3623 x 4% = 472,5745 UFIRCE = R$ 2.976,61
        const { ce } = partilha(OBITO);
        expect(ce.taxAmount).toBeCloseTo(5_953.22, 2);
        expect(ce.beneficiarios.map(b => b.taxAmount)).toEqual([2_976.61, 2_976.61]);
        expect(ce.calculoIndeterminado).toBe(false);
        expect(ce.tabelaRevogadaEm).toBeUndefined();
    });

    it('a lei nova e a Ufirce de 2027 valem para óbitos desde 01/01/2027', () => {
        expect(partilha('2026-12-31').ce.legalText).toContain('15.812/2015');
        const { ce } = partilha('2027-01-01');
        expect(ce.legalText).toContain('20.075/2026');
        expect(ce.calculoIndeterminado).toBe(false);
        // Base de R$ 103.785,44 (150.000 - 7.000 x 6,60208): 66.020,80 x 2% + 37.764,64 x 4% = R$ 2.831,00 por herdeiro
        expect(ce.taxAmount).toBeCloseTo(5_662, 2);
        expect(ce.tabelaRevogadaEm).toBeUndefined();
    });

    it('óbito de 2015 usa a lei anterior, que não deduzia as 7.000 Ufirces', () => {
        const { r, ce } = partilha('2015-12-31');
        expect(ce.calculoIndeterminado).toBe(false);
        expect(ce.legalText).toContain('13.417/2003');
        expect(r.avisos.some(a => a.codigo === 'TABELA_FORA_DA_VIGENCIA')).toBe(false);
    });

    it('óbito anterior a 1996 continua indeterminado', () => {
        const { r, ce } = partilha('1995-12-31');
        expect(ce.calculoIndeterminado).toBe(true);
        expect(ce.tabelaRevogadaEm).toBeUndefined();
        expect(r.avisos.find(a => a.codigo === 'TABELA_FORA_DA_VIGENCIA')!.mensagem).toContain('anterior ao início de vigência');
    });
});

import { describe, expect, it } from 'vitest';
import { calculateItcdForState } from '../../services/itcdStrategies';
import { ItcdTaxType } from '../../services/itcdStrategies/types';

const calcular = (valor: number, data: string, tipo: ItcdTaxType = 'CAUSA_MORTIS') => calculateItcdForState('RN', valor, {}, data, tipo);

describe('RN: histórico do ITCD', () => {
    it.each<[string, string, number]>([
        ['primeiro dia da Lei nº 5.887/1989', '1989-03-18', 40_000], // 1.000.000 × 4%
        ['1º/01/2000', '2000-01-01', 40_000],
        ['véspera da Lei nº 9.003/2007', '2007-09-28', 40_000],
        ['primeiro dia da Lei nº 9.003/2007', '2007-09-29', 30_000], // 1.000.000 × 3%
        ['véspera da Lei nº 9.993/2015', '2016-01-27', 30_000],
        ['primeiro dia da Lei nº 9.993/2015', '2016-01-28', 35_000], // 500.000 × 3% + 500.000 × 4%
    ])('%s: herança e doação de R$ 1.000.000,00', (_nome, data, esperado) => {
        expect(calcular(1_000_000, data).taxAmount).toBeCloseTo(esperado, 2);
        expect(calcular(1_000_000, data, 'DOACAO').taxAmount).toBeCloseTo(esperado, 2);
        expect(calcular(1_000_000, data).vigencia).toBe('VIGENTE');
    });

    it('até 28/09/2007 avisa que o texto da lei remetia ao limite máximo do Senado', () => {
        expect(calcular(1_000_000, '2007-09-28').warningMessage).toContain('limite máximo');
        expect(calcular(1_000_000, '2007-09-29').warningMessage ?? '').not.toContain('limite máximo');
    });

    it('antes dos efeitos da Lei nº 5.887/1989 o cálculo é indeterminado', () => {
        expect(calcular(1_000_000, '1989-03-17').vigencia).toBe('ANTERIOR');
    });
});

import { describe, expect, it } from 'vitest';
import { calculateItcdForState } from '../../services/itcdStrategies';
import { ItcdTaxType } from '../../services/itcdStrategies/types';

// Valores calculados à mão a partir do texto da lei, e não pelo motor.
const calcular = (valor: number, data: string, tipo: ItcdTaxType = 'CAUSA_MORTIS') =>
    calculateItcdForState('RR', valor, {}, data, tipo);

describe('RR desde 1994: Lei nº 59/1993', () => {
    it('antes de 01/01/1994 não há tabela registrada', () => {
        expect(calcular(100_000, '1993-12-31').vigencia).toBe('ANTERIOR');
    });

    // Menos de 50 UFERR é isento; 50 exatas pagam 4% sobre tudo.
    it.each([
        ['2000-01-01', 4_922.99, 0], // 50 × 98,46 = 4.923,00
        ['2000-01-01', 4_923, 196.92],
        ['2010-06-15', 10_382.49, 0], // 50 × 207,65 = 10.382,50
        ['2010-06-15', 10_382.5, 415.3],
        ['2024-12-31', 24_672.99, 0], // 50 × 493,46 = 24.673,00
        ['2024-12-31', 24_673, 986.92],
    ])('em %s, %d paga %d', (data, valor, esperado) => {
        expect(calcular(valor, data).taxAmount).toBeCloseTo(esperado, 2);
        expect(calcular(valor, data, 'DOACAO').taxAmount).toBeCloseTo(esperado, 2);
    });

    it('a UFERR é a do ano do óbito', () => {
        // 50 UFERR: 15.808,50 em 2016 (316,17) e 16.874,00 em 2017 (337,48).
        expect(calcular(16_000, '2016-12-31').taxAmount).toBeCloseTo(640, 2);
        expect(calcular(16_000, '2017-01-01').taxAmount).toBe(0);
    });

    it.each(Array.from({ length: 25 }, (_, indice) => 2000 + indice))('a UFERR de %d está na série', ano => {
        expect(calcular(5_000, `${ano}-07-01`).semUnidadeFiscal).toBe(false);
    });
});

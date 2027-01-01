import { describe, expect, it } from 'vitest';
import { calculateItcdForState } from '../../services/itcdStrategies';
import { ItcdTaxType } from '../../services/itcdStrategies/types';

// Valores calculados à mão a partir do texto da lei, e não pelo motor.
const calcular = (valor: number, data: string, tipo: ItcdTaxType = 'CAUSA_MORTIS') =>
    calculateItcdForState('SC', valor, {}, data, tipo);
const heranca = (valor: number, data: string) => calcular(valor, data).taxAmount;
const doacao = (valor: number, data: string) => calcular(valor, data, 'DOACAO').taxAmount;

describe('SC até 28/02/2005: Lei nº 7.540/1988, redação da Lei nº 10.789/1998', () => {
    // UFIR de 1,0641 desde 2000. Isenção: 403,67 UFIR = 429,55. Primeira faixa: 40.000 UFIR = 42.564,00.
    it.each([
        [429, 0],
        [430, 8.6], // 2% desde o primeiro real
        [42_564, 851.28], // 2%
        [100_000, 3_148.72], // 851,28 + 4% de 57.436,00
    ])('herança e doação de %d pagam %d', (valor, esperado) => {
        expect(heranca(valor, '2002-05-10')).toBeCloseTo(esperado, 2);
        expect(doacao(valor, '2002-05-10')).toBeCloseTo(esperado, 2);
    });

    it('colateral paga pela mesma tabela: os 8% só vieram em 2005', () => {
        const doColateral = (data: string) => calculateItcdForState('SC', 100_000, {}, data, 'CAUSA_MORTIS', { colateral: true }).taxAmount;
        expect(doColateral('2005-02-28')).toBeCloseTo(3_148.72, 2);
        expect(doColateral('2005-03-01')).toBeCloseTo(8_000, 2);
    });

    it('a UFIR segue em 1,0641 depois de extinta', () => {
        ['2000-01-01', '2000-12-31', '2001-01-01', '2005-02-28'].forEach(data => {
            expect(calcular(100_000, data).fiscalUnitUsed).toEqual(expect.objectContaining({ name: 'UFIR', value: 1.0641, outdated: false }));
        });
    });
});

describe('SC: véspera e primeiro dia de cada mudança', () => {
    it('Lei nº 13.136/2004, em 01/03/2005', () => {
        // 851,28 + 4% de 957.436,00 = 39.148,72. Depois: 200 + 900 + 5.000 + 7% de 850.000 = 65.600.
        expect(heranca(1_000_000, '2005-02-28')).toBeCloseTo(39_148.72, 2);
        expect(heranca(1_000_000, '2005-03-01')).toBeCloseTo(65_600, 2);
        expect(doacao(1_000_000, '2005-02-28')).toBeCloseTo(39_148.72, 2);
        expect(doacao(1_000_000, '2005-03-01')).toBeCloseTo(65_600, 2);
    });

    it('antes de 03/07/1998 não há tabela registrada', () => {
        expect(calcular(1_000_000, '1998-07-02').vigencia).toBe('ANTERIOR');
        expect(calcular(1_000_000, '1998-07-03').vigencia).toBe('VIGENTE');
    });
});

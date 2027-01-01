import { describe, expect, it } from 'vitest';
import { calculateItcdForState, getPerfilItcdUf } from '../../services/itcdStrategies';
import { ItcdTaxType } from '../../services/itcdStrategies/types';

// Valores calculados à mão a partir do texto da lei, e não pelo motor.
const calcular = (valor: number, data: string, tipo: ItcdTaxType = 'CAUSA_MORTIS') =>
    calculateItcdForState('TO', valor, {}, data, tipo);

describe('TO de 1997 a 2001: Lei nº 888/1996', () => {
    it('antes de 01/01/1997 não há tabela registrada', () => {
        expect(calcular(100_000, '1996-12-31').vigencia).toBe('ANTERIOR');
    });

    it.each([
        // 1.000 UFIR: 0,9108 em 1997; 1,0641 em 2000. Em 2001 a quantia virou R$ 1.000,00.
        ['1997-01-01', 910.8, 0],
        ['2000-01-01', 1_064.1, 0],
        ['2000-12-31', 1_064.11, 42.56], // 4% sobre tudo
        ['2001-01-01', 1_000, 0],
        ['2001-01-01', 1_064.1, 42.56],
        ['2001-12-31', 100_000, 4_000],
    ])('em %s, herança ou doação de %d paga %d', (data, valor, esperado) => {
        expect(calcular(valor, data).taxAmount).toBeCloseTo(esperado, 2);
        expect(calcular(valor, data, 'DOACAO').taxAmount).toBeCloseTo(esperado, 2);
    });
});

describe('TO de 2002 a 2015: redação original da Lei nº 1.287/2001', () => {
    it.each([
        [1_000, 0],
        [1_000.01, 20],
        [20_000, 400], // 2% sobre tudo
        [20_000.01, 600], // 3% sobre tudo
        [100_000, 3_000],
        [100_000.01, 4_000], // 4% sobre tudo
    ])('herança ou doação de %d paga %d', (valor, esperado) => {
        expect(calcular(valor, '2002-01-01').taxAmount).toBeCloseTo(esperado, 2);
        expect(calcular(valor, '2015-12-31', 'DOACAO').taxAmount).toBeCloseTo(esperado, 2);
    });

    it('troca de tabela em 2016', () => {
        expect(calcular(1_000_000, '2015-12-31').taxAmount).toBeCloseTo(40_000, 2);
        expect(calcular(1_000_000, '2016-01-01').taxAmount).toBeCloseTo(60_000, 2);
        expect(calcular(25_000, '2015-12-31').taxAmount).toBeCloseTo(750, 2);
        expect(calcular(25_000, '2016-01-01').taxAmount).toBe(0);
    });

    it('a lei só manda abater dívidas desde 2016', () => {
        expect(getPerfilItcdUf('TO', '2015-12-31').abateDividas).toBe('controvertido');
        expect(getPerfilItcdUf('TO', '2016-01-01').abateDividas).toBe(true);
    });
});

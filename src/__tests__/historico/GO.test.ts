import { describe, expect, it } from 'vitest';
import { calculateItcdForState, getPerfilItcdUf } from '../../services/itcdStrategies';
import { ItcdTaxType } from '../../services/itcdStrategies/types';

// Valores calculados à mão a partir do texto da lei, e não pelo motor.
const calcular = (valor: number, data: string, tipo: ItcdTaxType = 'CAUSA_MORTIS') =>
    calculateItcdForState('GO', valor, {}, data, tipo);

describe('GO em 2000: redação original da Lei nº 11.651/1991', () => {
    it('antes de 01/01/2000 não há tabela registrada', () => {
        expect(calcular(100_000, '1999-12-31').vigencia).toBe('ANTERIOR');
    });

    it.each([
        [1_435.78, 0],
        [1_435.79, 57.43], // 4% sobre tudo
        [100_000, 4_000],
    ])('herança ou doação de %d paga %d', (valor, esperado) => {
        expect(calcular(valor, '2000-01-01').taxAmount).toBeCloseTo(esperado, 2);
        expect(calcular(valor, '2000-12-31', 'DOACAO').taxAmount).toBeCloseTo(esperado, 2);
    });
});

describe('GO de 2001 a 2015: Lei nº 13.772/2000', () => {
    it.each([
        [1_500, 0],
        [1_500.01, 30],
        [25_000, 500], // 2% sobre tudo
        [25_000.01, 750], // 3% sobre tudo
        [109_999.99, 3_300],
        [110_000, 4_400], // 4%: o limite exato já é da última faixa
    ])('herança ou doação de %d paga %d', (valor, esperado) => {
        expect(calcular(valor, '2001-01-01').taxAmount).toBeCloseTo(esperado, 2);
        expect(calcular(valor, '2013-08-02', 'DOACAO').taxAmount).toBeCloseTo(esperado, 2);
    });

    it('a isenção sobe para R$ 20 mil em 03/08/2013', () => {
        expect(calcular(20_000, '2013-08-02').taxAmount).toBeCloseTo(400, 2);
        expect(calcular(20_000, '2013-08-03').taxAmount).toBe(0);
    });

    it('as dívidas são abatidas desde 26/12/2001', () => {
        expect(getPerfilItcdUf('GO', '2001-12-25').abateDividas).toBe('controvertido');
        expect(getPerfilItcdUf('GO', '2001-12-26').abateDividas).toBe(true);
    });
});

describe('GO de 25/10/2017 a 24/10/2018: doação com base de 70% (Lei nº 19.871/2017)', () => {
    it.each([
        [20_000, 0], // a isenção olha o valor recebido
        [30_000, 420], // 21.000 × 2%
        [100_000, 2_300], // 70.000: 500 + 45.000 × 4%
        [500_000, 16_500], // 350.000: 500 + 7.000 + 150.000 × 6%
        [1_000_000, 39_500], // 700.000: 500 + 7.000 + 24.000 + 100.000 × 8%
    ])('doação de %d paga %d', (valor, esperado) => {
        expect(calcular(valor, '2017-10-25', 'DOACAO').taxAmount).toBeCloseTo(esperado, 2);
        expect(calcular(valor, '2018-10-24', 'DOACAO').taxAmount).toBeCloseTo(esperado, 2);
    });

    it('não muda a herança nem a doação de fora do período', () => {
        expect(calcular(1_000_000, '2017-10-24', 'DOACAO').taxAmount).toBeCloseTo(63_500, 2);
        expect(calcular(1_000_000, '2018-10-25', 'DOACAO').taxAmount).toBeCloseTo(63_500, 2);
        expect(calcular(1_000_000, '2018-01-10').taxAmount).toBeCloseTo(63_500, 2);
    });
});

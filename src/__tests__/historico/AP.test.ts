import { describe, expect, it } from 'vitest';
import { calculateItcdForState, getPerfilItcdUf } from '../../services/itcdStrategies';
import { ItcdTaxType } from '../../services/itcdStrategies/types';

// Valores calculados à mão a partir do texto da lei, e não pelo motor.
const calcular = (valor: number, data: string, tipo: ItcdTaxType = 'CAUSA_MORTIS') =>
    calculateItcdForState('AP', valor, {}, data, tipo);

describe('AP de 1998 a 2024: Lei nº 400/1997', () => {
    it('antes de 01/01/1998 não há tabela registrada', () => {
        expect(calcular(100_000, '1997-12-31').vigencia).toBe('ANTERIOR');
        expect(calcular(100_000, '1998-01-01').vigencia).not.toBe('ANTERIOR');
    });

    // A Lei nº 868 saiu em 31/12/2004 e aumentou a doação de 2% para 3%: 90 dias depois é 31/03/2005.
    it.each([
        ['1998-01-01', 4_000, 2_000],
        ['2000-01-01', 4_000, 2_000],
        ['2005-03-30', 4_000, 2_000],
        ['2005-03-31', 4_000, 3_000],
        ['2024-12-31', 4_000, 3_000],
    ])('em %s, R$ 100.000,00 pagam %d de herança e %d de doação', (data, heranca, doacao) => {
        expect(calcular(100_000, data).taxAmount).toBeCloseTo(heranca, 2);
        expect(calcular(100_000, data, 'DOACAO').taxAmount).toBeCloseTo(doacao, 2);
    });

    it('a lei anterior a 2025 não dizia se abate as dívidas', () => {
        expect(getPerfilItcdUf('AP', '2000-05-10').abateDividas).toBe('controvertido');
        expect(getPerfilItcdUf('AP', '2024-12-31').abateDividas).toBe('controvertido');
        expect(getPerfilItcdUf('AP', '2025-01-01').abateDividas).toBe(true);
    });
});

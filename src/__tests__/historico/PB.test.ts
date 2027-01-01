import { describe, expect, it } from 'vitest';
import { calculateItcdForState, getPerfilItcdUf } from '../../services/itcdStrategies';
import { ItcdTaxType } from '../../services/itcdStrategies/types';

const calcular = (data: string, tipo: ItcdTaxType = 'CAUSA_MORTIS') => calculateItcdForState('PB', 100_000, {}, data, tipo);

describe('PB: histórico do ITCD', () => {
    it.each([
        ['primeiro dia da Lei nº 5.123/1989', '1989-03-01', 4_000], // 4%
        ['1º/01/2000', '2000-01-01', 4_000],
        ['véspera da Lei nº 9.455/2011', '2011-10-06', 4_000],
        ['primeiro dia da Lei nº 9.455/2011', '2011-10-07', 4_000],
        ['véspera da Lei nº 10.507/2015', '2015-12-31', 4_000],
        ['primeiro dia da Lei nº 10.507/2015', '2016-01-01', 2_800], // 60.000 × 2% + 40.000 × 4%
    ])('%s: R$ 100.000,00 de herança ou de doação', (_nome, data, esperado) => {
        expect(calcular(data).taxAmount).toBeCloseTo(esperado, 2);
        expect(calcular(data, 'DOACAO').taxAmount).toBeCloseTo(esperado, 2);
    });

    it('até 06/10/2011 avisa que o texto da lei remetia ao limite máximo do Senado', () => {
        expect(calcular('2011-10-06').warningMessage).toContain('limite máximo');
        expect(calcular('2011-10-07').warningMessage ?? '').not.toContain('limite máximo');
    });

    it('a lei só manda abater as dívidas desde 14/03/2019', () => {
        expect(getPerfilItcdUf('PB', '2019-03-13').abateDividas).toBe('controvertido');
        expect(getPerfilItcdUf('PB', '2019-03-14').abateDividas).toBe(true);
    });

    it('antes dos efeitos da Lei nº 5.123/1989 o cálculo é indeterminado', () => {
        expect(calcular('1989-02-28').vigencia).toBe('ANTERIOR');
    });
});

import { describe, expect, it } from 'vitest';
import { calculateItcdForState } from '../../services/itcdStrategies';
import { ItcdTaxType } from '../../services/itcdStrategies/types';

const calcular = (data: string, tipo: ItcdTaxType = 'CAUSA_MORTIS') => calculateItcdForState('AL', 100_000, {}, data, tipo);

describe('AL: histórico do ITCD', () => {
    it.each([
        ['primeiro dia da Lei nº 5.077/1989', '1989-07-12', 2_000, 2_000], // 2%
        ['1º/01/2000', '2000-01-01', 2_000, 2_000],
        ['véspera da Lei nº 6.374/2003', '2003-12-31', 2_000, 2_000],
        ['primeiro dia da Lei nº 6.374/2003', '2004-01-01', 2_000, 2_000],
        ['véspera da Lei nº 7.861/2016', '2016-12-31', 2_000, 2_000],
        ['doação da Lei nº 7.861/2016', '2017-01-01', 2_000, 2_000],
        ['véspera da herança a 4%', '2017-03-30', 2_000, 2_000],
        ['primeiro dia da herança a 4%', '2017-03-31', 4_000, 2_000],
    ])('%s: R$ 100.000,00', (_nome, data, heranca, doacao) => {
        expect(calcular(data).taxAmount).toBeCloseTo(heranca, 2);
        expect(calcular(data, 'DOACAO').taxAmount).toBeCloseTo(doacao, 2);
    });

    it('até 30/03/2017 a alíquota dependia do parentesco: fica em revisão e cita os 4%', () => {
        ['2000-01-01', '2016-12-31', '2017-03-30'].forEach(data => {
            expect(calcular(data).situacaoTabela).toBe('EM_REVISAO');
            expect(calcular(data).warningMessage).toContain('4%');
        });
        expect(calcular('2017-03-31').situacaoTabela).toBe('PESQUISADA');
    });

    it('antes dos efeitos da Lei nº 5.077/1989 o cálculo é indeterminado', () => {
        expect(calcular('1989-07-11').vigencia).toBe('ANTERIOR');
    });
});

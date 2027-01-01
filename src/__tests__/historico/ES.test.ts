import { describe, expect, it } from 'vitest';
import { calculateItcdForState } from '../../services/itcdStrategies';
import { ItcdTaxType } from '../../services/itcdStrategies/types';

// Valores calculados à mão a partir do texto da lei, e não pelo motor.
const calcular = (valor: number, data: string, tipo: ItcdTaxType = 'CAUSA_MORTIS') =>
    calculateItcdForState('ES', valor, {}, data, tipo);
const heranca = (valor: number, data: string) => calcular(valor, data).taxAmount;
const doacao = (valor: number, data: string) => calcular(valor, data, 'DOACAO').taxAmount;

describe('ES de 1989 a 2013: Lei nº 4.215/1989, 4%', () => {
    it.each(['2000-01-01', '2007-05-10', '2013-12-31'])('%s: 4% na herança e na doação, sem isenção por valor', data => {
        expect(heranca(1_000_000, data)).toBeCloseTo(40_000, 2);
        expect(doacao(1_000_000, data)).toBeCloseTo(40_000, 2);
        expect(doacao(1_000, data)).toBeCloseTo(40, 2);
    });

    it('antes de 01/03/1989 não há tabela registrada', () => {
        expect(calcular(1_000_000, '1989-02-28').vigencia).toBe('ANTERIOR');
        expect(calcular(1_000_000, '1989-03-01').vigencia).toBe('VIGENTE');
    });
});

describe('ES desde 2014: doação isenta até 5.000 VRTE', () => {
    it.each([
        ['2014-01-01', 12_605], // 5.000 x 2,5210
        ['2019-05-10', 17_108.5], // 5.000 x 3,4217
        ['2024-12-31', 22_516], // 5.000 x 4,5032
    ])('%s: limite de %d', (data, limite) => {
        expect(doacao(limite, data)).toBe(0);
        // Acima do limite paga sobre tudo.
        expect(doacao(limite + 1, data)).toBeCloseTo((limite + 1) * 0.04, 2);
        expect(calcular(limite + 1, data, 'DOACAO').semUnidadeFiscal).toBe(false);
    });

    it('a véspera da lei nova ainda não tem a isenção', () => {
        expect(doacao(12_605, '2013-12-31')).toBeCloseTo(504.2, 2);
        expect(doacao(12_605, '2014-01-01')).toBe(0);
    });
});

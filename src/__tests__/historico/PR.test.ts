import { describe, expect, it } from 'vitest';
import { calculateItcdForState } from '../../services/itcdStrategies';
import { ItcdTaxType } from '../../services/itcdStrategies/types';

// Valores calculados à mão a partir do texto da lei, e não pelo motor.
const calcular = (valor: number, data: string, tipo: ItcdTaxType = 'CAUSA_MORTIS') =>
    calculateItcdForState('PR', valor, {}, data, tipo);
const heranca = (valor: number, data: string) => calcular(valor, data).taxAmount;
const doacao = (valor: number, data: string) => calcular(valor, data, 'DOACAO').taxAmount;

describe('PR de 1989 a 2015: Lei nº 8.927/1988, 4% para qualquer transmissão', () => {
    it.each(['2000-01-01', '2008-05-10', '2015-12-31', '2016-01-01'])('%s: 4% na herança e na doação', data => {
        expect(heranca(1_000, data)).toBeCloseTo(40, 2);
        expect(heranca(1_000_000, data)).toBeCloseTo(40_000, 2);
        expect(doacao(1_000_000, data)).toBeCloseTo(40_000, 2);
    });

    it('cada período cita a sua lei', () => {
        expect(calcular(1_000_000, '2015-12-31').legalText).toContain('8.927/1988');
        expect(calcular(1_000_000, '2016-01-01').legalText).toContain('18.573/2015');
    });

    it('antes de 01/03/1989 não há tabela registrada', () => {
        expect(calcular(1_000_000, '1989-02-28').vigencia).toBe('ANTERIOR');
        expect(calcular(1_000_000, '1989-03-01').vigencia).toBe('VIGENTE');
    });
});

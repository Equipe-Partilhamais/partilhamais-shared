import { describe, expect, it } from 'vitest';
import { calculateItcdForState } from '../../services/itcdStrategies';
import { ItcdTaxType } from '../../services/itcdStrategies/types';
import { fiscalUnitsApi } from '../../services/fiscalUnitsApi';

const calcular = (valor: number, data: string, tipo: ItcdTaxType = 'CAUSA_MORTIS') => calculateItcdForState('PA', valor, {}, data, tipo);

describe('PA: histórico do ITCD', () => {
    it.each(['1989-03-01', '2000-01-01', '2019-12-31'])('%s: 4% para herança e doação, sem isenção por valor', data => {
        expect(calcular(1_000_000, data).taxAmount).toBeCloseTo(40_000, 2);
        expect(calcular(1_000_000, data, 'DOACAO').taxAmount).toBeCloseTo(40_000, 2);
        expect(calcular(1_000, data).taxAmount).toBeCloseTo(40, 2);
        expect(calcular(1_000_000, data).vigencia).toBe('VIGENTE');
    });

    it('desde 1º/01/2020, faixa a faixa pela UPF-PA do ano', () => {
        // UPF-PA 3,5751. Herança: 53.626,50 a 2% + 125.128,50 a 3% + 357.510 a 4% + 463.735 a 5%.
        expect(calcular(1_000_000, '2020-01-01').taxAmount).toBeCloseTo(42_313.54, 1);
        // Doação: 214.506 a 2% + 214.506 a 3% + 570.988 a 4%.
        expect(calcular(1_000_000, '2020-01-01', 'DOACAO').taxAmount).toBeCloseTo(33_564.82, 2);
        expect(calcular(1_000_000, '2020-01-01').semUnidadeFiscal).toBe(false);
    });

    it.each<[number, number]>([
        [2020, 3.5751],
        [2021, 3.7292],
        [2022, 4.1297],
        [2023, 4.3734],
        [2024, 4.5782],
    ])('UPF-PA de %d: R$ %d', (ano, valor) => {
        expect(fiscalUnitsApi.getUnit('PA', `${ano}-12-31`)).toEqual(expect.objectContaining({ value: valor, outdated: false }));
    });

    it('antes de 1º/03/1989 o cálculo é indeterminado', () => {
        expect(calcular(1_000_000, '1989-02-28').vigencia).toBe('ANTERIOR');
    });
});

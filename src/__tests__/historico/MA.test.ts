import { describe, expect, it } from 'vitest';
import { calculateItcdForState } from '../../services/itcdStrategies';
import { ItcdDadosDoCaso, ItcdTaxType } from '../../services/itcdStrategies/types';
import { fiscalUnitsApi } from '../../services/fiscalUnitsApi';

const calcular = (valor: number, data: string, tipo: ItcdTaxType = 'CAUSA_MORTIS', dados?: ItcdDadosDoCaso) =>
    calculateItcdForState('MA', valor, {}, data, tipo, dados);

describe('MA: histórico do ITCD', () => {
    it.each<[string, string, number, number]>([
        ['Lei nº 4.912/1988', '1989-03-01', 40_000, 40_000], // 4% para tudo
        ['1º/01/2000', '2000-01-01', 40_000, 40_000],
        ['véspera da Lei nº 7.799/2002', '2002-12-31', 40_000, 40_000],
        ['Lei nº 7.799/2002', '2003-01-01', 40_000, 40_000],
        ['véspera da Medida Provisória nº 69/2009', '2009-12-09', 40_000, 40_000],
        ['Medida Provisória nº 69/2009', '2009-12-10', 40_000, 20_000], // doação: 2%
        ['véspera da Lei nº 10.283/2015', '2015-07-16', 40_000, 20_000],
        ['Lei nº 10.283/2015, antes do exercício seguinte', '2015-12-31', 40_000, 20_000],
        ['Lei nº 10.283/2015', '2016-01-01', 60_000, 20_000], // herança: 6% sobre tudo
    ])('%s (%s): herança e doação de R$ 1.000.000,00', (_nome, data, heranca, doacao) => {
        expect(calcular(1_000_000, data).taxAmount).toBeCloseTo(heranca, 2);
        expect(calcular(1_000_000, data, 'DOACAO').taxAmount).toBeCloseTo(doacao, 2);
    });

    it('em 2015 a redução vale desde a publicação, e o aumento não', () => {
        expect(calcular(300_000, '2015-07-16').taxAmount).toBeCloseTo(12_000, 2); // 4%
        expect(calcular(300_000, '2015-07-17').taxAmount).toBeCloseTo(9_000, 2); // 3%
        expect(calcular(400_000, '2015-07-17').taxAmount).toBeCloseTo(16_000, 2); // 4%
        expect(calcular(100_000, '2015-07-17', 'DOACAO').taxAmount).toBeCloseTo(1_000, 2); // 1%
        expect(calcular(200_000, '2015-07-17', 'DOACAO').taxAmount).toBeCloseTo(3_000, 2); // 1,5%
        expect(calcular(1_000_000, '2015-12-31').warningMessage).toContain('exercício seguinte');
        expect(calcular(500_000, '2015-12-31').warningMessage ?? '').not.toContain('exercício seguinte');
        expect(calcular(1_000_000, '2016-01-01').warningMessage ?? '').not.toContain('exercício seguinte');
    });

    it('só há isenção por valor desde 10/12/2009', () => {
        // Salário mínimo de R$ 465,00: herança até 32 × 465 = 14.880; doação até 21 × 465 = 9.765.
        expect(calcular(14_880, '2009-12-09').taxAmount).toBeCloseTo(595.20, 2);
        expect(calcular(14_880, '2009-12-10').taxAmount).toBe(0);
        expect(calcular(14_880.01, '2009-12-10').taxAmount).toBeCloseTo(595.20, 2);
        expect(calcular(7_440.01, '2009-12-10', 'CAUSA_MORTIS', { totalTransmitido: 14_880.02 }).taxAmount).toBeCloseTo(297.60, 2);
        expect(calcular(9_765, '2009-12-09', 'DOACAO').taxAmount).toBeCloseTo(390.60, 2);
        expect(calcular(9_765, '2009-12-10', 'DOACAO').taxAmount).toBe(0);
        expect(calcular(9_765.01, '2009-12-10', 'DOACAO').taxAmount).toBeCloseTo(195.30, 2);
    });

    it('a isenção acompanha o salário mínimo nos anos em que ele mudou no meio', () => {
        // 32 × 545 = 17.440; até 28/02/2011 o limite era 32 × 540 = 17.280.
        expect(calcular(17_440, '2011-02-28').taxAmount).toBeCloseTo(697.60, 2);
        expect(calcular(17_440, '2011-03-01').taxAmount).toBe(0);
        // 32 × 1.045 = 33.440; em janeiro de 2020, 32 × 1.039 = 33.248.
        expect(calcular(33_440, '2020-01-31').taxAmount).toBeCloseTo(1_003.20, 2);
        expect(calcular(33_440, '2020-02-01').taxAmount).toBe(0);
        // 32 × 1.320 = 42.240; até 30/04/2023, 32 × 1.302 = 41.664.
        expect(calcular(42_240, '2023-04-30').taxAmount).toBeCloseTo(1_267.20, 2);
        expect(calcular(42_240, '2023-05-01').taxAmount).toBe(0);
    });

    it('o salário mínimo cobre de dezembro de 2009 a 2024', () => {
        for (let ano = 2010; ano <= 2024; ano++) expect(fiscalUnitsApi.getUnit('MA', `${ano}-07-01`)?.outdated, String(ano)).toBe(false);
    });

    it('antes de 1º/03/1989 o cálculo é indeterminado', () => {
        expect(calcular(1_000_000, '1989-02-28').vigencia).toBe('ANTERIOR');
    });
});

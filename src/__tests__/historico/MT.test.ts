import { describe, expect, it } from 'vitest';
import { fiscalUnitsApi } from '../../services/fiscalUnitsApi';
import { calculateItcdForState, getPerfilItcdUf } from '../../services/itcdStrategies';
import { ItcdTaxType } from '../../services/itcdStrategies/types';

// Valores calculados à mão a partir do texto da lei, e não pelo motor.
const calcular = (valor: number, data: string, tipo: ItcdTaxType = 'CAUSA_MORTIS', totalTransmitido?: number) =>
    calculateItcdForState('MT', valor, {}, data, tipo, { totalTransmitido });

describe('MT de 1998 a 2002: Lei nº 6.893/1997', () => {
    it('antes de 01/01/1998 não há tabela registrada', () => {
        expect(calcular(100_000, '1997-12-31').vigencia).toBe('ANTERIOR');
    });

    it.each(['1998-01-01', '2000-01-01', '2002-12-31'])('em %s cobra 2% na herança e na doação', data => {
        expect(calcular(100_000, data).taxAmount).toBeCloseTo(2_000, 2);
        expect(calcular(100_000, data, 'DOACAO').taxAmount).toBeCloseTo(2_000, 2);
        expect(calcular(100_000, data).vigencia).toBe('VIGENTE');
    });
});

describe('MT de 2003 a 2006: Lei nº 7.850/2002, faixa a faixa', () => {
    it.each([
        // UPF/MT de 22,45 em janeiro de 2003: 500 = 11.225,00; 2.250 = 50.512,50.
        ['2003-01-01', 11_225, 0],
        ['2003-01-01', 50_512.5, 785.75], // 39.287,50 × 2%
        ['2003-01-01', 100_000, 2_765.25], // 785,75 + 49.487,50 × 4%
        // UPF/MT de 26,27 em dezembro de 2006: 500 = 13.135,00; 2.250 = 59.107,50.
        ['2006-12-31', 100_000, 2_555.15], // 45.972,50 × 2% + 40.892,50 × 4%
    ])('em %s, herança de %d paga %d', (data, valor, esperado) => {
        expect(calcular(valor, data).taxAmount).toBeCloseTo(esperado, 2);
    });

    it.each([
        // 200 UPF = 4.490,00; 900 UPF = 20.205,00.
        [4_490, 0],
        [20_205, 314.3], // 15.715,00 × 2%
        [100_000, 3_506.1], // 314,30 + 79.795,00 × 4%
    ])('em janeiro de 2003, doação de %d paga %d', (valor, esperado) => {
        expect(calcular(valor, '2003-01-15', 'DOACAO').taxAmount).toBeCloseTo(esperado, 2);
    });
});

describe('MT de 2007 a março de 2017: a Lei nº 8.631/2006 revogou o cálculo faixa a faixa', () => {
    it.each([
        // UPF/MT de 26,99 em janeiro de 2007: 500 = 13.495,00; 2.250 = 60.727,50.
        ['2007-01-01', 13_495, 0],
        ['2007-01-01', 13_495.01, 269.9], // 2% sobre tudo
        ['2007-01-01', 60_727.5, 1_214.55],
        ['2007-01-01', 100_000, 4_000], // 4% sobre tudo
        // UPF/MT de 46,83 em outubro de 2011, só nesse mês: 2.250 = 105.367,50.
        ['2011-10-15', 100_000, 2_000],
        ['2011-11-15', 100_000, 4_000], // 36,03: 2.250 = 81.067,50
        ['2017-03-31', 1_000_000, 40_000],
    ])('em %s, herança de %d paga %d', (data, valor, esperado) => {
        expect(calcular(valor, data).taxAmount).toBeCloseTo(esperado, 2);
    });

    it.each([
        // 200 UPF = 5.398,00; 900 UPF = 24.291,00.
        [5_398, 0],
        [24_291, 485.82],
        [30_000, 1_200],
    ])('em janeiro de 2007, doação de %d paga %d', (valor, esperado) => {
        expect(calcular(valor, '2007-01-15', 'DOACAO').taxAmount).toBeCloseTo(esperado, 2);
    });

    it('avisa da regra dos 90 dias até 28/03/2007', () => {
        expect(calcular(100_000, '2007-03-28').warningMessage).toContain('90 dias');
        expect(calcular(100_000, '2007-03-29').warningMessage).not.toContain('90 dias');
    });

    it('avisa que a isenção da lei olhava o espólio, e não o quinhão', () => {
        // UPF/MT de 31,99: 500 = 15.995,00. Quinhão de 10.000,00 em espólio de 40.000,00.
        expect(calcular(10_000, '2009-05-10', 'CAUSA_MORTIS', 40_000).taxAmount).toBe(0);
        expect(calcular(10_000, '2009-05-10', 'CAUSA_MORTIS', 40_000).warningMessage).toContain('espólio');
        expect(calcular(10_000, '2009-05-10').warningMessage ?? '').not.toContain('espólio');
    });
});

describe('MT desde 01/04/2017: Lei nº 10.488/2016', () => {
    it('troca a tabela de um dia para o outro', () => {
        // UPF/MT de 130,37: 1.500 = 195.555,00; 4.000 = 521.480,00. 325.925 × 2% + 478.520 × 4%.
        expect(calcular(1_000_000, '2017-04-01').taxAmount).toBeCloseTo(25_659.3, 2);
    });
});

describe('MT: dívidas do espólio', () => {
    it('a proibição de abater valeu de 2003 a 28/12/2016', () => {
        expect(getPerfilItcdUf('MT', '2002-12-31').abateDividas).toBe('controvertido');
        expect(getPerfilItcdUf('MT', '2003-01-01').abateDividas).toBe(false);
        expect(getPerfilItcdUf('MT', '2016-12-28').abateDividas).toBe(false);
        expect(getPerfilItcdUf('MT', '2016-12-29').abateDividas).toBe('controvertido');
    });
});

describe('UPF/MT, mês a mês', () => {
    it.each([
        ['2003-06-30', 22.45],
        ['2003-07-01', 22.77],
        ['2011-10-31', 46.83],
        ['2011-11-01', 36.03],
        ['2011-12-31', 39.86],
        ['2012-01-01', 46.27],
        ['2013-08-31', 101.74],
        ['2024-12-31', 242.55],
    ])('em %s vale %d', (data, valor) => {
        expect(fiscalUnitsApi.getUnit('MT', data)).toEqual(expect.objectContaining({ value: valor, outdated: false }));
    });
});

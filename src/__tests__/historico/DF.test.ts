import { describe, expect, it } from 'vitest';
import { calculateItcdForState, getPerfilItcdUf } from '../../services/itcdStrategies';
import { ItcdTaxType } from '../../services/itcdStrategies/types';

// Valores calculados à mão a partir do texto da lei, e não pelo motor.
const calcular = (valor: number, data: string, tipo: ItcdTaxType = 'CAUSA_MORTIS', totalTransmitido?: number) =>
    calculateItcdForState('DF', valor, {}, data, tipo, { totalTransmitido });

describe('DF até 2006: Lei nº 10/1988', () => {
    it('antes de 01/03/1989 não há tabela registrada', () => {
        expect(calcular(100_000, '1989-02-28').vigencia).toBe('ANTERIOR');
    });

    it.each(['1989-03-01', '2000-01-01', '2006-12-31'])('em %s cobra 4%, sem isenção por valor', data => {
        expect(calcular(60_000, data).taxAmount).toBeCloseTo(2_400, 2);
        expect(calcular(60_000, data, 'DOACAO').taxAmount).toBeCloseTo(2_400, 2);
        expect(getPerfilItcdUf('DF', data).abateDividas).toBe('controvertido');
    });
});

describe('DF de 2007 a 13/01/2016: 4% com isenção da herança pequena', () => {
    it.each([
        ['2007-01-01', 60_000],
        ['2008-12-31', 60_000],
        ['2009-01-01', 69_146.61],
        ['2010-06-15', 72_030.03],
        ['2011-06-15', 76_409.45],
        ['2012-06-15', 81_123.91],
        ['2013-06-15', 85_958.9],
        ['2014-06-15', 90_755.41],
        ['2015-10-15', 96_500.22],
        ['2015-12-31', 96_500.22],
        ['2016-01-13', 107_086.3],
    ])('em %s, herança de até %d é isenta; acima, 4% sobre tudo', (data, limite) => {
        expect(calcular(limite, data).taxAmount).toBe(0);
        expect(calcular(limite + 0.01, data).taxAmount).toBeCloseTo((limite + 0.01) * 0.04, 2);
        expect(calcular(limite, data, 'DOACAO').taxAmount).toBeCloseTo(limite * 0.04, 2);
        expect(getPerfilItcdUf('DF', data).abateDividas).toBe(true);
    });

    it('a isenção olha a herança inteira até 15/10/2015 e cada herdeiro desde 16/10/2015', () => {
        expect(calcular(50_000, '2015-10-15', 'CAUSA_MORTIS', 150_000).taxAmount).toBeCloseTo(2_000, 2);
        expect(calcular(50_000, '2015-10-15', 'CAUSA_MORTIS', 150_000).warningMessage).toContain('5.549/2015');
        expect(calcular(50_000, '2015-10-16', 'CAUSA_MORTIS', 150_000).taxAmount).toBe(0);
    });

    it('avisa do limite de 2007 e de 2008, corrigido sem ato publicado', () => {
        expect(calcular(61_557.24, '2007-05-10').warningMessage).toContain('R$ 61.557,24');
        expect(calcular(61_557.25, '2007-05-10').warningMessage ?? '').not.toContain('R$ 61.557,24');
        expect(calcular(64_000, '2008-05-10').warningMessage).toContain('R$ 64.503,14');
        expect(calcular(64_000, '2009-05-10').warningMessage ?? '').not.toContain('R$ 64.503,14');
    });
});

describe('DF desde 14/01/2016: Lei nº 5.549/2015, com os limites de cada ano', () => {
    it.each([
        ['2016-01-13', 120_000], // 3.000.000 × 4%
        ['2016-01-14', 150_000], // 40.000 + 50.000 + 60.000
        ['2017-01-01', 147_783], // 1.073.900 × 4% + 1.073.900 × 5% + 852.200 × 6%
        ['2018-06-15', 147_157.99], // 1.094.733,66 × 9% + 810.532,68 × 6%
        ['2019-06-15', 145_988.81], // 1.133.706,18 × 9% + 732.587,64 × 6%
        ['2020-06-15', 144_842.64], // 1.171.912,08 × 9% + 656.175,84 × 6%
        ['2021-06-15', 143_014.45], // 1.232.851,51 × 9% + 534.296,98 × 6%
        ['2022-06-15', 138_960.84], // 54.718,88 + 68.398,60 + 264.055,93 × 6%
        ['2023-12-31', 136_510.8], // 57.985,60 + 72.482,00 + 100.720,07 × 6%
    ])('em %s, herança ou doação de R$ 3 milhões paga %d', (data, esperado) => {
        expect(calcular(3_000_000, data).taxAmount).toBeCloseTo(esperado, 1);
        expect(calcular(3_000_000, data, 'DOACAO').taxAmount).toBeCloseTo(esperado, 1);
    });

    it.each([
        ['2016-06-15', 107_086.3],
        ['2017-06-15', 114_999.98],
        ['2018-06-15', 117_230.98],
        ['2019-06-15', 121_404.4],
        ['2020-06-15', 125_495.73],
        ['2021-06-15', 132_021.51],
        ['2022-06-15', 146_491.07],
        ['2023-06-15', 155_236.58],
    ])('em %s, herança de até %d é isenta', (data, limite) => {
        expect(calcular(limite, data).taxAmount).toBe(0);
        expect(calcular(limite + 0.01, data).taxAmount).toBeCloseTo((limite + 0.01) * 0.04, 2);
    });

    it('cada faixa de 2016', () => {
        expect(calcular(1_000_000, '2016-06-15').taxAmount).toBeCloseTo(40_000, 2);
        expect(calcular(1_500_000, '2016-06-15').taxAmount).toBeCloseTo(65_000, 2); // 40.000 + 500.000 × 5%
        expect(calcular(2_000_000, '2016-06-15').taxAmount).toBeCloseTo(90_000, 2);
    });
});

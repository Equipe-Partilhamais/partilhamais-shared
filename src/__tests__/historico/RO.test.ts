import { describe, expect, it } from 'vitest';
import { calculateItcdForState } from '../../services/itcdStrategies';
import { ItcdTaxType } from '../../services/itcdStrategies/types';

// Valores calculados à mão a partir do texto da lei, e não pelo motor.
const calcular = (valor: number, data: string, tipo: ItcdTaxType = 'CAUSA_MORTIS') =>
    calculateItcdForState('RO', valor, {}, data, tipo);

describe('RO até 2000: Lei nº 217/1988', () => {
    it('antes de 01/03/1989 não há tabela registrada', () => {
        expect(calcular(100_000, '1989-02-28').vigencia).toBe('ANTERIOR');
    });

    it('cobra 5%, em revisão porque o art. 9º previa outra tabela', () => {
        const resultado = calcular(100_000, '2000-12-31');
        expect(resultado.taxAmount).toBeCloseTo(5_000, 2);
        expect(resultado.situacaoTabela).toBe('EM_REVISAO');
        expect(calcular(100_000, '2000-12-31', 'DOACAO').taxAmount).toBeCloseTo(5_000, 2);
        expect(calcular(100_000, '2001-01-01').situacaoTabela).toBe('PESQUISADA');
    });
});

describe('RO desde 2001: Lei nº 959/2000, com a UPF/RO de cada ano', () => {
    it.each([
        // 2001, UPF de 19,04: 62 = 1.180,48; 1.250 = 23.800,00; 6.170 = 117.476,80.
        ['2001-01-01', 1_180.48, 0],
        ['2001-01-01', 1_180.49, 23.61],
        ['2001-01-01', 23_800, 476], // 2%
        ['2001-01-01', 50_000, 1_500], // 3%
        ['2001-01-01', 117_476.79, 3_524.3], // 3%
        ['2001-01-01', 117_476.8, 4_699.07], // 4%: o limite exato já é da última faixa
        // 2010, UPF de 40,12: 62 = 2.487,44; 1.250 = 50.150,00; 6.170 = 247.540,40.
        ['2010-06-15', 2_487.44, 0],
        ['2010-06-15', 50_150, 1_003],
        ['2010-06-15', 200_000, 6_000],
        ['2010-06-15', 247_540.4, 9_901.62],
        // 2018, UPF de 65,21: 62 = 4.043,02; 1.250 = 81.512,50; 6.170 = 402.345,70.
        ['2018-12-31', 4_043.02, 0],
        ['2018-12-31', 81_512.5, 1_630.25],
        ['2018-12-31', 300_000, 9_000],
        ['2018-12-31', 402_345.7, 16_093.83],
    ])('em %s, %d paga %d de herança ou de doação', (data, valor, esperado) => {
        expect(calcular(valor, data).taxAmount).toBeCloseTo(esperado, 2);
        expect(calcular(valor, data, 'DOACAO').taxAmount).toBeCloseTo(esperado, 2);
    });

    it('a UPF/RO é a do ano do óbito', () => {
        // 1.250 UPF: 81.512,50 em 2018 (65,21) e 88.350,00 em 2019 (70,68).
        expect(calcular(85_000, '2018-12-31').taxAmount).toBeCloseTo(2_550, 2);
        expect(calcular(85_000, '2019-01-01').taxAmount).toBeCloseTo(1_700, 2);
    });

    it.each(Array.from({ length: 24 }, (_, indice) => 2001 + indice))('a UPF/RO de %d está na série', ano => {
        expect(calcular(100_000, `${ano}-07-01`).semUnidadeFiscal).toBe(false);
    });

    it('a UPF/RO de 2002 a 2005 é a da tabela da SEFIN', () => {
        const upf = (ano: number) => calcular(100_000, `${ano}-07-01`).fiscalUnitUsed?.value;
        expect([2002, 2003, 2004, 2005].map(upf)).toEqual([21.14, 26.06, 28.64, 32.14]);
        // 1.250 UPF de 2005: R$ 40.175,00.
        expect(calcular(40_175, '2005-07-01').taxAmount).toBeCloseTo(803.5, 2); // 2%
        expect(calcular(40_176, '2005-07-01').taxAmount).toBeCloseTo(1_205.28, 2); // 3%
    });
});

import { describe, expect, it } from 'vitest';
import { calculateItcdForState, exigeConfirmacaoNaMinuta } from '../../services/itcdStrategies';
import { ItcdDadosDoCaso, ItcdTaxType } from '../../services/itcdStrategies/types';
import { fiscalUnitsApi } from '../../services/fiscalUnitsApi';

const calcular = (valor: number, data: string, tipo: ItcdTaxType = 'CAUSA_MORTIS', dados?: ItcdDadosDoCaso) =>
    calculateItcdForState('CE', valor, {}, data, tipo, dados);

describe('CE: Lei nº 11.527/1988, óbitos até 31/12/2003', () => {
    // Ufirce de 2001: 1,1739. 1.000 UFECE = 8.740 UFIR = R$ 10.259,89; 3.000 UFECE = 26.220 UFIR = R$ 30.779,66.
    it.each<[number, number]>([
        [10_000, 400], // 4% sobre tudo
        [10_259.88, 410.40],
        [10_259.89, 615.59], // passou de 1.000 UFECE: 6% sobre tudo
        [20_000, 1_200],
        [30_779.65, 1_846.78],
        [30_779.66, 2_462.37], // passou de 3.000 UFECE: 8% sobre tudo
        [100_000, 8_000],
    ])('R$ %d em 2001: imposto de R$ %d, na herança e na doação', (valor, esperado) => {
        expect(calcular(valor, '2001-06-01').taxAmount).toBeCloseTo(esperado, 1);
        expect(calcular(valor, '2001-06-01', 'DOACAO').taxAmount).toBeCloseTo(esperado, 1);
    });

    it('em 2000 a unidade é a UFIR', () => {
        // 8.740 × 1,0641 = R$ 9.300,23
        expect(calcular(9_300, '2000-01-01').taxAmount).toBeCloseTo(372, 2);
        expect(calcular(9_301, '2000-01-01').taxAmount).toBeCloseTo(558.06, 2);
        expect(calcular(9_300, '2000-01-01').fiscalUnitUsed).toEqual(expect.objectContaining({ name: 'UFIR', value: 1.0641, outdated: false }));
        expect(calcular(9_300, '2001-01-01').fiscalUnitUsed?.name).toBe('UFIRCE');
    });

    it('fica em revisão, porque a conversão da UFECE não foi lida em regulamento', () => {
        expect(exigeConfirmacaoNaMinuta('CE', '2003-12-31')).toBe(true);
        expect(exigeConfirmacaoNaMinuta('CE', '2004-01-01')).toBe(false);
    });

    it('antes de 1996 o cálculo é indeterminado', () => {
        expect(calcular(100_000, '1995-12-31').vigencia).toBe('ANTERIOR');
        expect(calcular(100_000, '1996-01-01').vigencia).toBe('VIGENTE');
    });
});

describe('CE: Lei nº 13.417/2003, óbitos de 2004 a 2015', () => {
    const UFIRCE_2004 = 1.7667;
    const emUfirces = (quantidade: number, tipo?: ItcdTaxType) => calcular(quantidade * UFIRCE_2004, '2004-06-01', tipo).taxAmount / UFIRCE_2004;

    it.each<[number, number]>([
        [5_000, 100], // 5.000 × 2%
        [15_000, 500], // 100 + 10.000 × 4%
        [40_000, 2_000], // 500 + 25.000 × 6%
        [50_000, 2_800], // 2.000 + 10.000 × 8%
    ])('herança de %d Ufirces: imposto de %d Ufirces', (quantidade, esperado) => {
        expect(emUfirces(quantidade)).toBeCloseTo(esperado, 2);
    });

    it.each<[number, number]>([
        [1_000, 20], // sem isenção por valor: 1.000 × 2%
        [25_000, 500], // 25.000 × 2%
        [100_000, 3_500], // 500 + 75.000 × 4%
    ])('doação de %d Ufirces: imposto de %d Ufirces', (quantidade, esperado) => {
        expect(emUfirces(quantidade, 'DOACAO')).toBeCloseTo(esperado, 2);
    });

    it('isenta o acervo de até 3.000 Ufirces, somados todos os herdeiros', () => {
        // 3.000 × 1,7667 = R$ 5.300,10
        expect(calcular(5_300.10, '2004-06-01').taxAmount).toBe(0);
        expect(calcular(5_300.11, '2004-06-01').taxAmount).toBeCloseTo(106, 2);
        expect(calcular(2_650.05, '2004-06-01', 'CAUSA_MORTIS', { totalTransmitido: 5_300.10 }).taxAmount).toBe(0);
        expect(calcular(5_300.10, '2004-06-01', 'CAUSA_MORTIS', { totalTransmitido: 10_600.20 }).taxAmount).toBeCloseTo(106, 2);
    });

    it.each<[string, number]>([
        ['2003-12-31', 80_000], // 8% sobre tudo
        ['2004-01-01', 77_879.96], // 80.000 − 1.200 × 1,7667
        ['2015-12-31', 75_993.20], // 80.000 − 1.200 × 3,3390
        ['2016-01-01', 72_759.43], // 80.000 − (7.000 × 8% + 1.400) × 3,69417
    ])('herança de R$ 1.000.000,00 em %s: R$ %d', (data, esperado) => {
        expect(calcular(1_000_000, data).taxAmount).toBeCloseTo(esperado, 1);
    });

    it('avisa que a lei fala na totalidade dos bens quando há mais de um herdeiro', () => {
        const comVarios = { totalTransmitido: 1_000_000 };
        expect(calcular(500_000, '2010-06-01', 'CAUSA_MORTIS', comVarios).warningMessage).toContain('totalidade dos bens');
        expect(calcular(500_000, '2010-06-01').warningMessage).toBeUndefined();
    });
});

describe('CE: Ufirce', () => {
    it('a de 2021 é a reduzida pela Lei aprovada em 22/12/2020, e não a da IN nº 88/2020', () => {
        expect(fiscalUnitsApi.getUnit('CE', '2021-05-01')?.value).toBe(4.68333);
    });

    it('cobre todos os anos de 2000 a 2024', () => {
        for (let ano = 2000; ano <= 2024; ano++) expect(fiscalUnitsApi.getUnit('CE', `${ano}-07-01`)?.outdated, String(ano)).toBe(false);
    });
});

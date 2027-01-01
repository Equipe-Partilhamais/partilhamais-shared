import { describe, expect, it } from 'vitest';
import { calculateItcdForState } from '../../services/itcdStrategies';
import { ItcdTaxType } from '../../services/itcdStrategies/types';

// Valores calculados à mão a partir do texto da lei, e não pelo motor.
const calcular = (valor: number, data: string, tipo: ItcdTaxType = 'CAUSA_MORTIS') =>
    calculateItcdForState('AM', valor, {}, data, tipo);
const heranca = (valor: number, data: string) => calcular(valor, data).taxAmount;
const doacao = (valor: number, data: string) => calcular(valor, data, 'DOACAO').taxAmount;
const aviso = (valor: number, data: string, tipo?: ItcdTaxType) => calcular(valor, data, tipo).warningMessage ?? '';

describe('AM desde 1998: Lei Complementar nº 19/1997', () => {
    it('antes de 01/01/1998 não há tabela registrada', () => {
        expect(calcular(100_000, '1997-12-31').vigencia).toBe('ANTERIOR');
        expect(calcular(100_000, '1998-01-01').vigencia).not.toBe('ANTERIOR');
    });

    it.each([
        ['1998-01-01', 4_000], // 100.000 × 4%
        ['2000-01-01', 4_000],
        ['2008-12-31', 4_000],
        ['2009-01-01', 2_000], // 100.000 × 2%, LC nº 66/2008
        ['2012-12-31', 2_000],
        ['2013-01-01', 2_000],
        ['2020-03-23', 2_000],
        ['2022-12-28', 2_000],
    ])('em %s, herança e doação de R$ 100.000,00 pagam %d', (data, esperado) => {
        expect(heranca(100_000, data)).toBeCloseTo(esperado, 2);
        expect(doacao(100_000, data)).toBeCloseTo(esperado, 2);
    });

    it('desde 29/12/2022 o espólio de até R$ 100.000,00 é isento; a doação, não', () => {
        expect(heranca(100_000, '2022-12-29')).toBe(0);
        expect(heranca(100_000.01, '2022-12-29')).toBeCloseTo(2_000, 2);
        expect(doacao(100_000, '2022-12-29')).toBeCloseTo(2_000, 2);
    });

    it('desde 2013 é isento o imposto inferior a R$ 50,00, ou seja, a base menor que R$ 2.500,00', () => {
        expect(doacao(2_499.99, '2012-12-31')).toBeCloseTo(50, 2);
        expect(doacao(2_499.99, '2013-01-01')).toBe(0);
        expect(doacao(2_500, '2013-01-01')).toBeCloseTo(50, 2);
        expect(heranca(2_499.99, '2013-01-01')).toBe(0);
        expect(doacao(2_499.99, '2024-12-22')).toBe(0);
    });

    it('com espólio acima de R$ 100.000,00, avisa quem recebe tão pouco que o imposto não chega a R$ 50,00', () => {
        const avisoDoQuinhao = (valor: number) =>
            calculateItcdForState('AM', valor, {}, '2023-05-10', 'CAUSA_MORTIS', { totalTransmitido: 200_000 }).warningMessage ?? '';
        expect(avisoDoQuinhao(2_499.99)).toContain('inferior a R$ 50,00');
        expect(avisoDoQuinhao(2_500)).not.toContain('inferior a R$ 50,00');
    });

    it('até 2008 avisa que a lei mandava usar a alíquota do momento da liquidação', () => {
        expect(aviso(100_000, '2008-12-31')).toContain('liquidação');
        expect(aviso(100_000, '2009-01-01')).not.toContain('liquidação');
        expect(aviso(100_000, '2008-12-31', 'DOACAO')).not.toContain('liquidação');
    });

    it('desde 23/03/2020 avisa da isenção do óbito por COVID-19, para quem recebe até R$ 1.000.000,00', () => {
        expect(aviso(1_000_000, '2020-03-22')).not.toContain('COVID-19');
        expect(aviso(1_000_000, '2020-03-23')).toContain('COVID-19');
        expect(aviso(1_000_000.01, '2020-03-23')).not.toContain('COVID-19');
        expect(aviso(1_000_000, '2020-03-23', 'DOACAO')).not.toContain('COVID-19');
    });
});

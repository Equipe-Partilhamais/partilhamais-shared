import { describe, expect, it } from 'vitest';
import { calculateItcdForState } from '../../services/itcdStrategies';
import { ItcdTaxType } from '../../services/itcdStrategies/types';

// Valores calculados à mão a partir do texto da lei, e não pelo motor.
const calcular = (valor: number, data: string, tipo: ItcdTaxType = 'CAUSA_MORTIS', totalTransmitido?: number) =>
    calculateItcdForState('MS', valor, {}, data, tipo, { totalTransmitido });

describe('MS de 1998 a 14/02/2016: redação original da Lei nº 1.810/1997', () => {
    it('antes de 01/01/1998 não há tabela registrada', () => {
        expect(calcular(100_000, '1997-12-31').vigencia).toBe('ANTERIOR');
    });

    it.each(['1998-01-01', '2000-01-01', '2015-11-16', '2016-02-14'])('em %s cobra 4% na herança e 2% na doação', data => {
        expect(calcular(100_000, data).taxAmount).toBeCloseTo(4_000, 2);
        expect(calcular(100_000, data, 'DOACAO').taxAmount).toBeCloseTo(2_000, 2);
    });

    it.each([
        // 780 UFERMS: 6,80 em 2000 = 5.304,00; 22,24 em dezembro de 2015 = 17.347,20.
        ['2000-06-15', 5_304, 0],
        ['2000-06-15', 5_304.01, 106.08], // 2% sobre tudo
        ['2015-12-31', 17_347.2, 0],
        ['2015-12-31', 17_347.21, 346.94],
    ])('em %s, doação de %d paga %d', (data, valor, esperado) => {
        expect(calcular(valor, data, 'DOACAO').taxAmount).toBeCloseTo(esperado, 2);
    });

    it('mês sem UFERMS localizada só pesa na doação perto do limite de isenção', () => {
        expect(calcular(9_500, '2001-10-10', 'DOACAO').semUnidadeFiscal).toBe(true);
        expect(calcular(1_000_000, '2001-10-10', 'DOACAO').semUnidadeFiscal).toBeFalsy();
        expect(calcular(1_000_000, '2001-10-10', 'DOACAO').taxAmount).toBeCloseTo(20_000, 2);
    });

    it('a UFERMS de 2007 está toda na tabela oficial', () => {
        // 780 x 12,10 = 9.438,00 em agosto de 2007.
        expect(calcular(9_438, '2007-08-10', 'DOACAO')).toEqual(expect.objectContaining({ taxAmount: 0, semUnidadeFiscal: false }));
        expect(calcular(9_438.01, '2007-08-10', 'DOACAO').taxAmount).toBeCloseTo(188.76, 2);
    });

    it('avisa do óbito de 2016 anterior a 15/02, cujo fato gerador a lei punha no mês seguinte', () => {
        expect(calcular(100_000, '2015-12-31').warningMessage).not.toContain('mês posterior');
        expect(calcular(100_000, '2016-01-01').warningMessage).toContain('mês posterior');
        expect(calcular(100_000, '2016-02-15').warningMessage ?? '').not.toContain('mês posterior');
    });

    it('avisa da isenção de R$ 50 mil já publicada e ainda sem efeitos', () => {
        expect(calcular(50_000, '2015-11-16').warningMessage).not.toContain('R$ 50.000,00');
        expect(calcular(50_000, '2015-11-17').warningMessage).toContain('R$ 50.000,00');
        expect(calcular(50_000.01, '2015-11-17').warningMessage).not.toContain('R$ 50.000,00');
    });
});

describe('MS de 15/02/2016 a 14/06/2023: Lei nº 4.759/2015', () => {
    it('sobe para 6% e 3%', () => {
        expect(calcular(100_000, '2016-02-15').taxAmount).toBeCloseTo(6_000, 2);
        expect(calcular(100_000, '2016-02-15', 'DOACAO').taxAmount).toBeCloseTo(3_000, 2);
    });

    it('a isenção de R$ 50 mil olha o total transmitido até 16/12/2021 e cada herdeiro desde 17/12/2021', () => {
        expect(calcular(50_000, '2016-02-15').taxAmount).toBe(0);
        expect(calcular(30_000, '2016-02-15', 'CAUSA_MORTIS', 60_000).taxAmount).toBeCloseTo(1_800, 2);
        expect(calcular(30_000, '2021-12-16', 'CAUSA_MORTIS', 60_000).taxAmount).toBeCloseTo(1_800, 2);
        expect(calcular(30_000, '2021-12-17', 'CAUSA_MORTIS', 60_000).taxAmount).toBe(0);
        expect(calcular(50_000.01, '2021-12-17').taxAmount).toBeCloseTo(3_000, 2);
    });
});

describe('MS desde 15/06/2023: Lei nº 6.074/2023', () => {
    it('a isenção passa a R$ 100 mil', () => {
        expect(calcular(80_000, '2023-06-14').taxAmount).toBeCloseTo(4_800, 2);
        expect(calcular(80_000, '2023-06-15').taxAmount).toBe(0);
        expect(calcular(80_000, '2023-06-14', 'DOACAO').taxAmount).toBeCloseTo(2_400, 2);
        expect(calcular(80_000, '2023-06-15', 'DOACAO').taxAmount).toBe(0);
    });

    it('avisa do perdão dos débitos pequenos de óbitos e doações anteriores', () => {
        // 150.000 × 4% = 6.000,00 na herança; 150.000 × 2% = 3.000,00 na doação.
        expect(calcular(150_000, '2010-05-10').warningMessage).toContain('perdoou');
        expect(calcular(150_000.5, '2010-05-10').warningMessage ?? '').not.toContain('perdoou');
        expect(calcular(150_000, '2010-05-10', 'DOACAO').warningMessage).toContain('perdoou');
        // 100.000 × 6% = 6.000,00; 100.000 × 3% = 3.000,00.
        expect(calcular(100_000, '2022-05-10').warningMessage).toContain('perdoou');
        expect(calcular(100_001, '2022-05-10').warningMessage ?? '').not.toContain('perdoou');
        expect(calcular(150_000, '2023-06-15').warningMessage ?? '').not.toContain('perdoou');
    });
});

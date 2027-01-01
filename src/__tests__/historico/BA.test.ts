import { describe, expect, it } from 'vitest';
import { calculateItcdForState } from '../../services/itcdStrategies';
import { ItcdTaxType } from '../../services/itcdStrategies/types';

// Valores calculados à mão. UFIR de R$ 1,0641: 3.085 = R$ 3.282,75; 61.700 = R$ 65.654,97; 617.000 = R$ 656.549,70.
const calcular = (valor: number, data: string, tipo: ItcdTaxType = 'CAUSA_MORTIS', totalTransmitido?: number) =>
    calculateItcdForState('BA', valor, {}, data, tipo, { totalTransmitido });

describe('BA: histórico do ITD', () => {
    it.each([
        [3_282.74, 0], // abaixo de 3.085 UFIR: isento
        [3_282.75, 131.31], // 4%
        [65_654.97, 2_626.2], // 4%
        [100_000, 6_000], // 6%
        [656_549.7, 39_392.98], // 6%
        [1_000_000, 80_000], // 10% na tabela, limitados aos 8% do Senado
    ])('de 2000 a 27/12/2012, quinhão de R$ %d paga R$ %d', (quinhao, esperado) => {
        ['2000-01-01', '2005-06-15', '2012-12-27'].forEach(data =>
            expect(calcular(quinhao, data).taxAmount).toBeCloseTo(esperado, 2)
        );
    });

    it('a tabela por parentesco fica em revisão até 28/03/2013', () => {
        expect(calcular(100_000, '2013-03-28').situacaoTabela).toBe('EM_REVISAO');
        expect(calcular(100_000, '2013-03-29').situacaoTabela).toBe('PESQUISADA');
        expect(calcular(100_000, '2005-06-15').warningMessage).toContain('UFIR');
    });

    it('28/12/2012: a isenção passa a olhar a herança inteira, de até R$ 100.000,00', () => {
        expect(calcular(50_000, '2012-12-27', 'CAUSA_MORTIS', 90_000).taxAmount).toBeCloseTo(2_000, 2);
        expect(calcular(50_000, '2012-12-28', 'CAUSA_MORTIS', 90_000).taxAmount).toBe(0);
        expect(calcular(50_000, '2012-12-28', 'CAUSA_MORTIS', 150_000).taxAmount).toBeCloseTo(2_000, 2);
        // Quinhão abaixo de 3.085 UFIR em herança maior: a tabela não lhe dá alíquota.
        expect(calcular(3_000, '2012-12-28', 'CAUSA_MORTIS', 150_000).taxAmount).toBe(0);
    });

    it('29/03/2013: a faixa passa a ser a da herança inteira', () => {
        expect(calcular(150_000, '2013-03-28', 'CAUSA_MORTIS', 600_000).taxAmount).toBeCloseTo(9_000, 2); // 6%
        expect(calcular(150_000, '2013-03-29', 'CAUSA_MORTIS', 600_000).taxAmount).toBeCloseTo(12_000, 2); // 8%
    });

    it('doação: 2% até 28/03/2013 e 3,5% depois', () => {
        expect(calcular(100_000, '2000-01-01', 'DOACAO').taxAmount).toBeCloseTo(2_000, 2);
        expect(calcular(100_000, '2013-03-28', 'DOACAO').taxAmount).toBeCloseTo(2_000, 2);
        expect(calcular(100_000, '2013-03-29', 'DOACAO').taxAmount).toBeCloseTo(3_500, 2);
    });

    it('antes da tabela em UFIR o cálculo é indeterminado', () => {
        expect(calcular(100_000, '1992-07-13').vigencia).toBe('ANTERIOR');
        expect(calcular(100_000, '1992-07-14').vigencia).toBe('VIGENTE');
    });
});

import { describe, expect, it } from 'vitest';
import { calculateItcdForState } from '../../services/itcdStrategies';
import { ItcdTaxType } from '../../services/itcdStrategies/types';

const calcular = (valor: number, data: string, tipo: ItcdTaxType = 'CAUSA_MORTIS', parcelaDeMoveis?: number) =>
    calculateItcdForState('SE', valor, {}, data, tipo, { parcelaDeMoveis });
const heranca = (valor: number, data: string) => calcular(valor, data).taxAmount;
const doacao = (valor: number, data: string, parcelaDeMoveis?: number) => calcular(valor, data, 'DOACAO', parcelaDeMoveis).taxAmount;

describe('SE até 2015: 4%, com isenção de até 200 UFP/SE', () => {
    it.each(['1989-04-01', '2000-01-01', '2013-11-10', '2013-11-11', '2015-12-31'])('em %s, R$ 100.000,00 pagam 4%%', data => {
        expect(heranca(100_000, data)).toBeCloseTo(4_000, 2);
        expect(doacao(100_000, data)).toBeCloseTo(4_000, 2);
        expect(calcular(100_000, data).semUnidadeFiscal ?? false).toBe(false);
    });

    it('a UFP/SE do mês define a isenção', () => {
        // Novembro de 2013, UFP de 30,21: 200 UFP = R$ 6.042,00.
        expect(heranca(6_042, '2013-11-11')).toBe(0);
        expect(heranca(6_042.01, '2013-11-11')).toBeCloseTo(241.68, 2);
    });

    it('sem a UFP/SE da época, só o valor perto do limite de isenção fica indeterminado', () => {
        expect(calcular(5_000, '2005-06-15').semUnidadeFiscal).toBe(true);
    });

    it('antes dos efeitos da Lei nº 2.704/1989 o cálculo é indeterminado', () => {
        expect(calcular(100_000, '1989-03-31').vigencia).toBe('ANTERIOR');
    });
});

describe('SE de 2016 a 30/03/2019: Lei nº 8.044/2015', () => {
    it.each([
        // Janeiro de 2016, UFP de 35,96: 1.000 = 35.960; 3.500 = 125.860; 7.000 = 251.720; 14.000 = 503.440.
        [35_960, 0],
        [125_860, 2_517.2], // 2%
        [251_720, 10_068.8], // 4%
        [503_440, 30_206.4], // 6%
        [600_000, 48_000], // 8%
    ])('herança de R$ %d paga R$ %d', (valor, esperado) => {
        expect(heranca(valor, '2016-01-01')).toBeCloseTo(esperado, 2);
    });

    it('doação: 4% acima de 1.000 UFP/SE', () => {
        expect(doacao(35_960, '2016-01-01')).toBe(0);
        expect(doacao(100_000, '2016-01-01')).toBeCloseTo(4_000, 2);
    });

    it('de 26/12/2017 a 25/03/2018, avisa que a isenção menor já podia valer na doação', () => {
        // Dezembro de 2017, UFP de 39,53: 200 = 7.906; 1.000 = 39.530.
        expect(doacao(20_000, '2017-12-26')).toBe(0);
        expect(calcular(20_000, '2017-12-25', 'DOACAO').warningMessage ?? '').not.toContain('8.348/2017');
        expect(calcular(20_000, '2017-12-26', 'DOACAO').warningMessage).toContain('8.348/2017');
        expect(calcular(7_906, '2017-12-26', 'DOACAO').warningMessage ?? '').not.toContain('8.348/2017');
        expect(calcular(20_000, '2018-03-25', 'DOACAO').warningMessage).toContain('8.348/2017');
    });

    it('26/03/2018: a isenção volta a 200 UFP/SE, e a herança até 1.000 UFP/SE fica sem alíquota', () => {
        // Março de 2018, UFP de 39,93: 200 = 7.986; 1.000 = 39.930.
        expect(doacao(20_000, '2018-03-25')).toBe(0);
        expect(doacao(20_000, '2018-03-26')).toBeCloseTo(800, 2);
        expect(heranca(20_000, '2018-03-26')).toBe(0);
        expect(calcular(20_000, '2018-03-26').warningMessage).toContain('não lhe dá alíquota');
        expect(heranca(50_000, '2018-03-26')).toBeCloseTo(1_000, 2);
    });
});

describe('SE de 31/03/2019 a 2023', () => {
    it('Lei nº 8.498/2018: 3%, 6% e 8% para herança e doação', () => {
        // Março de 2019, UFP de 41,57: 2.417 = 100.474,69; 12.086 = 502.415,02.
        expect(heranca(100_000, '2019-03-30')).toBeCloseTo(2_000, 2);
        expect(doacao(100_000, '2019-03-30')).toBeCloseTo(4_000, 2);
        [heranca, doacao].forEach(imposto => {
            expect(imposto(8_314, '2019-03-31')).toBe(0); // 200 UFP
            expect(imposto(100_000, '2019-03-31')).toBeCloseTo(3_000, 2);
            expect(imposto(300_000, '2019-03-31')).toBeCloseTo(18_000, 2);
            expect(imposto(1_000_000, '2019-03-31')).toBeCloseTo(80_000, 2);
        });
    });

    it.each([
        ['2019-04-23', 80_000],
        ['2019-04-24', 20_000], // 2% (Lei nº 8.520/2019)
        ['2019-07-31', 20_000],
        ['2019-08-01', 80_000],
        ['2019-11-07', 80_000],
        ['2019-11-08', 30_000], // 3% (Lei nº 8.594/2019)
        ['2019-11-30', 30_000],
        ['2019-12-01', 80_000],
    ])('reduções de 2019: em %s, R$ 1.000.000,00 pagam %d', (data, esperado) => {
        expect(heranca(1_000_000, data)).toBeCloseTo(esperado, 2);
        expect(doacao(1_000_000, data)).toBeCloseTo(esperado, 2);
    });

    it('12/08/2020: a doação ganha tabela própria', () => {
        // Agosto de 2020, UFP de 43,57: 6.900 = 300.633; 46.019 = 2.005.047,83.
        expect(doacao(1_000_000, '2020-08-11')).toBeCloseTo(80_000, 2);
        expect(doacao(300_000, '2020-08-12')).toBeCloseTo(6_000, 2); // 2%
        expect(doacao(1_000_000, '2020-08-12')).toBeCloseTo(40_000, 2); // 4%
        expect(doacao(3_000_000, '2020-08-12')).toBeCloseTo(240_000, 2); // 8%
        expect(heranca(1_000_000, '2020-08-12')).toBeCloseTo(80_000, 2);
    });

    it.each([
        // 2.417 UFP/SE, o limite dos 3%: em 11/2020, UFP de 44,12; em 04/2023, de 56,80.
        ['2020-11-10', 106_638.04, 3_199.14, 6_398.28],
        ['2023-04-10', 137_285.6, 4_118.57, 8_237.14],
    ])('em %s a herança usa a UFP/SE do mês', (data, limite, noLimite, acimaDoLimite) => {
        expect(calcular(limite, data).semUnidadeFiscal).toBeFalsy();
        expect(heranca(limite, data)).toBeCloseTo(noLimite, 2);
        expect(heranca(limite + 0.01, data)).toBeCloseTo(acimaDoLimite, 2);
    });

    it('10/10/2023: isenção de 500 UFP/SE e doação de móveis a 2%', () => {
        // Outubro de 2023, UFP de 60,58: 200 = 12.116; 500 = 30.290; 6.900 = 418.002; 12.086 = 732.169,88.
        expect(heranca(20_000, '2023-10-09')).toBeCloseTo(600, 2);
        expect(heranca(20_000, '2023-10-10')).toBe(0);
        expect(doacao(1_000_000, '2023-10-09', 1)).toBeCloseTo(40_000, 2);
        expect(doacao(1_000_000, '2023-10-10', 1)).toBeCloseTo(20_000, 2);
        expect(doacao(400_000, '2023-10-10')).toBeCloseTo(8_000, 2); // 2%
        expect(doacao(700_000, '2023-10-10')).toBeCloseTo(28_000, 2); // 4%
    });

    it('até 31/12/2023 a doação de imóvel acima de 12.086 UFP/SE avisa que os 6% ainda não valiam', () => {
        expect(doacao(1_000_000, '2023-12-31')).toBeCloseTo(40_000, 2);
        expect(calcular(1_000_000, '2023-12-31', 'DOACAO').warningMessage).toContain('1º/01/2024');
        expect(doacao(1_000_000, '2024-01-01')).toBeCloseTo(60_000, 2); // 6%
    });
});

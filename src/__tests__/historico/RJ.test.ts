import { describe, expect, it } from 'vitest';
import { calculateItcdForState, getPerfilItcdUf } from '../../services/itcdStrategies';
import { ItcdDadosDoCaso } from '../../services/itcdStrategies/types';

// Valores calculados à mão a partir do texto da lei e da tabela oficial da UFIR-RJ.

const heranca = (valor: number, data: string, dados?: ItcdDadosDoCaso) => calculateItcdForState('RJ', valor, {}, data, 'CAUSA_MORTIS', dados);
const doacao = (valor: number, data: string) => calculateItcdForState('RJ', valor, {}, data, 'DOACAO');

describe('RJ até 27/03/2016: Lei nº 1.427/1989, alíquota única de 4%', () => {
    it.each(['2000-01-01', '2000-12-31', '2001-01-01', '2009-06-04', '2009-06-05', '2016-03-27'])('%s: 4% na herança e na doação', data => {
        expect(heranca(1_000_000, data).taxAmount).toBeCloseTo(40_000, 2);
        expect(doacao(1_000_000, data).taxAmount).toBeCloseTo(40_000, 2);
        expect(heranca(1_000_000, data).semUnidadeFiscal).toBeFalsy();
    });

    it('até 04/06/2009, isenta a herança de até 100 UFERJ (4.426,55 UFIR)', () => {
        // UFIR de 2000: 1,0641 x 4.426,55 = 4.710,29.
        expect(heranca(4_710.29, '2000-06-01').taxAmount).toBe(0);
        // 4.710,30 x 4%.
        expect(heranca(4_710.3, '2000-06-01').taxAmount).toBeCloseTo(188.41, 2);
        // UFIR-RJ de 2009: 1,9372 x 4.426,55 = 8.575,11.
        expect(heranca(8_575.11, '2009-06-04').taxAmount).toBe(0);
        expect(heranca(9_000, '2009-06-04').taxAmount).toBeCloseTo(360, 2);
    });

    it('desde 05/06/2009, isenta a herança de valor inferior a 5.000 UFIR-RJ', () => {
        // 5.000 x 1,9372 = 9.686,00: quem chega ao limite já paga.
        expect(heranca(9_000, '2009-06-05').taxAmount).toBe(0);
        expect(heranca(9_685.99, '2009-06-05').taxAmount).toBe(0);
        expect(heranca(9_686, '2009-06-05').taxAmount).toBeCloseTo(387.44, 2);
    });

    it('a isenção olha a herança inteira, e não o quinhão', () => {
        // 5.000 x 4%.
        expect(heranca(5_000, '2010-06-01', { totalTransmitido: 20_000 }).taxAmount).toBeCloseTo(200, 2);
    });

    it('avisa da isenção da doação em dinheiro de até 1.200 UFIR-RJ, que só existe desde 05/06/2009', () => {
        // 1.200 x 1,9372 = 2.324,64.
        expect(doacao(2_324.64, '2009-06-05').warningMessage).toContain('1.200 UFIR-RJ');
        expect(doacao(2_324.65, '2009-06-05').warningMessage ?? '').not.toContain('1.200 UFIR-RJ');
        expect(doacao(2_324.64, '2009-06-04').warningMessage ?? '').not.toContain('1.200 UFIR-RJ');
    });

    it('antes de 1993 a tabela não está registrada', () => {
        expect(heranca(1_000_000, '1992-12-31').vigencia).toBe('ANTERIOR');
        expect(heranca(1_000_000, '1993-01-01').vigencia).toBe('VIGENTE');
    });
});

describe('RJ de 28/03/2016 a 31/12/2017: 4,5% até 400.000 UFIR-RJ e 5% acima, sobre o valor inteiro', () => {
    it('faixas', () => {
        // UFIR-RJ de 2016: 3,0023 x 400.000 = 1.200.920,00.
        expect(heranca(1_000_000, '2016-03-28').taxAmount).toBeCloseTo(45_000, 2);
        expect(heranca(1_200_920, '2016-03-28').taxAmount).toBeCloseTo(54_041.4, 2);
        // 1.300.000 x 5%.
        expect(heranca(1_300_000, '2016-03-28').taxAmount).toBeCloseTo(65_000, 2);
        expect(doacao(1_300_000, '2017-12-31').taxAmount).toBeCloseTo(65_000, 2);
    });

    it('isenta a herança de até 13.000 UFIR-RJ', () => {
        // 13.000 x 3,0023 = 39.029,90.
        expect(heranca(39_029.9, '2016-03-28').taxAmount).toBe(0);
        // 39.029,91 x 4,5%.
        expect(heranca(39_029.91, '2016-03-28').taxAmount).toBeCloseTo(1_756.35, 2);
    });

    it('avisa da faixa pela totalidade só quando a herança passa de 400.000 UFIR-RJ', () => {
        expect(heranca(700_000, '2016-08-01', { totalTransmitido: 1_400_000 }).warningMessage).toContain('totalidade dos bens');
        expect(heranca(500_000, '2016-08-01', { totalTransmitido: 1_000_000 }).warningMessage ?? '').not.toContain('totalidade dos bens');
    });
});

describe('RJ de 01/01 a 15/02/2018: a faixa de 4% já valia, e as altas esperaram 90 dias', () => {
    it.each<[string, number, number]>([
        // UFIR-RJ de 2018: 3,2939. 70.000 = 230.573,00; 400.000 = 1.317.560,00.
        ['4% até 70.000 UFIR-RJ', 200_000, 8_000],
        ['4,5% até 400.000 UFIR-RJ', 1_000_000, 45_000],
        ['5% acima', 1_500_000, 75_000],
    ])('%s', (_faixa, valor, esperado) => {
        ['2018-01-01', '2018-02-15'].forEach(data => {
            expect(heranca(valor, data).taxAmount).toBeCloseTo(esperado, 2);
            expect(doacao(valor, data).taxAmount).toBeCloseTo(esperado, 2);
        });
    });
});

describe('RJ: véspera e primeiro dia de cada mudança', () => {
    it.each<[string, number, string, number, string, number]>([
        ['Lei nº 7.174/2015', 1_000_000, '2016-03-27', 40_000, '2016-03-28', 45_000],
        ['Lei nº 7.786/2017, redução', 200_000, '2017-12-31', 9_000, '2018-01-01', 8_000],
        // 1.500.000 / 3,2939 = 455.387 UFIR-RJ: 8%.
        ['Lei nº 7.786/2017, altas', 1_500_000, '2018-02-15', 75_000, '2018-02-16', 120_000],
    ])('%s', (_lei, valor, vespera, antes, inicio, depois) => {
        expect(heranca(valor, vespera).taxAmount).toBeCloseTo(antes, 2);
        expect(heranca(valor, inicio).taxAmount).toBeCloseTo(depois, 2);
    });

    it('as dívidas só passam a ser abatidas em 01/07/2016', () => {
        ['2000-06-01', '2009-06-05', '2016-03-28', '2016-06-30'].forEach(data => expect(getPerfilItcdUf('RJ', data).abateDividas).toBe(false));
        ['2016-07-01', '2018-01-01', '2018-02-16'].forEach(data => expect(getPerfilItcdUf('RJ', data).abateDividas).toBe(true));
    });
});

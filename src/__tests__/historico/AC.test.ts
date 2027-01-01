import { describe, expect, it } from 'vitest';
import { calculateItcdForState, getPerfilItcdUf } from '../../services/itcdStrategies';
import { ItcdTaxType } from '../../services/itcdStrategies/types';

// Valores calculados à mão a partir do texto da lei, e não pelo motor.
const calcular = (valor: number, data: string, tipo: ItcdTaxType = 'CAUSA_MORTIS') =>
    calculateItcdForState('AC', valor, {}, data, tipo);

describe('AC desde 2003: Leis Complementares nº 112/2002 e nº 271/2013', () => {
    it('antes de 01/01/2003 a lei não fixava alíquota, e não há tabela registrada', () => {
        expect(calcular(100_000, '2002-12-31').vigencia).toBe('ANTERIOR');
        expect(calcular(100_000, '2003-01-01').vigencia).not.toBe('ANTERIOR');
    });

    it.each(['2003-01-01', '2013-12-31', '2014-01-01', '2021-03-13'])('em %s, herança paga 4%% e doação 2%%', data => {
        expect(calcular(100_000, data).taxAmount).toBeCloseTo(4_000, 2);
        expect(calcular(100_000, data, 'DOACAO').taxAmount).toBeCloseTo(2_000, 2);
    });

    it('o relatório cita a lei de cada período', () => {
        expect(calcular(100_000, '2013-12-31').legalText).toContain('112/2002');
        expect(calcular(100_000, '2014-01-01').legalText).toContain('271/2013');
    });

    it('de 2014 a 13/03/2021 avisa da isenção dos imóveis, que o cálculo não desconta', () => {
        const aviso = (data: string, tipo?: ItcdTaxType) => calcular(100_000, data, tipo).warningMessage ?? '';
        expect(aviso('2013-12-31')).not.toContain('203.400,00');
        expect(aviso('2014-01-01')).toContain('203.400,00');
        expect(aviso('2021-03-13')).toContain('203.400,00');
        expect(aviso('2021-03-14')).not.toContain('203.400,00');
        expect(aviso('2014-01-01', 'DOACAO')).not.toContain('203.400,00');
    });

    it.each([
        ['2013-12-31', 'nº 112/2002'],
        ['2014-01-01', 'nº 271/2013'],
        ['2021-03-14', 'nº 373/2020'],
    ])('em %s abate as dívidas do espólio, pela Lei Complementar %s', (data, lei) => {
        expect(getPerfilItcdUf('AC', data).abateDividas).toBe(true);
        expect(getPerfilItcdUf('AC', data).fonteAbateDividas).toContain(lei);
    });
});

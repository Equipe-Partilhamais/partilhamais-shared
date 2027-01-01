import { describe, expect, it } from 'vitest';
import { calculateItcdForState } from '../../services/itcdStrategies';
import { getPerfilItcdUf } from '../../services/itcdStrategies/perfilUf';
import { ItcdDadosDoCaso, ItcdTaxType } from '../../services/itcdStrategies/types';
import { fiscalUnitsApi } from '../../services/fiscalUnitsApi';

const calcular = (valor: number, data: string, tipo: ItcdTaxType = 'CAUSA_MORTIS', dados?: ItcdDadosDoCaso) =>
    calculateItcdForState('PI', valor, {}, data, tipo, dados);

describe('PI: histórico do ITCMD', () => {
    it.each(['1989-03-01', '2000-01-01', '2010-12-29'])('%s: 4% para herança e doação, sem isenção por valor', data => {
        expect(calcular(1_000_000, data).taxAmount).toBeCloseTo(40_000, 2);
        expect(calcular(1_000_000, data, 'DOACAO').taxAmount).toBeCloseTo(40_000, 2);
        expect(calcular(1_000, data).taxAmount).toBeCloseTo(40, 2);
    });

    it('a Lei nº 6.043/2010 isenta quinhão e doação de até 1.000 UFR-PI', () => {
        // UFR-PI de 2010: 2,02. Limite: R$ 2.020,00.
        expect(calcular(2_020, '2010-12-29').taxAmount).toBeCloseTo(80.80, 2);
        for (const tipo of ['CAUSA_MORTIS', 'DOACAO'] as const) {
            expect(calcular(2_020, '2010-12-30', tipo).taxAmount).toBe(0);
            expect(calcular(2_020.01, '2010-12-30', tipo).taxAmount).toBeCloseTo(80.80, 2);
        }
    });

    it.each<[string, number]>([
        ['2015-12-22', 80_000], // 2.000.000 × 4%
        ['2015-12-23', 78_916], // UFR 2,71: 54.200 × 2% + 1.945.800 × 4%
        ['2016-03-21', 78_804], // UFR 2,99: 59.800 × 2% + 1.940.200 × 4%
        ['2016-03-22', 88_904], // 1.196 + 1.435.200 × 4% + 505.000 × 6%
    ])('herança de R$ 2.000.000,00 em %s: R$ %d', (data, esperado) => {
        expect(calcular(2_000_000, data).taxAmount).toBeCloseTo(esperado, 2);
    });

    it('primeira faixa da Lei nº 6.744/2015', () => {
        // UFR-PI de 2017: 3,20. 20.000 UFR = R$ 64.000,00.
        expect(calcular(64_000, '2017-06-01').taxAmount).toBeCloseTo(1_280, 2);
    });

    it('de 2015 a 2025 a faixa é a da herança inteira', () => {
        expect(calcular(1_000_000, '2016-03-22', 'CAUSA_MORTIS', { totalTransmitido: 2_000_000 }).taxAmount).toBeCloseTo(44_452, 2);
    });

    it('a doação continuou em 4% depois da Lei nº 6.744/2015', () => {
        expect(calcular(2_000_000, '2016-06-01', 'DOACAO').taxAmount).toBeCloseTo(80_000, 2);
    });

    it('avisa da regra dos 90 dias só de 23/12/2015 a 21/03/2016 e só acima de 500.000 UFR-PI', () => {
        expect(calcular(2_000_000, '2015-12-23').warningMessage).toContain('90 dias');
        expect(calcular(1_000_000, '2015-12-23').warningMessage ?? '').not.toContain('90 dias');
        expect(calcular(1_000_000, '2015-12-23', 'CAUSA_MORTIS', { totalTransmitido: 2_000_000 }).warningMessage).toContain('90 dias');
        expect(calcular(2_000_000, '2016-03-22').warningMessage ?? '').not.toContain('90 dias');
    });

    it('a isenção do quinhão passou de 1.000 para 5.000 UFR-PI em 17/11/2023', () => {
        // UFR-PI de 2023: 4,32. Limites: R$ 4.320,00 e R$ 21.600,00.
        expect(calcular(4_320, '2023-11-16').taxAmount).toBe(0);
        expect(calcular(4_320.01, '2023-11-16').taxAmount).toBeCloseTo(86.40, 2);
        expect(calcular(21_600, '2023-11-16').taxAmount).toBeCloseTo(432, 2);
        expect(calcular(21_600, '2023-11-17').taxAmount).toBe(0);
    });

    it('a lei não resolve as dívidas antes da Lei Complementar nº 327/2025', () => {
        expect(getPerfilItcdUf('PI', '2005-01-01').abateDividas).toBe('controvertido');
        expect(getPerfilItcdUf('PI', '2012-01-01').abateDividas).toBe('controvertido');
        expect(getPerfilItcdUf('PI', '2012-01-01').fonteAbateDividas).toContain('art. 9º, § 5º');
    });

    it('a UFR-PI cobre todos os anos de 2010 a 2024', () => {
        for (let ano = 2010; ano <= 2024; ano++) expect(fiscalUnitsApi.getUnit('PI', `${ano}-07-01`)?.outdated, String(ano)).toBe(false);
    });

    it('antes de 1º/03/1989 o cálculo é indeterminado', () => {
        expect(calcular(1_000_000, '1989-02-28').vigencia).toBe('ANTERIOR');
    });

    it.each(['2015-12-23', '2018-06-10', '2024-06-10', '2025-06-10', '2026-06-10'])(
        'herança com faixas avisa que a lei usa a UFR-PI da data da avaliação, no óbito de %s',
        dataDoObito => {
            expect(calcular(300_000, dataDoObito).warningMessage).toContain('data da avaliação');
            expect(calcular(1_000, dataDoObito).warningMessage ?? '').not.toContain('data da avaliação');
        },
    );
});

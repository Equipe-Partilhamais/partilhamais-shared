import { describe, expect, it } from 'vitest';
import { calculateItcdForState } from '../../services/itcdStrategies';
import { ItcdTaxType } from '../../services/itcdStrategies/types';

const calcular = (valor: number, data: string, tipo: ItcdTaxType = 'CAUSA_MORTIS', totalTransmitido?: number) =>
    calculateItcdForState('PE', valor, {}, data, tipo, { totalTransmitido });

describe('PE até 2000: Lei nº 11.413/1996', () => {
    it.each([
        // UFIR de R$ 1,0641: 10.000 = R$ 10.641,00; 50.000 = R$ 53.205,00.
        [10_641, 425.64], // 4%
        [10_641.01, 638.46], // 6%
        [53_205, 3_192.3], // 6%
        [100_000, 8_000], // 8%
    ])('valor de R$ %d paga R$ %d', (valor, esperado) => {
        expect(calcular(valor, '2000-01-01').taxAmount).toBeCloseTo(esperado, 2);
        expect(calcular(valor, '2000-12-31', 'DOACAO').taxAmount).toBeCloseTo(esperado, 2);
    });

    it('a faixa da herança é a do total transmitido, e a tabela fica em revisão pelo parentesco', () => {
        const resultado = calcular(10_000, '2000-12-31', 'CAUSA_MORTIS', 100_000);
        expect(resultado.taxAmount).toBeCloseTo(800, 2); // 8%
        expect(resultado.situacaoTabela).toBe('EM_REVISAO');
    });

    it('antes de 1997 o cálculo é indeterminado', () => {
        expect(calcular(100_000, '1996-12-31').vigencia).toBe('ANTERIOR');
    });
});

describe('PE de 2001 a 2015: alíquotas únicas', () => {
    it.each([
        ['2001-01-01', 5_000, 5_000],
        ['2008-03-31', 5_000, 5_000],
        ['2008-04-01', 5_000, 2_000],
        ['2010-03-31', 5_000, 2_000],
        ['2010-04-01', 5_000, 2_000],
        ['2015-12-31', 5_000, 2_000],
    ])('em %s, R$ 100.000,00 pagam %d de herança e %d de doação', (data, heranca, doacao) => {
        expect(calcular(100_000, data).taxAmount).toBeCloseTo(heranca, 2);
        expect(calcular(100_000, data, 'DOACAO').taxAmount).toBeCloseTo(doacao, 2);
        expect(calcular(100_000, data).situacaoTabela).toBe('PESQUISADA');
    });
});

describe('PE de 2016 a 2024: Lei nº 15.601/2015', () => {
    it.each([
        [50_000, 0],
        [50_000.01, 1_000], // 2%
        [200_000, 4_000], // 2%
        [200_000.01, 8_000], // 4%
        [300_000, 12_000], // 4%
        [400_000, 24_000], // 6%
        [500_000, 40_000], // 8%
    ])('em 2016, quinhão de R$ %d paga R$ %d', (quinhao, esperado) => {
        ['2016-01-01', '2016-12-31'].forEach(data => expect(calcular(quinhao, data).taxAmount).toBeCloseTo(esperado, 2));
        expect(calcular(quinhao, '2016-06-15').situacaoTabela).toBe('PESQUISADA');
    });

    it.each([
        // Primeiro limite de cada ano, a 2%, e um centavo acima, a 4%.
        ['2017-01-01', 213_980, 4_279.6, 8_559.2],
        ['2018-01-01', 219_971.44, 4_399.43, 8_798.86],
        ['2019-01-01', 228_880.28, 4_577.61, 9_155.21],
        ['2020-01-01', 236_364.67, 4_727.29, 9_454.59],
        ['2021-01-01', 246_551.99, 4_931.04, 9_862.08],
        ['2022-01-01', 273_031.67, 5_460.63, 10_921.27],
        ['2023-01-01', 289_140.55, 5_782.81, 11_565.62],
        ['2024-12-31', 302_672.31, 6_053.45, 12_106.89],
    ])('%s: os limites corrigidos pelo IPCA valem e não travam a minuta', (data, primeiroLimite, noLimite, acimaDoLimite) => {
        expect(calcular(primeiroLimite, data).taxAmount).toBeCloseTo(noLimite, 2);
        expect(calcular(primeiroLimite + 0.01, data).taxAmount).toBeCloseTo(acimaDoLimite, 1);
        expect(calcular(primeiroLimite, data).situacaoTabela).toBe('PESQUISADA');
    });

    it.each(['2017', '2018', '2020', '2024'])('%s: avisa que os limites foram calculados', ano => {
        (['CAUSA_MORTIS', 'DOACAO'] as const).forEach(tipo =>
            expect(calcular(200_000, `${ano}-06-15`, tipo).warningMessage).toContain(`limites das faixas de ${ano} foram calculados`));
    });

    it.each(['2016', '2019', '2021', '2022', '2023'])('%s: a tabela foi publicada em reais e não leva o aviso', ano => {
        expect(calcular(200_000, `${ano}-06-15`).warningMessage ?? '').not.toContain('foram calculados');
    });

    it('2025 tem limites publicados e sai da revisão', () => {
        expect(calcular(317_412.45, '2025-01-01').situacaoTabela).toBe('PESQUISADA');
    });
});

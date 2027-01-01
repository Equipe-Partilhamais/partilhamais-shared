import { describe, expect, it } from 'vitest';
import { calculateItcdForState } from '../../services/itcdStrategies';
import { ItcdTaxType } from '../../services/itcdStrategies/types';

// Valores calculados à mão a partir do texto da lei, e não pelo motor.
const calcular = (valor: number, data: string, tipo: ItcdTaxType = 'CAUSA_MORTIS') =>
    calculateItcdForState('RS', valor, {}, data, tipo);
const heranca = (valor: number, data: string) => calcular(valor, data).taxAmount;
const doacao = (valor: number, data: string) => calcular(valor, data, 'DOACAO').taxAmount;

describe('RS de 1998 a 2000: Lei nº 11.074/1997, limites em UFIR', () => {
    // UFIR de 2000: 1,0641. 60.000 = 63.846,00; 80.000 = 85.128,00; 100.000 = 106.410,00; 120.000 = 127.692,00;
    // 130.000 = 138.333,00; 140.000 = 148.974,00; 150.000 = 159.615,00; 160.000 = 170.256,00.
    it.each([
        [63_846, 0], // isento até 60.000 UFIR
        [70_000, 700], // 1%
        [100_000, 2_000], // 2%
        [120_000, 3_600], // 3%
        [130_000, 5_200], // 4%
        [140_000, 7_000], // 5%
        [150_000, 9_000], // 6%
        [165_000, 11_550], // 7%
        [200_000, 16_000], // 8%
    ])('herança de %d paga %d', (valor, esperado) => {
        expect(heranca(valor, '2000-05-10')).toBeCloseTo(esperado, 2);
    });

    it.each([
        [100_000, 3_000], // 3% até 120.000 UFIR
        [130_000, 5_200], // 4%
        [140_000, 7_000], // 5%
        [150_000, 9_000], // 6%
        [165_000, 11_550], // 7%
        [200_000, 16_000], // 8%
    ])('doação de %d paga %d', (valor, esperado) => {
        expect(doacao(valor, '2000-05-10')).toBeCloseTo(esperado, 2);
    });

    it('o índice é a UFIR, com esse nome', () => {
        expect(calcular(200_000, '2000-05-10').fiscalUnitUsed).toEqual(expect.objectContaining({ name: 'UFIR', value: 1.0641, outdated: false }));
    });
});

describe('RS de 2001 a 30/12/2009: limites convertidos em UPF-RS pela Lei nº 11.561/2000', () => {
    // UPF-RS de 2005: 9,1641. 10.509 = 96.305,53; 14.012 = 128.407,37; 17.515 = 160.509,21; 21.018 = 192.611,05;
    // 22.769 = 208.657,39; 24.521 = 224.712,90; 26.272 = 240.759,24; 28.024 = 256.814,74.
    it.each([
        [96_305.53, 0],
        [96_306, 963.06], // 1% sobre tudo
        [128_408, 2_568.16], // 2%
        [180_000, 5_400], // 3%
        [200_000, 8_000], // 4%
        [220_000, 11_000], // 5%
        [235_000, 14_100], // 6%
        [250_000, 17_500], // 7%
        [300_000, 24_000], // 8%
    ])('herança de %d paga %d', (valor, esperado) => {
        expect(heranca(valor, '2005-05-10')).toBeCloseTo(esperado, 2);
    });

    it.each([
        [180_000, 5_400], // 3%
        [200_000, 8_000], // 4%
        [220_000, 11_000], // 5%
        [235_000, 14_100], // 6%
        [250_000, 17_500], // 7%
        [300_000, 24_000], // 8%
    ])('doação de %d paga %d', (valor, esperado) => {
        expect(doacao(valor, '2005-05-10')).toBeCloseTo(esperado, 2);
    });

    it('avisa que a lei mede a faixa pelo índice da data da avaliação', () => {
        expect(calcular(300_000, '2005-05-10').warningMessage).toContain('data da avaliação');
        expect(calcular(300_000, '2005-05-10', 'DOACAO').warningMessage).toContain('data da avaliação');
        // Doação na primeira faixa: índice maior não a muda de faixa.
        expect(calcular(180_000, '2005-05-10', 'DOACAO').warningMessage ?? '').not.toContain('data da avaliação');
    });
});

describe('RS de 31/12/2009 a 31/03/2010: a redução vale na hora, a alta espera 90 dias', () => {
    // UPF-RS de 2010: 11,5241. 10.509 = 121.106,77; 14.012 = 161.475,69; 17.515 = 201.844,61; 21.018 = 242.213,53.
    it.each([
        [121_000, 0],
        [150_000, 1_500], // 1%
        [180_000, 3_600], // 2%
        [220_000, 6_600], // 3%
        [1_000_000, 40_000], // 4%, em vez de 8%
    ])('herança de %d paga %d', (valor, esperado) => {
        expect(heranca(valor, '2010-02-01')).toBeCloseTo(esperado, 2);
    });

    it('doação paga 3% em qualquer valor', () => {
        expect(doacao(1_000_000, '2010-02-01')).toBeCloseTo(30_000, 2);
    });
});

describe('RS de 01/04/2010 a 2015: Lei nº 13.337/2009', () => {
    it('herança: isenta até 10.509 UPF-RS por quinhão e 4% acima', () => {
        // UPF-RS de 2012: 12,9911 x 10.509 = 136.523,47.
        expect(heranca(136_523.47, '2012-05-10')).toBe(0);
        expect(heranca(140_000, '2012-05-10')).toBeCloseTo(5_600, 2);
        expect(heranca(1_000_000, '2012-05-10')).toBeCloseTo(40_000, 2);
    });

    it('doação: 3%', () => {
        expect(doacao(1_000, '2012-05-10')).toBeCloseTo(30, 2);
        expect(doacao(1_000_000, '2012-05-10')).toBeCloseTo(30_000, 2);
    });
});

describe('RS: véspera e primeiro dia de cada mudança', () => {
    it.each([
        // 65.000 passa de 60.000 UFIR (63.846,00) e não passa de 10.509 UPF-RS de 2001 (6,4425 = 67.704,23).
        ['UFIR para UPF-RS', 65_000, '2000-12-31', 650, '2001-01-01', 0],
        ['8% para 4%', 1_000_000, '2009-12-30', 80_000, '2009-12-31', 40_000],
        ['1% para 4%', 150_000, '2010-03-31', 1_500, '2010-04-01', 6_000],
        // 1.000.000 / 17,1441 = 58.329 UPF-RS: 6%.
        ['4% para a tabela de 2016', 1_000_000, '2015-12-31', 40_000, '2016-01-01', 60_000],
    ])('herança, %s', (_mudanca, valor, vespera, antes, inicio, depois) => {
        expect(heranca(valor, vespera)).toBeCloseTo(antes, 2);
        expect(heranca(valor, inicio)).toBeCloseTo(depois, 2);
    });

    it('doação', () => {
        expect(doacao(1_000_000, '2009-12-30')).toBeCloseTo(80_000, 2);
        expect(doacao(1_000_000, '2009-12-31')).toBeCloseTo(30_000, 2);
        expect(doacao(1_000_000, '2015-12-31')).toBeCloseTo(30_000, 2);
        expect(doacao(1_000_000, '2016-01-01')).toBeCloseTo(40_000, 2);
    });

    it('antes de 1998 não há tabela registrada', () => {
        expect(calcular(1_000_000, '1997-12-31').vigencia).toBe('ANTERIOR');
        expect(calcular(1_000_000, '1998-01-01').vigencia).toBe('VIGENTE');
    });
});

describe('RS desde 2016: a faixa também é medida pelo índice da data da avaliação', () => {
    it.each(['2016-06-10', '2018-06-10', '2026-06-10'])('herança com imposto avisa, no óbito de %s', dataDoObito => {
        expect(calcular(300_000, dataDoObito).warningMessage).toContain('data da avaliação');
    });

    it('doação na alíquota maior avisa; na menor não, porque índice maior não a muda', () => {
        expect(calcular(1_000_000, '2018-06-10', 'DOACAO').warningMessage).toContain('data da avaliação');
        expect(calcular(100_000, '2018-06-10', 'DOACAO').warningMessage ?? '').not.toContain('data da avaliação');
    });

    it('herança isenta não avisa', () => {
        expect(calcular(10_000, '2018-06-10').warningMessage ?? '').not.toContain('data da avaliação');
    });
});

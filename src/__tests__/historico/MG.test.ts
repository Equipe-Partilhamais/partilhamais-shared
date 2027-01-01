import { describe, expect, it } from 'vitest';
import { calculateItcdForState, getPerfilItcdUf } from '../../services/itcdStrategies';
import { ItcdDadosDoCaso, ItcdTaxType } from '../../services/itcdStrategies/types';

// Valores calculados à mão a partir do texto da lei, e não pelo motor.
const calcular = (valor: number, data: string, tipo: ItcdTaxType = 'CAUSA_MORTIS', dadosDoCaso: ItcdDadosDoCaso = {}) =>
    calculateItcdForState('MG', valor, {}, data, tipo, dadosDoCaso);
const heranca = (valor: number, data: string, totalTransmitido = valor) => calcular(valor, data, 'CAUSA_MORTIS', { totalTransmitido }).taxAmount;
const doacao = (valor: number, data: string, totalTransmitido = valor) => calcular(valor, data, 'DOACAO', { totalTransmitido }).taxAmount;
const avisoDoDesconto = (valor: number, data: string) =>
    calculateItcdForState('MG', valor, { applyInventoryDiscount: true }, data, 'CAUSA_MORTIS').warningMessage ?? '';

describe('MG de 1997 a 2003: Lei nº 12.426/1996, faixa a faixa em UFIR', () => {
    // UFIR de 2000: 1,0641. Imposto acumulado no fim de cada faixa, em UFIR:
    // 20.000 = 200; 40.000 = 500; 80.000 = 1.300; 160.000 = 3.700; 350.000 = 11.300; 650.000 = 26.300; 1.000.000 = 47.300.
    it.each([
        [30_000, 350], // 200 + 10.000 × 1,5%
        [60_000, 900], // 500 + 20.000 × 2%
        [100_000, 1_900], // 1.300 + 20.000 × 3%
        [200_000, 5_300], // 3.700 + 40.000 × 4%
        [500_000, 18_800], // 11.300 + 150.000 × 5%
        [800_000, 35_300], // 26.300 + 150.000 × 6%
        [1_200_000, 61_300], // 47.300 + 200.000 × 7%
    ])('herança de %d UFIR paga %d UFIR', (valorEmUfir, impostoEmUfir) => {
        expect(heranca(valorEmUfir * 1.0641, '2000-05-10')).toBeCloseTo(impostoEmUfir * 1.0641, 2);
    });

    it('a isenção olha a herança inteira: até 25.000 UFIR (R$ 26.602,50) ninguém paga', () => {
        expect(heranca(26_602.5, '2000-05-10')).toBe(0);
        expect(heranca(13_301.25, '2000-05-10', 26_602.5)).toBe(0);
        // Quinhão de 15.000 UFIR numa herança de 30.000: 15.000 × 1% = 150 UFIR.
        expect(heranca(15_961.5, '2000-05-10', 31_923)).toBeCloseTo(159.62, 2);
    });

    // Acumulado da doação, em UFIR: 10.000 = 150; 20.000 = 350; 40.000 = 950; 100.000 = 3.350.
    it.each([
        [10_000, 0], // isenta por quinhão
        [15_000, 250], // 150 + 5.000 × 2%
        [30_000, 650], // 350 + 10.000 × 3%
        [70_000, 2_150], // 950 + 30.000 × 4%
        [200_000, 8_350], // 3.350 + 100.000 × 5%
    ])('doação de %d UFIR paga %d UFIR, sem desconto', (valorEmUfir, impostoEmUfir) => {
        const resultado = calcular(valorEmUfir * 1.0641, '2000-05-10', 'DOACAO');
        expect(resultado.taxAmount).toBeCloseTo(impostoEmUfir * 1.0641, 2);
        expect(resultado.discountValue).toBe(0);
    });

    it('UFIR até 2000, UFEMG desde 2002; 2001 não tem valor achado e sai indeterminado', () => {
        expect(calcular(100_000, '2000-12-31').fiscalUnitUsed).toEqual(expect.objectContaining({ name: 'UFIR', value: 1.0641, outdated: false }));
        expect(calcular(100_000, '2001-06-01').semUnidadeFiscal).toBe(true);
        expect(calcular(100_000, '2002-01-01').fiscalUnitUsed).toEqual(expect.objectContaining({ name: 'UFEMG', value: 1.0641, outdated: false }));
    });
});

describe('MG de 2004 a 27/03/2008: Lei nº 14.941/2003, alíquota da faixa sobre o valor inteiro', () => {
    it('muda em 01/01/2004', () => {
        // 124.900 / 1,249 = 100.000 UFEMG: 1.900 × 1,249. No dia seguinte, 86.370 UFEMG: 3%.
        expect(heranca(124_900, '2003-12-31')).toBeCloseTo(2_373.1, 2);
        expect(heranca(124_900, '2004-01-01')).toBeCloseTo(3_747, 2);
    });

    // UFEMG de 2004: 1,4461. 90.000 = 130.149,00; 450.000 = 650.745,00; 900.000 = 1.301.490,00.
    it.each([
        [130_149, 3_904.47], // 3%
        [130_200, 5_208], // 4%
        [650_745, 26_029.8], // 4%
        [651_000, 32_550], // 5%
        [1_301_490, 65_074.5], // 5%
        [1_302_000, 78_120], // 6%
    ])('herança de %d paga %d', (valor, esperado) => {
        expect(heranca(valor, '2004-05-10')).toBeCloseTo(esperado, 2);
    });

    it('a faixa da herança é a do total transmitido, e não a do quinhão', () => {
        // 700.000 / 1,4461 = 484.061 UFEMG: 5% sobre o quinhão de 100.000.
        expect(heranca(100_000, '2004-05-10', 700_000)).toBeCloseTo(5_000, 2);
        // 700.000 / 1,8122 = 386.271 UFEMG: 4%.
        expect(heranca(100_000, '2008-03-27', 700_000)).toBeCloseTo(4_000, 2);
    });

    it.each([
        [14_461, 0], // isenta até 10.000 UFEMG
        [20_000, 400], // 2%
        [130_149, 2_602.98], // 2%
        [130_200, 5_208], // 4%
    ])('doação de %d paga %d, sem desconto', (valor, esperado) => {
        const resultado = calcular(valor, '2004-05-10', 'DOACAO');
        expect(resultado.taxAmount).toBeCloseTo(esperado, 2);
        expect(resultado.discountValue).toBe(0);
    });

    it('até 2005 a isenção da doação soma os donatários; desde 2006 é por donatário', () => {
        // Dois donatários com 10.000 cada. 10.000 UFEMG: R$ 16.175 em 2005 e R$ 16.528 em 2006.
        expect(doacao(10_000, '2005-12-31', 20_000)).toBeCloseTo(200, 2);
        expect(doacao(10_000, '2006-01-01', 20_000)).toBe(0);
    });
});

describe('MG desde 28/03/2008: alíquota única de 5% (Lei nº 17.272/2007)', () => {
    it('a herança muda de 3% para 5%', () => {
        expect(heranca(100_000, '2008-03-27')).toBeCloseTo(3_000, 2);
        expect(heranca(100_000, '2008-03-28')).toBeCloseTo(5_000, 2);
    });

    it('a doação passa a 5%, com metade do imposto até 90.000 UFEMG (R$ 163.098,00 em 2008)', () => {
        expect(doacao(100_000, '2008-03-27')).toBeCloseTo(2_000, 2);
        expect(doacao(100_000, '2008-03-28')).toBeCloseTo(2_500, 2);
        expect(doacao(163_098, '2008-03-28')).toBeCloseTo(4_077.45, 2);
        expect(doacao(163_200, '2008-03-28')).toBeCloseTo(8_160, 2);
    });

    it('o limite do desconto usa a UFEMG do ano da doação', () => {
        // 90.000 × 5,2797 = 475.173,00 em 2024.
        expect(doacao(475_173, '2024-06-10')).toBeCloseTo(11_879.33, 1);
        expect(doacao(476_000, '2024-06-10')).toBeCloseTo(23_800, 2);
    });
});

describe('MG: o desconto por prazo da herança é o da data do óbito', () => {
    it('1997 a 2003: 25%, 20%, 15% e 10% em 90, 120, 150 e 180 dias', () => {
        // 100.000 UFIR: imposto de 2.021,79. × 0,75 = 1.516,34; × 0,80 = 1.617,43; × 0,85 = 1.718,52; × 0,90 = 1.819,61.
        const aviso = avisoDoDesconto(106_410, '2000-05-10');
        [
            ['08/08/2000', '1.516,34'],
            ['07/09/2000', '1.617,43'],
            ['07/10/2000', '1.718,52'],
            ['06/11/2000', '1.819,61'],
        ].forEach(([prazo, valor]) => {
            expect(aviso).toContain(prazo);
            expect(aviso).toContain(valor);
        });
        expect(avisoDoDesconto(124_900, '2003-12-31')).toContain('Desconto não calculado');
    });

    it('de 01/01/2004 a 03/03/2005 a lei só autorizava o desconto, sem regulamento: nada é projetado', () => {
        expect(avisoDoDesconto(100_000, '2004-01-01')).not.toContain('Desconto');
        expect(avisoDoDesconto(100_000, '2005-03-03')).not.toContain('Desconto');
    });

    it('de 04/03/2005 a 17/06/2009: 20%, 15% e 10% em 30, 60 e 90 dias', () => {
        // Imposto de 3.000: 2.400, 2.550 e 2.700.
        const aviso = avisoDoDesconto(100_000, '2005-03-04');
        [
            ['03/04/2005', '2.400,00'],
            ['03/05/2005', '2.550,00'],
            ['02/06/2005', '2.700,00'],
        ].forEach(([prazo, valor]) => {
            expect(aviso).toContain(prazo);
            expect(aviso).toContain(valor);
        });
        expect(avisoDoDesconto(100_000, '2009-06-17')).toContain('4.000,00');
    });

    it('desde 18/06/2009: 15% em 90 dias', () => {
        const aviso = avisoDoDesconto(100_000, '2009-06-18');
        expect(aviso).toContain('16/09/2009');
        expect(aviso).toContain('4.250,00');
        expect(aviso).not.toContain('4.000,00');
    });
});

describe('MG: dívidas e cobertura', () => {
    it('o abatimento de qualquer dívida comprovada só tem regra desde 29/12/2007', () => {
        expect(getPerfilItcdUf('MG', '2000-05-10').abateDividas).toBe('controvertido');
        expect(getPerfilItcdUf('MG', '2007-12-28').abateDividas).toBe('controvertido');
        expect(getPerfilItcdUf('MG', '2007-12-29').abateDividas).toBe(true);
        expect(getPerfilItcdUf('MG', '2026-05-10').abateDividas).toBe(true);
    });

    it('a cobertura começa em 01/01/1997', () => {
        expect(calcular(100_000, '1996-12-31').vigencia).toBe('ANTERIOR');
        expect(calcular(100_000, '1997-01-01').vigencia).toBe('VIGENTE');
    });
});

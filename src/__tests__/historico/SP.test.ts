import { describe, expect, it } from 'vitest';
import { calculateItcdForState, exigeConfirmacaoNaMinuta, getPerfilItcdUf } from '../../services/itcdStrategies';
import { ItcdDadosDoCaso } from '../../services/itcdStrategies/types';

// Valores calculados à mão a partir do texto da lei e da tabela oficial da UFESP.

const heranca = (valor: number, data: string, dados?: ItcdDadosDoCaso) => calculateItcdForState('SP', valor, {}, data, 'CAUSA_MORTIS', dados);
const doacao = (valor: number, data: string, dados?: ItcdDadosDoCaso) => calculateItcdForState('SP', valor, {}, data, 'DOACAO', dados);

describe('SP até 31/12/2000: Lei nº 9.591/1966, 4% só sobre imóveis', () => {
    it('cobra 4% do imóvel herdado ou doado', () => {
        expect(heranca(1_000_000, '2000-01-01').taxAmount).toBeCloseTo(40_000, 2);
        expect(doacao(1_000_000, '2000-12-31').taxAmount).toBeCloseTo(40_000, 2);
    });

    it('não cobra sobre bens móveis', () => {
        expect(doacao(1_000_000, '2000-06-01', { parcelaDeMoveis: 1 }).taxAmount).toBe(0);
        // Metade em imóveis: 500.000 x 4%.
        expect(doacao(1_000_000, '2000-06-01', { parcelaDeMoveis: 0.5 }).taxAmount).toBeCloseTo(20_000, 2);
    });

    it('trava a minuta, porque o cálculo da herança não separa os móveis', () => {
        expect(exigeConfirmacaoNaMinuta('SP', '2000-12-31')).toBe(true);
        expect(exigeConfirmacaoNaMinuta('SP', '2001-01-01')).toBe(false);
    });

    it('antes de 1982 a tabela não está registrada', () => {
        expect(heranca(1_000_000, '1981-12-31').vigencia).toBe('ANTERIOR');
        expect(heranca(1_000_000, '1982-01-01').vigencia).toBe('VIGENTE');
    });
});

describe('SP em 2001: 2,5% até 12.000 UFESP e 4% acima, só sobre o excedente da isenção', () => {
    // UFESP de 2001: 9,83. Isenção da herança: 7.500 x 9,83 = 73.725,00. Faixa: 12.000 x 9,83 = 117.960,00.
    const OBITO = '2001-06-15';

    it('herança: isenta até o limite e, acima, só o excedente é tributado', () => {
        expect(heranca(73_725, OBITO).taxAmount).toBe(0);
        // 1.000 x 2,5%.
        expect(heranca(74_725, OBITO).taxAmount).toBeCloseTo(25, 2);
    });

    it('herança na primeira faixa', () => {
        // (150.000 - 73.725) x 2,5% = 76.275 x 2,5%.
        expect(heranca(150_000, OBITO).taxAmount).toBeCloseTo(1_906.875, 3);
    });

    it('herança na segunda faixa', () => {
        // 926.275 tributáveis: 117.960 x 2,5% = 2.949,00 + 808.315 x 4% = 32.332,60.
        expect(heranca(1_000_000, OBITO).taxAmount).toBeCloseTo(35_281.6, 2);
    });

    it('a isenção é do espólio, e cada herdeiro deduz a fração do seu quinhão', () => {
        // 500.000 - 36.862,50 = 463.137,50: 2.949,00 + 345.177,50 x 4% = 13.807,10.
        expect(heranca(500_000, OBITO, { totalTransmitido: 1_000_000 }).taxAmount).toBeCloseTo(16_756.1, 2);
    });

    it('doação: deduz 2.500 UFESP por donatário', () => {
        // 2.500 x 9,83 = 24.575,00.
        expect(doacao(24_575, OBITO).taxAmount).toBe(0);
        // 75.425 x 2,5%.
        expect(doacao(100_000, OBITO).taxAmount).toBeCloseTo(1_885.625, 3);
        // 975.425 tributáveis: 2.949,00 + 857.465 x 4% = 34.298,60.
        expect(doacao(1_000_000, OBITO).taxAmount).toBeCloseTo(37_247.6, 2);
    });
});

describe('SP: véspera e primeiro dia de cada lei', () => {
    it.each<[string, number, number]>([
        ['2000-12-31', 40_000, 40_000],
        ['2001-01-01', 35_281.6, 37_247.6],
        ['2001-12-31', 35_281.6, 37_247.6],
        ['2002-01-01', 40_000, 40_000],
    ])('%s: herança de R$ 1 milhão paga R$ %d; doação, R$ %d', (data, daHeranca, daDoacao) => {
        expect(heranca(1_000_000, data).taxAmount).toBeCloseTo(daHeranca, 2);
        expect(doacao(1_000_000, data).taxAmount).toBeCloseTo(daDoacao, 2);
    });

    it('desde 2002, a doação acima de 2.500 UFESP paga sobre tudo', () => {
        // UFESP de 2002: 10,52 x 2.500 = 26.300,00.
        expect(doacao(26_300, '2002-01-01').taxAmount).toBe(0);
        expect(doacao(26_300.01, '2002-01-01').taxAmount).toBeCloseTo(1_052, 2);
        // UFESP de 2024: 35,36 x 2.500 = 88.400,00.
        expect(doacao(88_400, '2024-12-31').taxAmount).toBe(0);
        expect(doacao(88_400.01, '2024-12-31').taxAmount).toBeCloseTo(3_536, 2);
    });

    it('nenhuma das leis abate dívidas', () => {
        ['2000-06-01', '2001-06-01', '2002-06-01'].forEach(data => expect(getPerfilItcdUf('SP', data).abateDividas).toBe(false));
    });
});

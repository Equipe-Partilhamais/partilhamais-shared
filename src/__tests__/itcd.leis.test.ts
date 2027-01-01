import { describe, expect, it } from 'vitest';
import { calculateItcdForState, exigeConfirmacaoNaMinuta, LEIS_ITCD } from '../services/itcdStrategies';
import { ItcdDadosDoCaso, ItcdTaxType } from '../services/itcdStrategies/types';
import { UF } from '../types';

// Valores calculados à mão a partir do texto de cada lei, e não pelo motor. Óbito ou doação em
// 01/03/2026, um só beneficiário de R$ 1.000.000,00, salvo indicação em contrário.

const MARCO_DE_2026 = '2026-03-01';

const imposto = (uf: UF, valor: number, data = MARCO_DE_2026, tipo: ItcdTaxType = 'CAUSA_MORTIS', dados?: ItcdDadosDoCaso) =>
    calculateItcdForState(uf, valor, {}, data, tipo, dados);

const heranca = (uf: UF, valor: number, data?: string, dados?: ItcdDadosDoCaso) => imposto(uf, valor, data, 'CAUSA_MORTIS', dados).taxAmount;
const doacao = (uf: UF, valor: number, data?: string, dados?: ItcdDadosDoCaso) => imposto(uf, valor, data, 'DOACAO', dados).taxAmount;

describe('herança de R$ 1.000.000,00 para um herdeiro, óbito em março de 2026', () => {
    it.each<[UF, number]>([
        ['AC', 38_000],
        ['AL', 40_000],
        ['AM', 0],
        ['AP', 60_000],
        ['BA', 80_000],
        ['CE', 67_654.51],
        ['DF', 40_000],
        ['ES', 40_000],
        ['GO', 63_500],
        ['MA', 60_000],
        ['MG', 50_000],
        ['MS', 60_000],
        ['MT', 12_318.80],
        ['PA', 39_216.68],
        ['PB', 49_500],
        ['PE', 45_400],
        ['PI', 44_160],
        ['PR', 40_000],
        ['RJ', 60_000],
        ['RN', 35_000],
        ['RO', 40_000],
        ['RR', 40_000],
        ['RS', 50_000],
        ['SC', 65_600],
        ['SE', 80_000],
        ['SP', 40_000],
        ['TO', 60_000],
    ])('%s: R$ %d', (uf, esperado) => {
        expect(heranca(uf, 1_000_000)).toBeCloseTo(esperado, 1);
    });

    it('AP: a faixa é a da UPF/AP do mês do óbito', () => {
        // 1.000.000 / 4,7211 = 211.815 UPF (6%); em dezembro, 1.000.000 / 5,0671 = 197.351 UPF (5%).
        expect(heranca('AP', 1_000_000, '2026-12-10')).toBeCloseTo(50_000, 2);
        expect(imposto('AP', 1_000_000).situacaoTabela).toBe('PESQUISADA');
        expect(doacao('AP', 1_000_000)).toBeCloseTo(40_000, 2);
        expect(imposto('AP', 1_000_000, '2027-01-10').semUnidadeFiscal).toBe(true);
    });

    it('AP: avisa sobre a totalidade dos bens e sobre os 90 dias da alta de 2025', () => {
        const comVarios = { totalTransmitido: 1_000_000 };
        expect(imposto('AP', 500_000, MARCO_DE_2026, 'CAUSA_MORTIS', comVarios).warningMessage).toContain('totalidade dos bens');
        expect(imposto('AP', 1_000_000).warningMessage).not.toContain('totalidade dos bens');
        expect(imposto('AP', 1_000_000, '2025-03-19').warningMessage).toContain('regra dos 90 dias');
        expect(imposto('AP', 1_000_000, '2025-03-20').warningMessage ?? '').not.toContain('regra dos 90 dias');
        // Até 100.000 UPF a tabela nova não passa dos 4% da lei anterior.
        expect(imposto('AP', 400_000, '2025-02-10').warningMessage ?? '').not.toContain('regra dos 90 dias');
        expect(imposto('AP', 400_000, '2025-02-10', 'DOACAO').warningMessage).toContain('regra dos 90 dias');
    });
});

describe('a tabela é a da data do fato gerador', () => {
    it.each<[string, UF, string, string, number, number]>([
        ['AC', 'AC', '2021-03-13', '2021-03-14', 40_000, 38_000],
        ['AL acima de R$ 1 milhão', 'AL', '2025-03-31', '2025-04-01', 80_000, 120_000],
        ['BA', 'BA', '2025-03-26', '2025-03-27', 80_000, 80_000],
        ['GO', 'GO', '2015-12-31', '2016-01-01', 40_000, 63_500],
        ['MS', 'MS', '2027-03-31', '2027-04-01', 60_000, 57_000],
        ['PB', 'PB', '2023-03-10', '2023-03-11', 69_700, 49_500],
        ['PE', 'PE', '2025-12-31', '2026-01-01', 80_000, 45_400],
        ['RN', 'RN', '2016-01-27', '2016-01-28', 30_000, 35_000],
    ])('%s', (_nome, uf, vespera, inicio, antes, depois) => {
        const valor = uf === 'AL' ? 2_000_000 : 1_000_000;
        expect(heranca(uf, valor, vespera)).toBeCloseTo(antes, 2);
        expect(heranca(uf, valor, inicio)).toBeCloseTo(depois, 2);
    });

    it('sem data usa a tabela em vigor na leitura da lei, e não a que só começa depois', () => {
        const semData = calculateItcdForState('MS', 1_000_000, {});
        expect(semData.taxAmount).toBeCloseTo(60_000, 2);
        expect(semData.vigencia).toBe('SEM_DATA');
    });
});

describe('Ceará', () => {
    const UFIRCE_2026 = 6.29872;
    const UFIRCE_2027 = 6.60208;

    it('até 2026, cada herdeiro deduz 7.000 Ufirces, qualquer que seja o quinhão', () => {
        expect(2 * heranca('CE', 500_000)).toBeCloseTo(55_309.02, 1);
    });

    it('quem recebe até 7.000 Ufirces é isento; acima, só o excedente é tributado', () => {
        expect(heranca('CE', 44_091.04)).toBe(0);
        expect(heranca('CE', 44_091.04 + 1_000)).toBeCloseTo(20, 2);
    });

    it('desde 2027 a dedução some de quem chega à faixa de 8%', () => {
        const comDeducao = heranca('CE', 40_000 * UFIRCE_2027, '2027-05-01');
        const semDeducao = heranca('CE', 40_001 * UFIRCE_2027, '2027-05-01');
        // 33.000 Ufirces tributáveis: 200 + 400 + 780 = 1.380. Sem dedução, 40.001: 1.800,08.
        expect(comDeducao / UFIRCE_2027).toBeCloseTo(1_380, 2);
        expect(semDeducao / UFIRCE_2027).toBeCloseTo(1_800.08, 2);
    });

    it('o óbito de 2027 é convertido pela Ufirce de 2027', () => {
        // 1.800 Ufirces nas três primeiras faixas + 8% do que passa de 40.000: 11.883,74 + 58.873,34
        expect(heranca('CE', 1_000_000, '2027-01-10')).toBeCloseTo(70_757.09, 2);
        expect(imposto('CE', 1_000_000, '2027-01-10').semUnidadeFiscal).toBe(false);
    });

    it('avisa dos 90 dias até 21/03/2027 e, depois, só na faixa em que a lei é ambígua', () => {
        expect(imposto('CE', 1_000_000, '2027-03-21').warningMessage).toContain('regra dos 90 dias');
        expect(imposto('CE', 1_000_000, '2027-03-22').warningMessage ?? '').not.toContain('regra dos 90 dias');
        expect(imposto('CE', 45_000 * UFIRCE_2027, '2027-03-22').warningMessage).toContain('antes ou depois da dedução');
    });

    it('com um só herdeiro, quinhão e totalidade são o mesmo valor e não há aviso', () => {
        expect(imposto('CE', 500_000).warningMessage).toBeUndefined();
        expect(imposto('CE', 500_000, MARCO_DE_2026, 'CAUSA_MORTIS', { totalTransmitido: 1_000_000 }).warningMessage).toContain('totalidade dos bens');
    });

    it('doação: faixas de 25.000, 150.000 e 250.000 Ufirces, sem dedução', () => {
        // 158.762,42 Ufirces: 500 + 5.000 + 525,75 = 6.025,75.
        expect(doacao('CE', 1_000_000)).toBeCloseTo(6_025.7452 * UFIRCE_2026, 0);
    });
});

describe('isenção por valor', () => {
    it.each<[string, UF, ItcdTaxType, number, number, string?]>([
        ['BA: quinhão até R$ 100 mil', 'BA', 'CAUSA_MORTIS', 100_000, 4_000],
        ['DF: até R$ 176.080,78', 'DF', 'CAUSA_MORTIS', 176_080.78, 7_043.23],
        ['ES: doação até 5.000 VRTE', 'ES', 'DOACAO', 24_691.50, 987.66],
        ['GO: até R$ 20 mil', 'GO', 'CAUSA_MORTIS', 20_000, 400],
        ['MA: doação até 21 salários mínimos', 'MA', 'DOACAO', 34_041, 340.41],
        ['MG: doação até 10.000 UFEMG', 'MG', 'DOACAO', 57_899, 1_447.48],
        ['MS: até R$ 100 mil', 'MS', 'CAUSA_MORTIS', 100_000, 6_000],
        ['MS: até R$ 50 mil antes de junho de 2023', 'MS', 'CAUSA_MORTIS', 50_000, 3_000, '2022-03-01'],
        ['RO: até 62 UPF', 'RO', 'CAUSA_MORTIS', 7_716.52, 154.33],
        ['SC: até R$ 20 mil', 'SC', 'CAUSA_MORTIS', 20_000, 200],
        ['SE: até 500 UFP', 'SE', 'CAUSA_MORTIS', 40_345, 1_210.35],
        ['SP: doação até 2.500 UFESP', 'SP', 'DOACAO', 96_050, 3_842],
        ['TO: até R$ 25 mil', 'TO', 'CAUSA_MORTIS', 25_000, 500],
    ])('%s: no limite não paga; um centavo acima paga sobre tudo', (_nome, uf, tipo, limite, impostoLogoAcima, data) => {
        expect(imposto(uf, limite, data, tipo).taxAmount).toBe(0);
        expect(imposto(uf, limite + 0.01, data, tipo).taxAmount).toBeCloseTo(impostoLogoAcima, 1);
    });

    it('RR: 50 UFERR exatas já pagam, porque a lei isenta só o valor inferior', () => {
        expect(heranca('RR', 27_028.49)).toBe(0);
        expect(heranca('RR', 27_028.50)).toBeCloseTo(1_081.14, 2);
    });

    it('RO: 6.170 UPF exatas já pagam 4%', () => {
        expect(heranca('RO', 767_918.19)).toBeCloseTo(767_918.19 * 0.03, 2);
        expect(heranca('RO', 767_918.20)).toBeCloseTo(767_918.20 * 0.04, 2);
    });

    it('MT e PE: a primeira faixa é isenta para todos', () => {
        expect(heranca('PE', 80_000)).toBe(0);
        expect(heranca('PE', 81_000)).toBeCloseTo(20, 2);
        expect(heranca('MT', 384_060)).toBe(0);
    });

    it('a isenção pelo total da herança não olha o quinhão', () => {
        const metadeDe = (totalTransmitido: number) => ({ totalTransmitido });
        expect(heranca('AM', 500_000, MARCO_DE_2026, metadeDe(1_000_000))).toBe(0);
        expect(heranca('AM', 500_000, MARCO_DE_2026, metadeDe(1_000_000.01))).toBeCloseTo(10_000, 2);
        expect(heranca('PI', 37_125, MARCO_DE_2026, metadeDe(74_250))).toBe(0);
        expect(heranca('PI', 37_125.01, MARCO_DE_2026, metadeDe(74_250.02))).toBeCloseTo(742.5, 2);
        expect(heranca('RJ', 32_242.60, MARCO_DE_2026, metadeDe(64_485.20))).toBe(0);
        expect(heranca('MA', 25_936, MARCO_DE_2026, metadeDe(51_872))).toBe(0);
        expect(heranca('AL', 75_240, '2026-11-10', metadeDe(150_480))).toBe(0);
        expect(heranca('AL', 75_240, '2026-11-09', metadeDe(150_480))).toBeCloseTo(3_009.6, 2);
    });
});

describe('o que cada lei tem de próprio', () => {
    it('AC mede a faixa pelo total e reparte o imposto pelo que cada um recebe', () => {
        // R$ 2 milhões: 1.450.000 a 4% + 500.000 a 5% = 83.000; metade para cada um.
        expect(heranca('AC', 1_000_000, MARCO_DE_2026, { totalTransmitido: 2_000_000 })).toBeCloseTo(41_500, 2);
    });

    it('AC cobra 8% do colateral; SC cobrava até 17/09/2024', () => {
        expect(heranca('AC', 1_000_000, MARCO_DE_2026, { colateral: true })).toBeCloseTo(80_000, 2);
        expect(heranca('SC', 1_000_000, '2024-09-17', { colateral: true })).toBeCloseTo(80_000, 2);
        expect(heranca('SC', 1_000_000, '2024-09-18', { colateral: true })).toBeCloseTo(65_600, 2);
    });

    it('BA até 26/03/2025 mede a faixa pela herança inteira', () => {
        expect(heranca('BA', 150_000, '2025-03-26', { totalTransmitido: 600_000 })).toBeCloseTo(12_000, 2);
        expect(heranca('BA', 150_000, '2025-03-27', { totalTransmitido: 600_000 })).toBeCloseTo(6_000, 2);
    });

    it('PI até 21/12/2025 mede a faixa pela herança inteira', () => {
        // UFR 4,74. Total de R$ 1 milhão: 47.400 a 2% + 663.600 a 4% + 289.000 a 6% = 44.832.
        expect(heranca('PI', 500_000, '2025-12-21', { totalTransmitido: 1_000_000 })).toBeCloseTo(22_416, 2);
        // Quinhão de R$ 500 mil: 47.400 a 2% + 452.600 a 4% = 19.052.
        expect(heranca('PI', 500_000, '2025-12-22', { totalTransmitido: 1_000_000 })).toBeCloseTo(19_052, 2);
    });

    it('SE separa imóveis e móveis na doação', () => {
        expect(doacao('SE', 1_000_000)).toBeCloseTo(60_000, 2);
        expect(doacao('SE', 1_000_000, MARCO_DE_2026, { parcelaDeMoveis: 1 })).toBeCloseTo(20_000, 2);
        // R$ 500 mil em imóveis = 6.196,55 UFP, 2%; R$ 500 mil em móveis, 2%.
        expect(doacao('SE', 1_000_000, MARCO_DE_2026, { parcelaDeMoveis: 0.5 })).toBeCloseTo(20_000, 2);
    });

    it('MG dá 50% de desconto na doação de até 90.000 UFEMG', () => {
        expect(doacao('MG', 521_091)).toBeCloseTo(13_027.28, 1);
        expect(doacao('MG', 522_000)).toBeCloseTo(26_100, 2);
    });

    it('TO não dá alíquota à doação entre R$ 1.000,01 e R$ 25.000,00: não cobra e avisa', () => {
        const resultado = imposto('TO', 10_000, MARCO_DE_2026, 'DOACAO');
        expect(resultado.taxAmount).toBe(0);
        expect(resultado.warningMessage).toContain('não lhe dá alíquota');
    });

    it.each<[UF, number, string]>([
        ['AC', 73_500, '500 + 3.000 + 6.000 + 64.000'],
        ['AL', 20_000, '2% sobre tudo'],
        ['BA', 40_000, '4% sobre tudo'],
        ['MA', 20_000, '2% sobre tudo'],
        ['MS', 30_000, '3% sobre tudo'],
        ['MT', 32_318.80, '128.020 a 2% + 743.960 a 4%'],
        ['PB', 37_500, '2.500 + 35.000'],
        ['PI', 39_010, '49.500 a 2% + 950.500 a 4%'],
    ])('doação de R$ 1.000.000,00 em %s: R$ %d (%s)', (uf, esperado) => {
        expect(doacao(uf, 1_000_000)).toBeCloseTo(esperado, 1);
    });
});

describe('avisos: só quando o ponto muda o imposto do caso', () => {
    it('lei com alíquota sobre o total avisa da LC 227/2026 desde 14/01/2026', () => {
        expect(imposto('RS', 1_000_000, '2026-01-13').warningMessage).not.toContain('227/2026');
        expect(imposto('RS', 1_000_000, '2026-01-14').warningMessage).toContain('227/2026');
        expect(imposto('BA', 150_000).warningMessage).toBeUndefined();
        expect(imposto('SP', 1_000_000).warningMessage).toBeUndefined();
    });

    it('DF e RR: a dúvida é sobre a isenção, e só aparece quando ela foi aplicada', () => {
        const comVarios = { totalTransmitido: 400_000 };
        expect(imposto('DF', 100_000, MARCO_DE_2026, 'CAUSA_MORTIS', comVarios).warningMessage).toContain('6.466/2019');
        expect(imposto('DF', 200_000, MARCO_DE_2026, 'CAUSA_MORTIS', comVarios).warningMessage).toBeUndefined();
        expect(imposto('RR', 20_000, MARCO_DE_2026, 'CAUSA_MORTIS', comVarios).warningMessage).toContain('50 UFERR');
    });

    it('índice não publicado só pesa quando ainda pode mudar o imposto', () => {
        // A isenção do ES é de cerca de R$ 25 mil: uma doação de R$ 1 milhão não depende da VRTE.
        expect(imposto('ES', 1_000_000, '2028-02-01', 'DOACAO').warningMessage).toBeUndefined();
        expect(imposto('ES', 26_000, '2028-02-01', 'DOACAO').semUnidadeFiscal).toBe(true);
        expect(imposto('PA', 1_000_000, '2028-02-01').semUnidadeFiscal).toBe(true);
    });
});

describe('texto do fundamento', () => {
    it('MA: escreve o salário mínimo no plural', () => {
        expect(imposto('MA', 1_000_000).legalText).toContain('32 salários mínimos');
    });
});

describe('registro das leis', () => {
    const ufs = Object.keys(LEIS_ITCD) as UF[];

    it('tem as 27 UFs, com norma, artigo, endereço e data de leitura em cada tabela', () => {
        expect(ufs).toHaveLength(27);
        ufs.forEach(uf =>
            LEIS_ITCD[uf].tabelas.forEach(tabela => {
                expect(tabela.norma, uf).toMatch(/nº/);
                expect(tabela.url, uf).toMatch(/^https?:\/\//);
                expect(tabela.consultadaEm, uf).toMatch(/^\d{4}-\d{2}-\d{2}$/);
                expect(tabela.causaMortis.artigos, uf).not.toBe('');
                expect(tabela.doacao.artigos, uf).not.toBe('');
            })
        );
    });

    it('as tabelas estão em ordem de data e as faixas, em ordem de valor e de alíquota, com a última sem limite', () => {
        ufs.forEach(uf => {
            const inicios = LEIS_ITCD[uf].tabelas.map(tabela => tabela.desde);
            expect(inicios, uf).toEqual([...new Set(inicios)].sort());
            LEIS_ITCD[uf].tabelas.flatMap(tabela => [tabela.causaMortis, tabela.doacao]).forEach(({ faixas }) => {
                expect(faixas[faixas.length - 1].ate, uf).toBe(Infinity);
                faixas.slice(1).forEach((faixa, indice) => {
                    expect(faixa.ate, uf).toBeGreaterThan(faixas[indice].ate);
                    expect(faixa.aliquota, uf).toBeGreaterThan(faixas[indice].aliquota);
                });
            });
        });
    });

    it('só AM está em revisão, e só ela trava a minuta', () => {
        expect(ufs.filter(uf => exigeConfirmacaoNaMinuta(uf, MARCO_DE_2026))).toEqual(['AM']);
        expect(exigeConfirmacaoNaMinuta('AP', '2024-12-31')).toBe(false);
    });
});

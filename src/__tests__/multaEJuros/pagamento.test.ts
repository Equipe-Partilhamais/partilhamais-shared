import { describe, expect, it } from 'vitest';
import { calcularMultaEJuros, EntradaMultaEJuros } from '../../services/multaEJuros';
import type { UF } from '../../types';

/** Conta de dias própria do teste, para não conferir o código com ele mesmo. */
const depoisDe = (data: string, dias: number): string => new Date(Date.parse(`${data}T00:00:00Z`) + dias * 86_400_000).toISOString().slice(0, 10);

const pagar = (uf: UF, dataVencimento: string, dataPagamento: string, resto: Partial<EntradaMultaEJuros> = {}) =>
    calcularMultaEJuros({ uf, impostoDevido: 10_000, dataObito: '2024-10-01', dataVencimento, dataPagamento, ...resto });

const DE_033_ATE_20: [number, number][] = [[1, 33], [2, 66], [60, 1_980], [61, 2_000], [400, 2_000]];

describe('multa de mora, lei atual, sobre R$ 10.000,00', () => {
    // [UF, [dias de atraso, multa]]: o primeiro dia, os dois lados de cada degrau e o teto.
    it.each<[UF, [number, number][]]>([
        ['AL', DE_033_ATE_20],
        ['AM', DE_033_ATE_20],
        ['AP', DE_033_ATE_20],
        ['BA', [[1, 11], [90, 990], [91, 1_000], [400, 1_000]]],
        ['CE', [[1, 15], [99, 1_485], [100, 1_500], [101, 1_500]]],
        ['DF', [[1, 500], [30, 500], [31, 1_000], [400, 1_000]]],
        ['ES', [[1, 33], [60, 1_980], [61, 2_000], [400, 2_000]]],
        ['GO', DE_033_ATE_20],
        ['MA', [[1, 200], [400, 200]]],
        ['MG', [[1, 15], [30, 450], [31, 900], [60, 900], [61, 1_200], [400, 1_200]]],
        ['MS', [[1, 1_000], [400, 1_000]]],
        ['MT', [[1, 33.3], [60, 1_998], [61, 2_000], [400, 2_000]]],
        ['PA', [[1, 10], [119, 1_190], [120, 1_200], [121, 1_200]]],
        ['PB', DE_033_ATE_20],
        ['PE', [[1, 25], [59, 1_475], [60, 1_500], [61, 1_500]]],
        ['PI', DE_033_ATE_20],
        ['PR', [[1, 33], [30, 990], [31, 1_000], [400, 1_000]]],
        ['RJ', DE_033_ATE_20],
        ['RN', [[1, 33], [12, 396], [13, 400], [400, 400]]],
        ['RO', DE_033_ATE_20],
        ['RR', [[1, 300], [30, 300], [31, 600], [60, 600], [61, 900], [400, 900]]],
        ['RS', [[1, 33.4], [59, 1_970.6], [60, 2_000], [400, 2_000]]],
        ['SC', [[1, 30], [66, 1_980], [67, 2_000], [400, 2_000]]],
        // 4% ao mês, por dia na fração: 1 dia = 4/30 = 0,133333%; 31 dias = um mês (10/04); 90 dias = dois meses e 29 dias
        ['SE', [[1, 13.33], [31, 400], [90, 1_186.67], [92, 1_200], [400, 1_200]]],
        ['SP', DE_033_ATE_20],
        ['TO', [[1, 20], [30, 600], [31, 1_000], [400, 1_000]]],
    ])('%s', (uf, casos) => {
        const vencimento = '2025-03-10';
        expect(pagar(uf, vencimento, vencimento).multaDeMora).toMatchObject({ valor: 0, status: 'EM_DIA' });
        casos.forEach(([dias, valor]) => {
            const { multaDeMora } = pagar(uf, vencimento, depoisDe(vencimento, dias));
            expect(multaDeMora.valor, `${dias} dias`).toBe(valor);
            expect(multaDeMora.diasDeAtraso).toBe(dias);
        });
    });

    it('AC: 0,33% ao dia até 30%, para vencimentos desde 01/07/2025', () => {
        const vencimento = '2025-08-04';
        const esperados: [number, number][] = [[1, 33], [90, 2_970], [91, 3_000], [400, 3_000]];
        esperados.forEach(([dias, valor]) => expect(pagar('AC', vencimento, depoisDe(vencimento, dias)).multaDeMora.valor).toBe(valor));
        expect(pagar('AC', '2025-03-10', '2025-06-10').multaDeMora).toMatchObject({ valor: null, status: 'INDETERMINADO' });
    });
});

describe('multa de mora pela lei do primeiro dia de atraso', () => {
    it.each<[UF, string, number, number]>([
        // 0,11% ao dia, até 10% (LC nº 112/2002) e até 20% (LC nº 271/2013)
        ['AC', '2010-03-10', 400, 1_000],
        ['AC', '2015-03-10', 400, 2_000],
        ['AC', '2015-03-10', 10, 110],
        // 3% ao mês: um mês e 15 dias = 4,5%; teto de 12%
        ['GO', '2018-03-12', 46, 450],
        ['GO', '2018-03-12', 400, 1_200],
        // 0,3% ao dia, até 21%
        ['CE', '2012-03-12', 70, 2_100],
        ['CE', '2012-03-12', 400, 2_100],
        // 20% de uma vez
        ['ES', '2005-03-10', 1, 2_000],
        ['MA', '2005-03-10', 1, 2_000],
        // 10%, 20% e 40%
        ['SE', '2010-03-10', 15, 1_000],
        ['SE', '2010-03-10', 16, 2_000],
        ['SE', '2010-03-10', 46, 4_000],
    ])('%s, vencimento em %s, %s dias: %s', (uf, vencimento, dias, valor) => {
        expect(pagar(uf, vencimento, depoisDe(vencimento, dias), { dataObito: undefined }).multaDeMora.valor).toBe(valor);
    });

    it('CE: a lei de 2027 manteve 0,15% ao dia, até 15%', () => {
        expect(pagar('CE', '2026-12-30', '2027-02-10').multaDeMora.valor).toBe(630); // 42 dias × 0,15%
        expect(pagar('CE', '2026-12-31', '2027-02-10').multaDeMora).toMatchObject({ valor: 615, regras: [expect.objectContaining({ norma: 'Lei/CE nº 20.075/2026' })] });
        expect(pagar('CE', '2027-01-10', depoisDe('2027-01-10', 101)).multaDeMora.valor).toBe(1_500);
    });

    it('TO: a SELIC vale desde 01/05/2023; abril de 2023 ainda segue a regra anterior', () => {
        const abril = pagar('TO', '2023-04-28', '2023-08-10', { dataObito: '2022-10-01' });
        // Maio 1,12 + junho 1,07 + julho 1,07 + 1% de agosto; falta abril, que dependia do IGP-DI.
        expect(abril.jurosDeMora).toMatchObject({ valor: 426, status: 'PARCIAL' });
        expect(abril.avisos.some(({ mensagem }) => mensagem.includes('até 30/04/2023'))).toBe(true);
        expect(pagar('TO', '2023-05-02', '2023-08-10', { dataObito: '2022-10-01' }).jurosDeMora).toMatchObject({ valor: 314, status: 'CALCULADO' });
    });

    it('MT: o pagamento tem teto de 180 dias do óbito, desde 2004, sem virar o vencimento', () => {
        // 02/01/2025 + 180 dias = 01/07/2025
        const semVencimento = calcularMultaEJuros({ uf: 'MT', impostoDevido: 10_000, dataObito: '2025-01-02', dataPagamento: '2025-08-01' });
        expect(semVencimento.vencimento).toMatchObject({ data: null, origem: 'NAO_INFORMADO', limiteLegal: '2025-07-01' });
        const avisaDoLimite = (dataVencimento: string) =>
            pagar('MT', dataVencimento, '2025-09-01', { dataObito: '2025-01-02' }).avisos.some(({ codigo }) => codigo === 'DATA_INCONSISTENTE');
        expect(avisaDoLimite('2025-07-01')).toBe(false);
        expect(avisaDoLimite('2025-07-02')).toBe(true);
        const em2003 = calcularMultaEJuros({ uf: 'MT', impostoDevido: 10_000, dataObito: '2003-06-01', dataPagamento: '2004-08-01' });
        expect(em2003.vencimento.limiteLegal).toBeUndefined();
    });

    it('SE: vencimento em fim de semana só passa para o dia útil seguinte dentro do mesmo mês', () => {
        // 10/05/2025 e 31/05/2025 são sábados.
        expect(pagar('SE', '2025-05-10', '2025-05-12').multaDeMora.status).toBe('EM_DIA');
        expect(pagar('SE', '2025-05-31', '2025-06-02').multaDeMora.status).not.toBe('EM_DIA');
    });

    it('RR: avisa que a LC nº 387/2026 pode dispensar a multa de mora, e mantém os juros', () => {
        const ressalvas = pagar('RR', '2026-11-10', '2027-01-15').avisos.filter(({ codigo }) => codigo === 'RESSALVA');
        expect(ressalvas).toHaveLength(1);
        expect(ressalvas[0].mensagem).toContain('denúncia espontânea');
        expect(ressalvas[0].mensagem).not.toContain('não foi lida');
    });

    it('RJ e MG: a regra depende da data do óbito, que é pedida quando falta', () => {
        expect(pagar('RJ', '2025-03-10', '2025-04-10', { dataObito: undefined }).multaDeMora.status).toBe('NAO_INFORMADO');
        expect(pagar('MG', '2025-03-10', '2025-04-10', { dataObito: undefined }).multaDeMora.status).toBe('NAO_INFORMADO');
        expect(pagar('RJ', '2025-03-10', '2025-04-10', { dataObito: '2012-05-01' }).multaDeMora.status).toBe('INDETERMINADO');
    });

    it('RN: desde 11/03/2027 a multa de 20% é cobrada uma só vez', () => {
        const comum = { dataObito: '2027-04-01' };
        const inventarioAtrasado = pagar('RN', '2027-07-12', '2027-07-13', { ...comum, dataAberturaInventario: '2027-06-01' });
        expect(inventarioAtrasado.aberturaDoInventario.valor).toBe(2_000);
        expect(inventarioAtrasado.multaDeMora).toMatchObject({ valor: 0, status: 'NAO_PREVISTO' });
        const inventarioEmDia = pagar('RN', '2027-07-12', '2027-07-13', { ...comum, dataAberturaInventario: '2027-05-31' });
        expect(inventarioEmDia.multaDeMora.valor).toBe(2_000);
    });

    it('RR, MS, GO, PR e RO: mostram a outra leitura da multa de mora', () => {
        const outra = (uf: UF) => pagar(uf, '2025-03-10', '2025-03-30').multaDeMora;
        expect(outra('RR')).toMatchObject({ valor: 300, controvertido: true, valorPelaOutraLeitura: 5_000 });
        expect(outra('MS')).toMatchObject({ valor: 1_000, controvertido: true, valorPelaOutraLeitura: 1_500 });
        expect(outra('GO')).toMatchObject({ valor: 660, controvertido: true, valorPelaOutraLeitura: 0 });
        expect(outra('PR')).toMatchObject({ valor: 660, controvertido: true, valorPelaOutraLeitura: 0 });
        // 20 dias × 5%/30 = 3,333333%
        expect(outra('RO')).toMatchObject({ valor: 660, controvertido: true, valorPelaOutraLeitura: 333.33 });
    });
});

// SELIC usada à mão: 01/2025 1,01 · 02/2025 0,99 · 03/2025 0,96 · 04/2025 1,06 · 05/2025 1,14 · 06/2025 1,10.
describe('juros de mora, lei atual, sobre R$ 10.000,00', () => {
    const ABRIL_A_JUNHO = 1.06 + 1.14 + 1.10; // 3,30

    it('a soma escrita à mão confere', () => expect(ABRIL_A_JUNHO).toBeCloseTo(3.3, 10));

    it.each<UF>(['AM', 'AP', 'BA', 'CE', 'DF', 'GO', 'MS', 'MT', 'PB', 'PI', 'PR', 'RJ', 'RO', 'RS', 'SC', 'TO'])(
        '%s: SELIC de abril a junho mais 1%% em julho = 4,30%%',
        uf => {
            const { jurosDeMora } = pagar(uf, '2025-03-10', '2025-07-15');
            expect(jurosDeMora).toMatchObject({ valor: 430, percentual: 4.3, status: 'CALCULADO', mesesDeAtraso: 4 });
            expect(jurosDeMora.meses).toEqual([
                { mes: '2025-04', percentual: 1.06, origem: 'SELIC' },
                { mes: '2025-05', percentual: 1.14, origem: 'SELIC' },
                { mes: '2025-06', percentual: 1.1, origem: 'SELIC' },
                { mes: '2025-07', percentual: 1, origem: 'TAXA_DA_LEI' },
            ]);
        }
    );

    it('AC: vencimento em agosto de 2025, SELIC de 09 a 11/2025 (1,22 + 1,28 + 1,05) mais 1% = 4,55%', () => {
        expect(pagar('AC', '2025-08-04', '2025-12-10').jurosDeMora).toMatchObject({ valor: 455, percentual: 4.55 });
    });

    it.each<[UF, string, number]>([
        ['SP', '1% do resto de março + 3,30 + 1% de julho', 530],
        ['PA', '1% do resto de março + 3,30 + 1% de julho', 530],
        ['AL', '1% do mês do vencimento + 3,30 + 1% de julho', 530],
        ['MA', 'SELIC de março (0,96) + 3,30 + 1% de julho', 526],
        ['PE', 'só a SELIC de abril a junho', 330],
    ])('%s: %s', (uf, _, valor) => {
        expect(pagar(uf, '2025-03-10', '2025-07-15').jurosDeMora).toMatchObject({ valor, status: 'CALCULADO' });
    });

    it('MG: os juros também incidem sobre a multa de mora', () => {
        // Multa de 12% = 1.200,00. (10.000 + 1.200) × 4,30% = 481,60
        expect(pagar('MG', '2025-03-10', '2025-07-15').jurosDeMora).toMatchObject({ valor: 481.6, percentual: 4.3, status: 'CALCULADO' });
    });

    it('SP: nenhum mês vale menos de 1%', () => {
        // Janeiro 1% (fração), fevereiro 0,99 → 1%, março 0,96 → 1%, abril 1% = 4%
        const { jurosDeMora } = pagar('SP', '2025-01-15', '2025-04-10');
        expect(jurosDeMora.valor).toBe(400);
        expect(jurosDeMora.meses!.map(({ origem }) => origem)).toEqual(['TAXA_DA_LEI', 'MINIMO_DA_LEI', 'MINIMO_DA_LEI', 'TAXA_DA_LEI']);
    });

    it('SP e PA: vencimento no último dia do mês não deixa fração', () => {
        // SELIC de abril (1,06) mais 1% em maio
        expect(pagar('SP', '2025-03-31', '2025-05-05').jurosDeMora.valor).toBe(206);
        expect(pagar('PA', '2025-03-31', '2025-05-05').jurosDeMora.valor).toBe(206);
    });

    it('ES: variação do VMAC até o mês anterior ao do pagamento, mais 1%', () => {
        // VMAC de 06/2025 ÷ VMAC de 03/2025 = 5,2030 ÷ 5,0607 = 1,028118640; 2,811864% + 1% = 3,811864%
        expect(pagar('ES', '2025-03-10', '2025-07-15').jurosDeMora).toMatchObject({ valor: 381.19, status: 'CALCULADO', controvertido: true });
        expect(pagar('ES', '2025-03-10', '2025-04-15').jurosDeMora.valor).toBe(100);
        expect(pagar('ES', '2023-11-10', '2025-04-15', { dataObito: '2023-06-01' }).jurosDeMora).toMatchObject({ valor: null, status: 'INDETERMINADO' });
    });

    it('RN: SELIC desde o mês do vencimento, mínimo de 1%, e correção que fica faltando', () => {
        // Março 0,96 → 1% + 3,30 + 1% = 5,30%
        const resultado = pagar('RN', '2025-03-10', '2025-07-15');
        expect(resultado.jurosDeMora).toMatchObject({ valor: 530, status: 'PARCIAL' });
        expect(resultado.totalCompleto).toBe(false);
    });

    it('RR: 1% por mês ou fração, de data a data, e correção que fica faltando', () => {
        // 10/03 a 10/07 = 4 meses; 15/07 = mais uma fração: 5%
        expect(pagar('RR', '2025-03-10', '2025-07-15').jurosDeMora).toMatchObject({ valor: 500, status: 'PARCIAL' });
        expect(pagar('RR', '2025-03-10', '2025-07-10').jurosDeMora).toMatchObject({ valor: 400, controvertido: true, valorPelaOutraLeitura: 500 });
        expect(pagar('RR', '2025-03-10', '2025-03-11').jurosDeMora.valor).toBe(100);
    });

    it('SE: a lei só corrige pela UFP/SE, e o valor fica em aberto, nunca zero', () => {
        const resultado = pagar('SE', '2025-08-11', '2025-11-10');
        expect(resultado.jurosDeMora).toMatchObject({ valor: null, status: 'INDETERMINADO' });
        expect(resultado.faltando.join()).toContain('UFP/SE');
    });

    it('pago no prazo, não há juros em nenhuma UF que tenha regra', () => {
        (['SP', 'MG', 'RN', 'RR', 'SE', 'ES', 'AL', 'MA'] as const).forEach(uf =>
            expect(pagar(uf, '2025-03-10', '2025-03-10').jurosDeMora).toMatchObject({ valor: 0, status: 'EM_DIA' }));
    });

    it('atraso dentro do próprio mês do vencimento', () => {
        const noMesmoMes = (uf: UF) => pagar(uf, '2025-03-10', '2025-03-20').jurosDeMora.valor;
        (['AM', 'DF', 'GO', 'MG', 'MS', 'MT', 'PB', 'PE', 'PI', 'RJ', 'RO', 'RS', 'SC'] as const).forEach(uf => expect(noMesmoMes(uf), uf).toBe(0));
        (['AL', 'AP', 'MA', 'PA', 'RN', 'RR', 'SP'] as const).forEach(uf => expect(noMesmoMes(uf), uf).toBe(100));
    });
});

describe('juros mês a mês, quando falta uma parte ou a lei muda', () => {
    it('mês sem SELIC publicada: calcula até o último e diz o que falta, sem projetar', () => {
        const resultado = pagar('SP', '2026-10-15', '2027-03-10');
        // Outubro 1% (fração) + novembro 0,97 → 1% + dezembro 1,12 + 1% de março; janeiro e fevereiro de 2027 faltam
        expect(resultado.jurosDeMora).toMatchObject({ valor: 412, status: 'PARCIAL' });
        expect(resultado.jurosDeMora.meses!.map(({ mes }) => mes)).toEqual(['2026-10', '2026-11', '2026-12', '2027-03']);
        const aviso = resultado.avisos.find(({ codigo }) => codigo === 'SELIC_NAO_PUBLICADA')!;
        expect(aviso.mensagem).toContain('de 01/2027 a 02/2027');
        expect(aviso.mensagem).toContain('12/2026');
        expect(resultado.totalCompleto).toBe(false);
    });

    it('MT: só os meses desde março de 2024 têm regra que dispensa a correção', () => {
        // Vencimento em 10/01/2024: janeiro e fevereiro faltam; SELIC de março (0,83) e abril (0,89) mais 1% em maio = 2,72%
        const resultado = pagar('MT', '2024-01-10', '2024-05-10', { dataObito: '2023-10-02' });
        expect(resultado.jurosDeMora).toMatchObject({ valor: 272, status: 'PARCIAL' });
        expect(resultado.avisos.map(({ codigo }) => codigo)).toEqual(expect.arrayContaining(['CORRECAO_NAO_CALCULADA', 'MUDANCA_DE_LEI']));
    });

    it('MG: o mínimo de 1% ao mês valeu até 05/03/2012', () => {
        // Vencimento em 10/01/2012 e pagamento em 10/05/2012. Multa de 12%: base de 11.200,00.
        // Fevereiro 0,75 → 1%; março 0,82 → 1% (a regra do dia 1º); abril 0,71; maio 1% = 3,71% → 415,52
        expect(pagar('MG', '2012-01-10', '2012-05-10', { dataObito: '2011-07-14' }).jurosDeMora).toMatchObject({ valor: 415.52, percentual: 3.71 });
    });

    it('CE: em 2027 os juros seguem pela SELIC, e só falta o mês ainda não publicado', () => {
        // SELIC de novembro (0,97) e dezembro (1,12) de 2026, mais 1% em fevereiro = 3,09%; a de janeiro de 2027 não saiu
        const resultado = pagar('CE', '2026-10-13', '2027-02-10');
        expect(resultado.jurosDeMora).toMatchObject({ valor: 309, status: 'PARCIAL' });
        expect(resultado.avisos.map(({ codigo }) => codigo)).toContain('SELIC_NAO_PUBLICADA');
    });
});

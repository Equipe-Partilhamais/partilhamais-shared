import { describe, expect, it } from 'vitest';
import { calcularMultaEJuros, EntradaMultaEJuros } from '../../services/multaEJuros';
import type { UF } from '../../types';

const abrir = (uf: UF, dataObito: string, dataAberturaInventario: string, resto: Partial<EntradaMultaEJuros> = {}) =>
    calcularMultaEJuros({ uf, impostoDevido: 10_000, dataObito, dataAberturaInventario, dataPagamento: '2026-06-10', ...resto }).aberturaDoInventario;

const declarar = (uf: UF, dataObito: string, dataEntregaDeclaracao: string, resto: Partial<EntradaMultaEJuros> = {}) =>
    calcularMultaEJuros({
        uf,
        impostoDevido: 10_000,
        dataObito,
        dataEntregaDeclaracao,
        dataPagamento: '2026-06-10',
        via: 'EXTRAJUDICIAL',
        ...resto,
    }).declaracao!;

describe('multa por atraso na abertura do inventário, lei atual', () => {
    // [UF, óbito, [data da abertura, multa sobre R$ 10.000,00]]. O primeiro par é o último dia do
    // prazo; o segundo, o primeiro dia de atraso; depois vêm os dois lados de cada degrau.
    it.each<[UF, string, [string, number][]]>([
        // dois meses: 20%
        ['AL', '2025-01-03', [['2025-03-03', 0], ['2025-03-04', 2_000], ['2026-03-04', 2_000]]],
        // 60 dias: 10%; 120 do óbito: 20%
        ['AM', '2025-01-02', [['2025-03-03', 0], ['2025-03-04', 1_000], ['2025-05-02', 1_000], ['2025-05-03', 2_000], ['2026-05-03', 2_000]]],
        // 60 dias: 10%; 180 de atraso: 20%
        ['AP', '2025-01-02', [['2025-03-03', 0], ['2025-03-04', 1_000], ['2025-08-30', 1_000], ['2025-08-31', 2_000], ['2026-05-03', 2_000]]],
        // 60 dias: 5%
        ['BA', '2025-01-02', [['2025-03-03', 0], ['2025-03-04', 500], ['2026-03-04', 500]]],
        // dois meses: 10%; 180 dias do óbito: 20%
        ['CE', '2025-01-03', [['2025-03-03', 0], ['2025-03-04', 1_000], ['2025-07-02', 1_000], ['2025-07-03', 2_000], ['2026-07-03', 2_000]]],
        // 60 dias: 10%
        ['ES', '2025-01-02', [['2025-03-03', 0], ['2025-03-04', 1_000], ['2026-03-04', 1_000]]],
        // dois meses: 0,33% ao dia (30 dias = 9,9%), até 10%
        ['MA', '2025-01-03', [['2025-03-03', 0], ['2025-03-04', 33], ['2025-04-02', 990], ['2025-04-03', 1_000], ['2026-03-04', 1_000]]],
        // dois meses: 20%
        ['MS', '2025-01-03', [['2025-03-03', 0], ['2025-03-04', 2_000], ['2026-03-04', 2_000]]],
        // 120 dias: 5%; 240 de atraso: 10%
        ['MT', '2025-01-01', [['2025-05-01', 0], ['2025-05-02', 500], ['2025-12-27', 500], ['2025-12-28', 1_000], ['2026-05-28', 1_000]]],
        // 180 dias: 10%
        ['PB', '2025-01-01', [['2025-06-30', 0], ['2025-07-01', 1_000], ['2026-03-04', 1_000]]],
        // dois meses: 10%
        ['PI', '2025-01-03', [['2025-03-03', 0], ['2025-03-04', 1_000], ['2026-03-04', 1_000]]],
        // 60 dias: 10%; 120 do óbito: 20%
        ['RO', '2025-01-02', [['2025-03-03', 0], ['2025-03-04', 1_000], ['2025-05-02', 1_000], ['2025-05-03', 2_000], ['2026-03-04', 2_000]]],
        // 60 dias: 0,5%
        ['RR', '2025-01-02', [['2025-03-03', 0], ['2025-03-04', 50], ['2026-03-04', 50]]],
        // dois meses: 20%
        ['SC', '2025-01-03', [['2025-03-03', 0], ['2025-03-04', 2_000], ['2026-03-04', 2_000]]],
        // 120 dias: 20%
        ['SE', '2025-01-01', [['2025-05-01', 0], ['2025-05-02', 2_000], ['2026-03-04', 2_000]]],
        // 60 dias: 10%; 180 de atraso: 20%
        ['SP', '2025-01-02', [['2025-03-03', 0], ['2025-03-04', 1_000], ['2025-08-30', 1_000], ['2025-08-31', 2_000], ['2026-03-04', 2_000]]],
    ])('%s, óbito em %s', (uf, obito, casos) => {
        casos.forEach(([abertura, valor], indice) => {
            const multa = abrir(uf, obito, abertura);
            expect(multa.valor, abertura).toBe(valor);
            expect(multa.status, abertura).toBe(indice === 0 ? 'EM_DIA' : 'CALCULADO');
            expect(multa.prazoFinal).toBe(casos[0][0]);
        });
    });

    it('AC: 200 UPF depois de 180 dias, qualquer que seja o imposto', () => {
        // 200 × R$ 14,24 (UPF/AC de 2026) = R$ 2.848,00
        expect(abrir('AC', '2025-08-01', '2026-01-28').valor).toBe(0);
        expect(abrir('AC', '2025-08-01', '2026-01-29')).toMatchObject({ valor: 2_848, percentual: null, status: 'CALCULADO' });
        expect(abrir('AC', '2025-08-01', '2026-05-29', { impostoDevido: 900 }).valor).toBe(2_848);
    });

    it('AC: sem o valor da UPF do ano do pagamento, a multa fica indeterminada', () => {
        const resultado = calcularMultaEJuros({
            uf: 'AC', impostoDevido: 10_000, dataObito: '2025-08-01', dataAberturaInventario: '2026-05-29', dataPagamento: '2027-02-01',
        });
        expect(resultado.aberturaDoInventario).toMatchObject({ valor: null, status: 'INDETERMINADO' });
        expect(resultado.faltando).toContain('o valor da UPF/AC em 01/02/2027');
        expect(resultado.totalCompleto).toBe(false);
    });

    it('RJ: dois meses, 10%, só no inventário judicial, com mínimo de 450 UFIR-RJ', () => {
        const judicial = { via: 'JUDICIAL', impostoDevido: 100_000 } as const;
        expect(abrir('RJ', '2025-01-03', '2025-03-03', judicial).valor).toBe(0);
        expect(abrir('RJ', '2025-01-03', '2025-03-04', judicial).valor).toBe(10_000);
        expect(abrir('RJ', '2025-01-03', '2026-03-04', judicial).valor).toBe(10_000);
        // 450 × R$ 4,9604 (UFIR-RJ de 2026) = R$ 2.232,18, maior que 10% de R$ 10.000,00
        expect(abrir('RJ', '2025-01-03', '2025-03-04', { via: 'JUDICIAL' }).valor).toBe(2_232.18);
        expect(abrir('RJ', '2025-01-03', '2025-03-04', { via: 'EXTRAJUDICIAL' })).toMatchObject({ valor: 0, status: 'NAO_PREVISTO' });
        expect(abrir('RJ', '2025-01-03', '2025-03-04')).toMatchObject({ valor: null, status: 'NAO_INFORMADO' });
    });

    it('RN: 60 dias, 20%, só para óbitos desde 11/03/2027', () => {
        expect(abrir('RN', '2027-04-01', '2027-05-31').valor).toBe(0);
        expect(abrir('RN', '2027-04-01', '2027-06-01').valor).toBe(2_000);
        expect(abrir('RN', '2027-03-10', '2027-12-01')).toMatchObject({ valor: 0, status: 'NAO_PREVISTO' });
    });

    it.each<UF>(['DF', 'GO', 'MG', 'PE', 'PR', 'RS', 'TO'])('%s não multa o atraso na abertura', uf => {
        expect(abrir(uf, '2025-01-02', '2026-03-04')).toMatchObject({ valor: 0, status: 'NAO_PREVISTO', controvertido: false });
    });

    it('PA: a multa depende de procedimento fiscal, não entra na conta e aparece como outra leitura', () => {
        const multa = abrir('PA', '2025-01-03', '2025-03-04');
        // 300 × R$ 5,0155 (UPF-PA de 2026) = R$ 1.504,65
        expect(multa).toMatchObject({ valor: 0, status: 'NAO_PREVISTO', controvertido: true, valorPelaOutraLeitura: 1_504.65 });
        expect(abrir('PA', '2025-01-03', '2025-03-03').controvertido).toBe(false);
    });

    it('CE: a Lei nº 20.075/2026 vale para o atraso que começa em 2027, mesmo em óbito de 2026', () => {
        expect(abrir('CE', '2026-11-16', '2027-01-15')).toMatchObject({ valor: 0, status: 'EM_DIA' });
        expect(abrir('CE', '2026-11-16', '2027-01-20')).toMatchObject({ valor: 1_000, regras: [expect.objectContaining({ norma: 'Lei/CE nº 20.075/2026' })] });
    });

    it('CE: desde 2027 os 20% vêm depois de 180 dias de atraso; a outra leitura conta do óbito', () => {
        // Óbito em 01/02/2027: prazo até 01/04/2027, e 180 dias de atraso em 28/09/2027.
        expect(abrir('CE', '2027-02-01', '2027-04-01')).toMatchObject({ valor: 0, status: 'EM_DIA' });
        expect(abrir('CE', '2027-02-01', '2027-04-02')).toMatchObject({ valor: 1_000, controvertido: false });
        expect(abrir('CE', '2027-02-01', '2027-09-28')).toMatchObject({ valor: 1_000, controvertido: true, valorPelaOutraLeitura: 2_000 });
        expect(abrir('CE', '2027-02-01', '2027-09-29')).toMatchObject({ valor: 2_000 });
    });
});

describe('multa por atraso na declaração, lei atual', () => {
    it.each<[UF, string, [string, number][]]>([
        // prazo de 60 dias; 60 de atraso: 10%; 120 de atraso: 20%
        ['GO', '2025-01-02', [['2025-03-03', 0], ['2025-03-04', 0], ['2025-05-02', 0], ['2025-05-03', 1_000], ['2025-07-01', 1_000], ['2025-07-02', 2_000], ['2026-03-04', 2_000]]],
        // 60 dias do óbito: 10%; 180 do óbito: 20%
        ['TO', '2025-01-02', [['2025-03-03', 0], ['2025-03-04', 1_000], ['2025-07-01', 1_000], ['2025-07-02', 2_000], ['2026-03-04', 2_000]]],
    ])('%s, óbito em %s', (uf, obito, casos) => {
        casos.forEach(([entrega, valor]) => expect(declarar(uf, obito, entrega).valor, entrega).toBe(valor));
    });

    it('RJ: 90 dias do óbito na escritura, 10% e mais 10 pontos a cada 12 meses, até 40%', () => {
        const rio = { impostoDevido: 100_000 };
        const esperados: [string, number][] = [
            ['2021-04-05', 0], ['2021-04-06', 10_000], ['2022-04-05', 10_000], ['2022-04-06', 20_000],
            ['2023-04-05', 20_000], ['2023-04-06', 30_000], ['2024-04-05', 30_000], ['2024-04-06', 40_000], ['2026-04-06', 40_000],
        ];
        esperados.forEach(([entrega, valor]) => expect(declarar('RJ', '2021-01-05', entrega, rio).valor, entrega).toBe(valor));
    });

    it('PE: 180 dias do óbito, 1% por mês ou fração, até 15%, com mínimo de R$ 111,35', () => {
        const esperados: [string, number][] = [
            ['2026-07-06', 0], ['2026-07-07', 1_000], ['2026-08-06', 1_000], ['2026-08-07', 2_000], ['2027-10-06', 15_000], ['2028-10-06', 15_000],
        ];
        esperados.forEach(([entrega, valor]) =>
            expect(declarar('PE', '2026-01-07', entrega, { impostoDevido: 100_000, dataPagamento: '2026-12-01' }).valor, entrega).toBe(valor));
        expect(declarar('PE', '2026-01-07', '2026-07-07', { impostoDevido: 5_000, dataPagamento: '2026-12-01' }).valor).toBe(111.35);
        // O mínimo é corrigido todo ano, e o de 2027 não foi conferido.
        expect(declarar('PE', '2026-01-07', '2027-01-07', { impostoDevido: 1_000, dataPagamento: '2027-01-08' })).toMatchObject({
            valor: null,
            status: 'INDETERMINADO',
        });
    });

    it('AC: 140 UPF no inventário judicial, com prazo informado; na escritura, nada desde 01/07/2025', () => {
        const judicial = { via: 'JUDICIAL', prazoFinalDeclaracao: '2026-03-10' } as const;
        expect(declarar('AC', '2025-08-01', '2026-03-10', judicial).valor).toBe(0);
        // 140 × R$ 14,24 = R$ 1.993,60
        expect(declarar('AC', '2025-08-01', '2026-03-11', judicial).valor).toBe(1_993.6);
        expect(declarar('AC', '2025-08-01', '2026-03-11', { via: 'JUDICIAL' })).toMatchObject({ valor: null, status: 'NAO_INFORMADO' });
        expect(declarar('AC', '2025-08-01', '2026-03-11')).toMatchObject({ valor: 0, status: 'NAO_PREVISTO' });
    });

    it('só existe nas UFs que multam a declaração', () => {
        const comDeclaracao = (['SP', 'MG', 'GO', 'TO', 'RJ', 'PE', 'AC'] as const).filter(uf =>
            calcularMultaEJuros({ uf, impostoDevido: 1 }).declaracao !== undefined);
        expect(comDeclaracao).toEqual(['GO', 'TO', 'RJ', 'PE', 'AC']);
    });
});

describe('multa do inventário pela lei do momento do atraso', () => {
    it('PB: 60 dias até 27/08/2024 e 180 desde 28/08/2024', () => {
        // Óbito em 02/05/2024: os 60 dias acabaram em 01/07/2024, ainda sob a lei antiga.
        expect(abrir('PB', '2024-05-02', '2024-07-02').valor).toBe(1_000);
        // Óbito em 12/07/2024: os 60 dias só acabariam em 10/09/2024, e a lei nova já dava 180 (08/01/2025).
        expect(abrir('PB', '2024-07-12', '2025-01-08')).toMatchObject({ valor: 0, status: 'EM_DIA', prazoFinal: '2025-01-08' });
        expect(abrir('PB', '2024-07-12', '2025-01-09').valor).toBe(1_000);
    });

    it('PB: avisa que a lei mudou e que a nova, mais branda, pode valer', () => {
        const resultado = calcularMultaEJuros({
            uf: 'PB', impostoDevido: 10_000, dataObito: '2024-05-02', dataAberturaInventario: '2024-07-02', dataPagamento: '2026-06-10',
        });
        const codigos = resultado.avisos.map(aviso => aviso.codigo);
        expect(codigos).toEqual(expect.arrayContaining(['MUDANCA_DE_LEI', 'LEI_MAIS_BENEFICA']));
        expect(resultado.avisos.find(aviso => aviso.codigo === 'MUDANCA_DE_LEI')!.mensagem).toContain('28/08/2024');
    });

    it('MG: multa de 10% e 20% de 2004 a 28/12/2007, e nenhuma depois', () => {
        // Óbito em 10/01/2006: 90 dias em 10/04/2006; 120 dias em 10/05/2006.
        expect(abrir('MG', '2006-01-10', '2006-04-10').valor).toBe(0);
        expect(abrir('MG', '2006-01-10', '2006-04-11').valor).toBe(1_000);
        expect(abrir('MG', '2006-01-10', '2006-05-10').valor).toBe(1_000);
        expect(abrir('MG', '2006-01-10', '2006-05-11').valor).toBe(2_000);
        // Óbito em 01/11/2007: os 90 dias acabaram em 30/01/2008, com a multa já revogada.
        expect(abrir('MG', '2007-11-01', '2008-06-01')).toMatchObject({ valor: 0, status: 'NAO_PREVISTO' });
    });

    it('DF: a multa de 20% só alcança atrasos começados de 19/02/2015 a 15/10/2015', () => {
        expect(abrir('DF', '2014-11-03', '2015-06-01')).toMatchObject({ valor: 0, status: 'NAO_PREVISTO' });
        expect(abrir('DF', '2015-01-12', '2015-06-01').valor).toBe(2_000);
        expect(abrir('DF', '2015-09-21', '2016-03-01')).toMatchObject({ valor: 0, status: 'NAO_PREVISTO' });
    });

    it.each<[string, UF, string, string, number]>([
        // 20% depois de 30 dias
        ['lei de 1989', 'ES', '2006-01-02', '2006-02-02', 2_000],
        // 15% depois de 30 dias
        ['lei de 1997', 'MT', '2002-01-02', '2002-02-04', 1_500],
        // 10% depois de 30 dias e 20% depois de 60 do óbito
        ['lei de 2000', 'GO', '2006-01-02', '2006-03-04', 2_000],
        // 1% depois de 30 dias
        ['lei de 2003', 'CE', '2010-01-04', '2010-02-04', 100],
        // 1% depois de 30 dias
        ['lei de 1989', 'PE', '2008-01-02', '2008-02-04', 100],
        // 10% depois de 30 dias
        ['lei de 1989', 'RJ', '2000-06-01', '2000-07-04', 1_000],
        // 10% depois de 60 dias
        ['lei de 2013', 'SE', '2015-01-05', '2015-03-09', 1_000],
    ])('%s: %s, óbito em %s e abertura em %s', (_, uf, obito, abertura, valor) => {
        expect(abrir(uf, obito, abertura).valor).toBe(valor);
    });

    it('óbito anterior à cobertura fica indeterminado, e não zero', () => {
        expect(abrir('MG', '2003-06-01', '2004-06-01')).toMatchObject({ valor: null, status: 'INDETERMINADO' });
    });
});

describe('leituras controvertidas do inventário', () => {
    it('SP: entre 180 dias do óbito e 180 de atraso, mostra as duas leituras', () => {
        // Óbito em 02/01/2025: 180 dias do óbito em 01/07/2025; 180 de atraso em 30/08/2025.
        expect(abrir('SP', '2025-01-02', '2025-07-01').controvertido).toBe(false);
        expect(abrir('SP', '2025-01-02', '2025-07-02')).toMatchObject({ valor: 1_000, controvertido: true, valorPelaOutraLeitura: 2_000 });
        expect(abrir('SP', '2025-01-02', '2025-08-31')).toMatchObject({ valor: 2_000, controvertido: false });
    });

    it('SP: o aviso traz as duas leituras e os dois valores', () => {
        const { avisos } = calcularMultaEJuros({
            uf: 'SP', impostoDevido: 10_000, dataObito: '2025-01-02', dataAberturaInventario: '2025-07-02', dataPagamento: '2025-07-02',
        });
        const aviso = avisos.find(({ codigo }) => codigo === 'REGRA_CONTROVERTIDA')!;
        expect(aviso.mensagem).toMatch(/fim do prazo de 60.*outra leitura conta do óbito/);
        expect(aviso.mensagem).toMatch(/1\.000,00.*2\.000,00/);
    });

    it('RO: aplica os 60/120 dias do regulamento e mostra os 30/60 da lei', () => {
        // Óbito em 02/01/2025: 30 dias em 03/02 (sábado, 01/02, prorrogado); 60 em 03/03.
        expect(abrir('RO', '2025-01-02', '2025-02-10')).toMatchObject({ valor: 0, controvertido: true, valorPelaOutraLeitura: 1_000 });
        expect(abrir('RO', '2025-01-02', '2025-03-10')).toMatchObject({ valor: 1_000, controvertido: true, valorPelaOutraLeitura: 2_000 });
        expect(abrir('RO', '2025-01-02', '2025-06-10').controvertido).toBe(false);
    });

    it('SC: a lei não diz o prazo legal, e toda multa sai controvertida', () => {
        expect(abrir('SC', '2025-01-03', '2025-03-04').controvertido).toBe(true);
        expect(abrir('SC', '2025-01-03', '2025-03-03').controvertido).toBe(false);
    });
});

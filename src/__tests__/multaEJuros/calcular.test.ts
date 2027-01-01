import { describe, expect, it } from 'vitest';
import * as pacote from '../../index';
import { calcularMultaEJuros, EntradaMultaEJuros } from '../../services/multaEJuros';
import type { UF } from '../../types';

const CASO_DE_MINAS: EntradaMultaEJuros = {
    uf: 'MG',
    impostoDevido: 25_000,
    dataObito: '2025-01-10',
    dataAberturaInventario: '2025-02-10',
    dataPagamento: '2025-10-20',
};

describe('calcularMultaEJuros', () => {
    it.each(['GO', 'AC', 'SP'] as const)('%s: a explicação do vencimento que falta não termina com ponto dentro dos parênteses', uf => {
        const { faltando } = calcularMultaEJuros({ uf, impostoDevido: 25_000, dataObito: '2026-05-10', dataPagamento: '2027-12-20', via: 'JUDICIAL' });
        const vencimento = faltando.find(falta => falta.startsWith('a data de vencimento'));

        expect(vencimento).toMatch(/[^.]\)$/);
    });

    it('é exportado pelo pacote', () => {
        ['calcularMultaEJuros', 'LEIS_DE_MULTA_E_JUROS', 'selicDoMes', 'ULTIMO_MES_DA_SELIC'].forEach(nome => expect(pacote).toHaveProperty(nome));
    });

    it('MG: calcula o vencimento pelo óbito e soma os componentes', () => {
        const resultado = calcularMultaEJuros(CASO_DE_MINAS);
        // Vencimento: 180 dias de 10/01/2025 = 09/07/2025. 103 dias de atraso: 12% = 3.000,00.
        // Juros: SELIC de agosto (1,16) e setembro (1,22) + 1% em outubro = 3,38% de 28.000,00 = 946,40.
        expect(resultado.vencimento).toMatchObject({ data: '2025-07-09', origem: 'CONTADO_DO_OBITO' });
        expect(resultado.aberturaDoInventario.status).toBe('NAO_PREVISTO');
        expect(resultado.multaDeMora).toMatchObject({ valor: 3_000, diasDeAtraso: 103 });
        expect(resultado.jurosDeMora.valor).toBe(946.4);
        expect(resultado).toMatchObject({ total: 3_946.4, totalCompleto: true, faltando: [] });
    });

    it('cada componente traz norma, artigo e endereço', () => {
        const { multaDeMora } = calcularMultaEJuros(CASO_DE_MINAS);
        expect(multaDeMora.regras).toEqual([
            {
                desde: '2004-01-01',
                norma: 'Lei/MG nº 14.941/2003',
                artigo: 'art. 22, I',
                url: 'https://www.fazenda.mg.gov.br/empresas/legislacao_tributaria/leis/l14941_2003.html',
                fonte: 'OFICIAL',
            },
        ]);
    });

    it('sem nenhuma data, tudo fica "não informado", nunca zero', () => {
        const resultado = calcularMultaEJuros({ uf: 'SP', impostoDevido: 10_000 });
        [resultado.aberturaDoInventario, resultado.multaDeMora, resultado.jurosDeMora].forEach(componente =>
            expect(componente).toMatchObject({ status: 'NAO_INFORMADO', valor: null, percentual: null }));
        expect(resultado.totalCompleto).toBe(false);
        expect(resultado.faltando).toEqual(expect.arrayContaining(['a data do óbito']));
    });

    it('sem a data de abertura, diz até quando era o prazo', () => {
        const { aberturaDoInventario } = calcularMultaEJuros({ uf: 'SP', impostoDevido: 10_000, dataObito: '2025-01-02' });
        expect(aberturaDoInventario).toMatchObject({ status: 'NAO_INFORMADO', valor: null, prazoFinal: '2025-03-03' });
    });

    it('sem o valor do imposto, nada é calculado', () => {
        [Number.NaN, -1, undefined as unknown as number].forEach(impostoDevido => {
            const resultado = calcularMultaEJuros({ ...CASO_DE_MINAS, impostoDevido });
            expect(resultado.multaDeMora).toMatchObject({ status: 'NAO_INFORMADO', valor: null });
            expect(resultado.faltando).toContain('o valor do imposto devido');
        });
    });

    it('imposto zero (isento) não gera multa nem juros', () => {
        expect(calcularMultaEJuros({ ...CASO_DE_MINAS, impostoDevido: 0 })).toMatchObject({ total: 0, totalCompleto: true });
    });

    it('data que não existe, ou anterior ao óbito, vira aviso e conta como não informada', () => {
        const comDataRuim = (dataAberturaInventario: string) => calcularMultaEJuros({
            uf: 'SP', impostoDevido: 10_000, dataObito: '2025-01-02', dataAberturaInventario,
        });
        ['2025-02-30', '2024-12-01'].forEach(data => {
            const resultado = comDataRuim(data);
            expect(resultado.aberturaDoInventario.status).toBe('NAO_INFORMADO');
            expect(resultado.avisos.map(({ codigo }) => codigo)).toContain('DATA_INCONSISTENTE');
        });
    });

    it('UF desconhecida é erro, e não resultado vazio', () => {
        expect(() => calcularMultaEJuros({ uf: 'XX' as UF, impostoDevido: 1 })).toThrow('XX');
    });

    describe('vencimento', () => {
        it('SP: na escritura, o limite de 180 dias é o vencimento; no judicial, a data é pedida', () => {
            const caso = { uf: 'SP', impostoDevido: 10_000, dataObito: '2025-01-10', dataPagamento: '2025-07-10' } as const;
            const escritura = calcularMultaEJuros({ ...caso, via: 'EXTRAJUDICIAL' });
            expect(escritura.vencimento).toMatchObject({ data: '2025-07-09', origem: 'CONTADO_DO_OBITO' });
            expect(escritura.multaDeMora.valor).toBe(33);
            const judicial = calcularMultaEJuros({ ...caso, via: 'JUDICIAL' });
            expect(judicial.vencimento).toMatchObject({ data: null, origem: 'NAO_INFORMADO', limiteLegal: '2025-07-09' });
            expect(judicial.multaDeMora.status).toBe('NAO_INFORMADO');
            expect(judicial.faltando.join()).toContain('09/07/2025');
        });

        it('MS: um ano da abertura da sucessão, para óbitos depois da publicação do decreto', () => {
            const vencimento = (dataObito: string) => calcularMultaEJuros({ uf: 'MS', impostoDevido: 1, dataObito }).vencimento.data;
            expect(vencimento('2024-09-10')).toBe('2025-09-10');
            expect(vencimento('2024-09-04')).toBeNull();
        });

        it.each<[UF, string, string | null]>([
            ['AC', '2015-03-02', '2015-08-29'],
            ['AC', '2022-03-02', null],
            ['AM', '2020-03-02', '2020-08-29'],
            ['AM', '2025-03-03', null],
            ['AP', '2025-03-03', '2025-08-30'],
        ])('%s, óbito em %s, por escritura: %s', (uf, dataObito, data) => {
            expect(calcularMultaEJuros({ uf, impostoDevido: 1, dataObito, via: 'EXTRAJUDICIAL' }).vencimento.data).toBe(data);
        });

        it('vencimento informado depois do limite da lei gera aviso', () => {
            const { avisos } = calcularMultaEJuros({ ...CASO_DE_MINAS, dataVencimento: '2025-09-01' });
            expect(avisos.map(({ codigo }) => codigo)).toContain('DATA_INCONSISTENTE');
        });
    });

    describe('prazo que termina em fim de semana', () => {
        // 60 dias de 04/01/2025 = 05/03/2025; de 01/01/2025 = 02/03/2025, domingo.
        const abrirEm = (dataAberturaInventario: string) => calcularMultaEJuros({
            uf: 'SP', impostoDevido: 10_000, dataObito: '2025-01-01', dataAberturaInventario, dataPagamento: '2025-03-10',
        });

        it('passa para a segunda-feira, com aviso', () => {
            expect(abrirEm('2025-03-03').aberturaDoInventario).toMatchObject({ valor: 0, status: 'EM_DIA', prazoFinal: '2025-03-03' });
            expect(abrirEm('2025-03-03').avisos.map(({ codigo }) => codigo)).toContain('PRAZO_PRORROGADO');
            expect(abrirEm('2025-03-04').aberturaDoInventario.valor).toBe(1_000);
        });

        it('avisa que um feriado pode mudar o atraso de poucos dias', () => {
            expect(abrirEm('2025-03-05').avisos.map(({ codigo }) => codigo)).toContain('POSSIVEL_FERIADO');
            expect(abrirEm('2025-05-05').avisos.map(({ codigo }) => codigo)).not.toContain('POSSIVEL_FERIADO');
        });

        it('PE: o pagamento só é prorrogado dentro do mesmo mês', () => {
            const pagarEm = (dataVencimento: string, dataPagamento: string) =>
                calcularMultaEJuros({ uf: 'PE', impostoDevido: 10_000, dataObito: '2026-01-05', dataVencimento, dataPagamento }).multaDeMora.valor;
            expect(pagarEm('2026-05-16', '2026-05-18')).toBe(0);
            // 31/05/2026 é domingo, e a segunda-feira já é junho: um dia de atraso, 0,25%.
            expect(pagarEm('2026-05-31', '2026-06-01')).toBe(25);
        });
    });

    it('nenhum componente indeterminado deixa o total parecer completo', () => {
        const resultado = calcularMultaEJuros({
            uf: 'SE', impostoDevido: 10_000, dataObito: '2025-01-01', dataAberturaInventario: '2025-05-02', dataVencimento: '2025-08-11', dataPagamento: '2025-08-12',
        });
        expect(resultado.total).toBe(2_013.33); // 20% do inventário + 0,133333% de mora
        expect(resultado.totalCompleto).toBe(false);
    });

    it('as multas que dependem de ação fiscal vêm só como texto', () => {
        const { outrasPenalidades, total } = calcularMultaEJuros({ ...CASO_DE_MINAS, dataPagamento: '2025-07-01' });
        expect(outrasPenalidades.join()).toContain('50% do imposto');
        expect(total).toBe(0);
    });
});

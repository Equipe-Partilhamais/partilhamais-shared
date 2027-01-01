import { describe, expect, it } from 'vitest';
import { selicDoMes, ULTIMO_MES_DA_SELIC } from '../../services/multaEJuros/selicMensal';
import { vmacDoMes } from '../../services/multaEJuros/vmacMensal';

describe('SELIC mensal', () => {
    // Tabela "Taxa de juros Selic mensal" da Receita Federal (Sicalc), emitida em 31/12/2026.
    it.each<[string, number]>([
        ['2000-01', 1.46],
        ['2003-07', 2.08],
        ['2009-11', 0.66],
        ['2015-07', 1.18],
        ['2017-12', 0.54],
        ['2020-12', 0.16],
        ['2026-11', 0.97],
    ])('%s bate com a tabela da Receita Federal: %s%%', (mes, taxa) => {
        expect(selicDoMes(mes)).toBe(taxa);
    });

    it('não tem buraco entre 01/2000 e o último mês publicado', () => {
        expect(ULTIMO_MES_DA_SELIC).toBe('2026-12');
        for (let ano = 2000; ano <= 2026; ano++) {
            for (let mes = 1; mes <= 12; mes++) {
                const taxa = selicDoMes(`${ano}-${String(mes).padStart(2, '0')}`);
                expect(taxa, `${mes}/${ano}`).toBeGreaterThan(0);
                expect(taxa, `${mes}/${ano}`).toBeLessThan(3);
            }
        }
    });

    it('devolve nulo fora da série, nunca o mês vizinho', () => {
        expect(selicDoMes('1999-12')).toBeNull();
        expect(selicDoMes('2027-01')).toBeNull();
    });
});

describe('VMAC do Espírito Santo', () => {
    it('é o valor de janeiro de 2024 mais a soma da SELIC até o mês anterior', () => {
        let selicSomada = 0;
        for (let indice = 1; indice < 36; indice++) {
            const mesAnterior = `${2024 + Math.floor((indice - 1) / 12)}-${String(((indice - 1) % 12) + 1).padStart(2, '0')}`;
            const mes = `${2024 + Math.floor(indice / 12)}-${String((indice % 12) + 1).padStart(2, '0')}`;
            selicSomada += selicDoMes(mesAnterior)!;
            expect(vmacDoMes(mes), mes).toBeCloseTo(4.5032 * (1 + selicSomada / 100), 3);
        }
    });

    it('devolve nulo fora da série', () => {
        expect(vmacDoMes('2023-12')).toBeNull();
        expect(vmacDoMes('2027-01')).toBeNull();
    });
});

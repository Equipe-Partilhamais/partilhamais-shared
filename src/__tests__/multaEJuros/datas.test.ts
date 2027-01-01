import { describe, expect, it } from 'vitest';
import {
    diasEntre,
    mesesCompletosEntre,
    normalizarData,
    proximoDiaUtil,
    somarDias,
    somarMeses,
    somarPrazo,
} from '../../services/multaEJuros/datas';
import { aplicarPercentual } from '../../services/multaEJuros/percentual';

describe('datas da multa e dos juros', () => {
    it('conta meses pelo calendário: dois meses de 31/12 é o último dia de fevereiro', () => {
        expect(somarMeses('2024-12-31', 2)).toBe('2025-02-28');
        expect(somarMeses('2023-12-31', 2)).toBe('2024-02-29');
        expect(somarMeses('2025-01-31', 1)).toBe('2025-02-28');
        expect(somarMeses('2025-03-15', 12)).toBe('2026-03-15');
        expect(somarMeses('2025-11-30', 3)).toBe('2026-02-28');
    });

    it('conta dias sem depender do fuso nem do horário de verão', () => {
        expect(somarDias('2018-11-03', 1)).toBe('2018-11-04');
        expect(somarDias('2024-02-28', 1)).toBe('2024-02-29');
        expect(somarDias('2025-01-10', 180)).toBe('2025-07-09');
        expect(diasEntre('2018-10-01', '2019-03-01')).toBe(151);
    });

    it('soma prazos compostos na ordem da lei', () => {
        expect(somarPrazo('2025-01-31', { meses: 1, dias: 1 })).toBe('2025-03-01');
        expect(somarPrazo('2025-01-01', { dias: 90, depois: { meses: 12 } })).toBe('2026-04-01');
    });

    it('conta meses completos de data a data', () => {
        expect(mesesCompletosEntre('2025-03-10', '2025-04-09')).toBe(0);
        expect(mesesCompletosEntre('2025-03-10', '2025-04-10')).toBe(1);
        expect(mesesCompletosEntre('2025-01-31', '2025-02-28')).toBe(1);
    });

    it('passa o fim de semana para a segunda-feira', () => {
        expect(proximoDiaUtil('2025-08-02')).toBe('2025-08-04');
        expect(proximoDiaUtil('2025-08-03')).toBe('2025-08-04');
        expect(proximoDiaUtil('2025-08-04')).toBe('2025-08-04');
    });

    it('recusa data que não existe', () => {
        expect(normalizarData('2025-02-30')).toBeNull();
        expect(normalizarData('10/02/2025')).toBeNull();
        expect(normalizarData(undefined)).toBeNull();
        expect(normalizarData('2025-02-10T23:30:00-03:00')).toBe('2025-02-10');
    });

    it('arredonda o percentual ao centavo, com o empate para cima', () => {
        // 100,50 × 1% = 1,005, que em ponto flutuante viraria 1,00.
        expect(aplicarPercentual(100.5, 1)).toBe(1.01);
        expect(aplicarPercentual(10_000, 0.333)).toBe(33.3);
        expect(aplicarPercentual(2_126_265.15, 20)).toBe(425_253.03);
        expect(aplicarPercentual(0, 20)).toBe(0);
    });
});

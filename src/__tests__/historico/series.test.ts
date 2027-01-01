import { describe, expect, it } from 'vitest';
import { fiscalUnitsApi } from '../../services/fiscalUnitsApi';
import { UNIDADES_HISTORICAS } from '../../services/unidadesHistoricas';
import { LEIS_ITCD } from '../../services/itcdStrategies';

const diaSeguinte = (data: string): string => new Date(Date.parse(`${data}T00:00:00Z`) + 86_400_000).toISOString().slice(0, 10);
const preenchidas = Object.entries(UNIDADES_HISTORICAS).filter(([, pontos]) => pontos.length > 0);

describe('unidades fiscais anteriores a 2025', () => {
    it.each(preenchidas)('%s: em ordem, sem sobreposição, todas antes de 2025 e com fonte', (_uf, pontos) => {
        pontos.forEach((ponto, indice) => {
            expect(ponto.vigenciaFim, ponto.vigenciaInicio).toBeDefined();
            expect(ponto.vigenciaFim! >= ponto.vigenciaInicio).toBe(true);
            expect(ponto.vigenciaFim! < '2025-01-01').toBe(true);
            expect(ponto.value).toBeGreaterThan(0);
            expect(ponto.source.length).toBeGreaterThan(10);
            expect(ponto.conferida).toBe(false);
            if (indice > 0) expect(ponto.vigenciaInicio > pontos[indice - 1].vigenciaFim!).toBe(true);
        });
    });

    it.each(preenchidas)('%s: data num buraco da série sai como não coberta', (uf, pontos) => {
        pontos.forEach((ponto, indice) => {
            expect(fiscalUnitsApi.getUnit(uf, ponto.vigenciaFim)).toEqual(expect.objectContaining({ value: ponto.value, outdated: false }));
            const seguinte = diaSeguinte(ponto.vigenciaFim!);
            const coberto = pontos[indice + 1]?.vigenciaInicio === seguinte || seguinte === '2025-01-01';
            if (!coberto) expect(fiscalUnitsApi.getUnit(uf, seguinte)!.outdated).toBe(true);
        });
    });

    it('as tabelas de cada UF estão em ordem de vigência', () => {
        Object.entries(LEIS_ITCD).forEach(([uf, lei]) => {
            const inicios = lei.tabelas.map(tabela => tabela.desde);
            expect(inicios, uf).toEqual([...new Set(inicios)].sort());
        });
    });
});

import { describe, expect, it } from 'vitest';
import { LEIS_DE_MULTA_E_JUROS } from '../../services/multaEJuros/leis';
import type { PeriodoLegal, RegraDeAtraso, RegraDeJuros, RegraDeMora } from '../../services/multaEJuros/tipos';
import { LEIS_ITCD } from '../../services/itcdStrategies';
import type { UF } from '../../types';

const UFS = Object.keys(LEIS_ITCD) as UF[];
const HOJE = '2026-12-31';

type Periodo = PeriodoLegal<RegraDeAtraso | RegraDeMora | RegraDeJuros>;

const componentesDaUf = (uf: UF): [string, readonly Periodo[]][] => {
    const lei = LEIS_DE_MULTA_E_JUROS[uf];
    return [
        ['abertura do inventário', lei.aberturaDoInventario],
        ...(lei.declaracao ? [['declaração', lei.declaracao] as [string, readonly Periodo[]]] : []),
        ['multa de mora', lei.multaDeMora],
        ['juros de mora', lei.jurosDeMora],
    ];
};

it('cobre as 27 UFs', () => {
    expect(UFS).toHaveLength(27);
    expect(Object.keys(LEIS_DE_MULTA_E_JUROS).sort()).toEqual([...UFS].sort());
});

describe.each(UFS)('completude: %s', uf => {
    it('cada componente tem regra em vigor hoje ou diz por que não tem', () => {
        componentesDaUf(uf).forEach(([nome, periodos]) => {
            const vigente = periodos.filter(({ desde }) => desde <= HOJE).pop();
            expect(vigente, nome).toBeDefined();
            periodos.forEach(({ regra }) => {
                if (regra.tipo === 'SEM_PREVISAO' || regra.tipo === 'NAO_CALCULADA') expect(regra.motivo.length, nome).toBeGreaterThan(20);
            });
        });
    });

    it('os períodos estão em ordem, sem data repetida', () => {
        componentesDaUf(uf).forEach(([nome, periodos]) => {
            const datas = periodos.map(({ desde }) => desde);
            expect(datas, nome).toEqual([...new Set(datas)].sort());
            datas.forEach(data => expect(data).toMatch(/^\d{4}-\d{2}-\d{2}$/));
        });
    });

    it('toda regra cita norma, artigo e endereço', () => {
        const fontes = [...componentesDaUf(uf).flatMap(([, periodos]) => periodos), ...LEIS_DE_MULTA_E_JUROS[uf].prazoDePagamento];
        fontes.forEach(({ norma, artigo, url }) => {
            expect(norma).toMatch(/nº \d/);
            expect(artigo.length).toBeGreaterThan(5);
            expect(url).toMatch(/^https?:\/\/\S+$/);
        });
    });

    it('toda controvérsia traz as duas leituras e a pergunta para o advogado', () => {
        componentesDaUf(uf).flatMap(([, periodos]) => periodos).forEach(({ controversia }) => {
            if (!controversia) return;
            expect(controversia.pergunta.endsWith('?')).toBe(true);
            expect(controversia.texto).toMatch(/[Oo] cálculo/);
            if (controversia.outraRegra) expect(controversia.texto).toContain('a outra leitura');
        });
    });

    it('os degraus e as faixas crescem até o teto', () => {
        const { aberturaDoInventario, declaracao = [], multaDeMora } = LEIS_DE_MULTA_E_JUROS[uf];
        [...aberturaDoInventario, ...declaracao].forEach(({ regra }) => {
            if (regra.tipo !== 'MULTA_POR_ATRASO' || regra.penalidade.forma !== 'PERCENTUAL') return;
            const percentuais = regra.penalidade.degraus.map(({ percentual }) => percentual);
            expect(percentuais).toEqual([...percentuais].sort((menor, maior) => menor - maior));
        });
        multaDeMora.forEach(({ regra }) => {
            if (regra.tipo !== 'MULTA_DE_MORA') return;
            expect(regra.faixas[regra.faixas.length - 1].ateDias).toBeUndefined();
            regra.faixas.forEach(({ percentual = 0 }) => expect(percentual).toBeLessThanOrEqual(regra.teto));
        });
    });

    it('tem ao menos um prazo de pagamento registrado', () => {
        expect(LEIS_DE_MULTA_E_JUROS[uf].prazoDePagamento.length).toBeGreaterThan(0);
    });
});

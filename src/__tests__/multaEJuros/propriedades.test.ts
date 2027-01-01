import { describe, expect, it } from 'vitest';
import { calcularMultaEJuros, LEIS_DE_MULTA_E_JUROS, ResultadoMultaEJuros } from '../../services/multaEJuros';
import type { UF } from '../../types';

const UFS = Object.keys(LEIS_DE_MULTA_E_JUROS) as UF[];
const DIA = 86_400_000;
const emDias = (data: string, dias: number): string => new Date(Date.parse(`${data}T00:00:00Z`) + dias * DIA).toISOString().slice(0, 10);

// Gerador fixo: o mesmo teste roda sempre com os mesmos casos.
const sortear = (semente: number) => () => {
    semente = (semente * 1_103_515_245 + 12_345) % 2_147_483_648;
    return semente / 2_147_483_648;
};

const componentesDe = (resultado: ResultadoMultaEJuros) =>
    [resultado.aberturaDoInventario, resultado.declaracao, resultado.multaDeMora, resultado.jurosDeMora].filter(Boolean) as
        ResultadoMultaEJuros['multaDeMora'][];

describe.each(UFS)('propriedades: %s', uf => {
    const casos = (() => {
        const numero = sortear(uf.charCodeAt(0) * 100 + uf.charCodeAt(1));
        return Array.from({ length: 60 }, () => {
            const dataObito = emDias('2000-01-01', Math.floor(numero() * 9_800));
            const dataVencimento = emDias(dataObito, Math.floor(numero() * 400));
            return {
                uf,
                impostoDevido: Math.round(numero() * 50_000_000) / 100,
                dataObito,
                dataAberturaInventario: emDias(dataObito, Math.floor(numero() * 500)),
                dataEntregaDeclaracao: emDias(dataObito, Math.floor(numero() * 900)),
                prazoFinalDeclaracao: emDias(dataObito, Math.floor(numero() * 300)),
                dataVencimento,
                dataPagamento: emDias(dataVencimento, Math.floor(numero() * 900)),
                via: numero() < 0.5 ? 'JUDICIAL' as const : 'EXTRAJUDICIAL' as const,
            };
        });
    })();

    it('nunca é negativo, e só fica sem valor quando diz o que falta', () => {
        casos.forEach(caso => {
            const resultado = calcularMultaEJuros(caso);
            componentesDe(resultado).forEach(({ valor, status }) => {
                if (valor === null) expect(['INDETERMINADO', 'NAO_INFORMADO']).toContain(status);
                else expect(valor).toBeGreaterThanOrEqual(0);
            });
            expect(resultado.total).toBeGreaterThanOrEqual(0);
            if (!resultado.totalCompleto) expect(resultado.faltando.length).toBeGreaterThan(0);
            else expect(resultado.faltando).toEqual([]);
        });
    });

    it('nunca passa do teto da lei', () => {
        casos.forEach(caso => {
            const resultado = calcularMultaEJuros(caso);
            componentesDe(resultado).forEach(({ percentual, teto, valor }) => {
                if (teto === undefined || percentual === null) return;
                expect(percentual).toBeLessThanOrEqual(teto);
                expect(valor!).toBeLessThanOrEqual(Math.round(caso.impostoDevido * teto) / 100 + 0.01);
            });
        });
    });

    it('não diminui quando o pagamento demora mais', () => {
        casos.slice(0, 10).forEach(caso => {
            let anterior = { multa: 0, juros: 0 };
            for (let dias = 0; dias <= 420; dias += 7) {
                const { multaDeMora, jurosDeMora } = calcularMultaEJuros({ ...caso, dataPagamento: emDias(caso.dataVencimento, dias) });
                // O componente sem valor sai da comparação: falta a regra, e não a multa.
                if (multaDeMora.valor !== null) {
                    expect(multaDeMora.valor).toBeGreaterThanOrEqual(anterior.multa);
                    anterior = { ...anterior, multa: multaDeMora.valor };
                }
                if (jurosDeMora.status === 'CALCULADO' || jurosDeMora.status === 'EM_DIA') {
                    expect(jurosDeMora.valor!).toBeGreaterThanOrEqual(anterior.juros);
                    anterior = { ...anterior, juros: jurosDeMora.valor! };
                }
            }
        });
    });

    it('não diminui quando a abertura do inventário demora mais', () => {
        casos.slice(0, 10).forEach(caso => {
            let anterior = 0;
            for (let dias = 0; dias <= 500; dias += 10) {
                const { valor } = calcularMultaEJuros({ ...caso, dataAberturaInventario: emDias(caso.dataObito, dias) }).aberturaDoInventario;
                if (valor === null) continue;
                expect(valor).toBeGreaterThanOrEqual(anterior);
                anterior = valor;
            }
        });
    });
});

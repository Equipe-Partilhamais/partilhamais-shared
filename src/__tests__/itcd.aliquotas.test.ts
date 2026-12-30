import { describe, expect, it, vi } from 'vitest';
import { calculateItcdForState, LEIS_ITCD } from '../services/itcdStrategies';
import { UF } from '../types';

const OBITO = '2025-06-15';
const SETTINGS = { applyInventoryDiscount: false };

describe('imposto que não depende de quem calcula nem de quando', () => {
    // O desconto de 15% de MG depende da data de RECOLHIMENTO, que o inventário não guarda.
    // Aplicá-lo pela data de hoje fazia o mesmo caso valer R$ 90.285 no navegador (BRT) e
    // R$ 106.218 no servidor (UTC). O motor devolve o imposto cheio e informa o benefício.
    it('MG não aplica o desconto de 15% sozinho, e informa o prazo para obtê-lo', () => {
        const resultado = calculateItcdForState('MG', 1_000_000, { applyInventoryDiscount: true }, '2025-06-06');

        expect(resultado.taxAmount).toBeCloseTo(50_000, 2);
        expect(resultado.originalTaxAmount).toBeCloseTo(50_000, 2);
        expect(resultado.warningMessage).toContain('04/09/2025');
    });

    it('MG devolve o mesmo imposto qualquer que seja o instante do cálculo', () => {
        const calcular = () => calculateItcdForState('MG', 1_000_000, { applyInventoryDiscount: true }, '2025-06-06').taxAmount;
        const primeira = calcular();

        vi.useFakeTimers();
        try {
            for (const instante of ['2025-06-07T03:00:00Z', '2025-09-05T23:59:00Z', '2027-01-01T12:00:00Z']) {
                vi.setSystemTime(new Date(instante));
                expect(calcular()).toBeCloseTo(primeira, 2);
            }
        } finally {
            vi.useRealTimers();
        }
    });

    it('base zero não gera imposto em nenhuma UF', () => {
        (Object.keys(LEIS_ITCD) as UF[]).forEach(uf => {
            expect(calculateItcdForState(uf, 0, SETTINGS, OBITO).taxAmount).toBe(0);
        });
    });
});

import { describe, expect, it } from 'vitest';
import { calculatePartition } from '../services/partilha/motor';
import { bem, caso, filho } from './caracterizacao/cenarios';

// Dívida particular do falecido maior que os bens particulares dele. Confirmado pelo responsável
// jurídico em 30/12/2026: o que excede NÃO passa para os bens comuns. A meação do cônjuge é dele, e
// dívida particular do outro não a reduz (CC, arts. 1.659, III e IV, e 1.997).

const conjuge = { id: 'c1', name: 'Cônjuge', type: 'CONJUGE', isSpouse: true };
const partilha = (dividas: unknown[]) =>
    calculatePartition(
        caso({
            deceased: { maritalRegime: 'COMUNHAO_PARCIAL', spouseName: 'Cônjuge' },
            heirs: [conjuge, filho('f1')],
            assets: [
                bem('particular', 60_000),
                bem('comum', 200_000, { origin: 'COMUM' }),
            ],
            liabilities: dividas,
        })
    );
const dividaDe = (value: number, partitionTreatment: string) => ({
    id: 'd1',
    description: 'Dívida particular',
    value,
    origin: 'PARTICULAR',
    partitionTreatment,
    ...(partitionTreatment === 'HERDEIRO_TORNA' && { responsibleHeirId: 'f1' }),
    ...(partitionTreatment === 'BEM_VINCULADO' && { assetLinks: [{ assetId: 'particular', deductedValue: value }] }),
});

describe('dívida particular acima dos bens particulares não alcança a meação', () => {
    it.each(['ESPOLIO', 'HERDEIRO_TORNA', 'BEM_VINCULADO'])('%s: a meação continua R$ 100.000 com dívida de R$ 100.000', tratamento => {
        expect(partilha([]).totalMeacao).toBe(100_000);
        expect(partilha([dividaDe(100_000, tratamento)]).totalMeacao).toBe(100_000);
    });

    it('assumida por herdeiro: o excesso não abate a herança contida nos bens comuns', () => {
        const comDividaNoLimite = partilha([dividaDe(60_000, 'HERDEIRO_TORNA')]);
        const comDividaMaior = partilha([dividaDe(100_000, 'HERDEIRO_TORNA')]);

        expect(comDividaNoLimite.montes.montePartilhavel).toBe(100_000);
        expect(comDividaMaior.montes.montePartilhavel).toBe(100_000);
    });
});

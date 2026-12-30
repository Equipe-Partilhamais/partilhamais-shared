import { describe, expect, it } from 'vitest';
import { calculateItcdForState, getPerfilItcdUf, LEIS_ITCD } from '../services/itcdStrategies';
import { UF } from '../types';

// CALC-10: na doação, o sistema dizia "valor calculado com a regra de causa mortis" até nas UFs com
// tabela própria de doação. Cada resultado agora cita a tabela e o artigo aplicados.

const TODAS = Object.keys(LEIS_ITCD) as UF[];
const COM_A_MESMA_TABELA: UF[] = ['GO', 'PR', 'RN', 'RO'];

describe('CALC-10 — tabela de doação', () => {
    it('só estas UFs aplicam à doação exatamente a regra da herança', () => {
        expect(TODAS.filter(uf => getPerfilItcdUf(uf).tabelaDoacao === 'MESMA_DA_CAUSA_MORTIS').sort()).toEqual(COM_A_MESMA_TABELA);
    });

    it.each(TODAS)('%s: a doação cita o próprio artigo e não fala em regra de causa mortis', uf => {
        const doacao = calculateItcdForState(uf, 1_000_000, {}, '2026-03-01', 'DOACAO');
        expect(doacao.legalText).toContain(getPerfilItcdUf(uf, '2026-03-01').fonteSituacao.split(',')[0]);
        expect(`${doacao.legalText} ${doacao.warningMessage ?? ''}`).not.toContain('causa mortis');
        expect(doacao.confiabilidade).toBe('NAO_CONFIGURADA');
    });
});

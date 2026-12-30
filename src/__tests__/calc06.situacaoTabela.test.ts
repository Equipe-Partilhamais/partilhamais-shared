import { describe, expect, it } from 'vitest';
import { calculateItcdForState, getPerfilItcdUf, LEIS_ITCD } from '../services/itcdStrategies';
import { calculatePartition } from '../services/partilha/motor';
import { UF } from '../types';
import { bem, caso, conta, filho } from './caracterizacao/cenarios';

// CALC-06: o sistema exibia a mesma ressalva para as 27 UFs, e o advogado não distinguia a tabela lida
// na lei da tabela com problema. Agora só trava a UF em revisão, e o aviso diz por quê.

const OBITO = '2026-01-01';
const itcd = (uf: UF) => calculateItcdForState(uf, 1_000_000, { applyInventoryDiscount: false }, OBITO, 'CAUSA_MORTIS');

describe('CALC-06 — situação da tabela no resultado do ITCD', () => {
    it('tabela lida na lei: cita a norma, não avisa e diz que falta a assinatura', () => {
        const saoPaulo = itcd('SP');
        expect(saoPaulo.situacaoTabela).toBe('PESQUISADA');
        expect(saoPaulo.legalText).toContain('10.705/2000');
        expect(saoPaulo.warningMessage).toBeUndefined();
        expect(saoPaulo.pendenciaHomologacao).toContain('Falta a conferência assinada');
    });

    it('tabela em revisão: o aviso e a pendência dizem o motivo', () => {
        const amazonas = itcd('AM');
        expect(amazonas.situacaoTabela).toBe('EM_REVISAO');
        expect(amazonas.warningMessage).toContain('está em revisão');
        expect(amazonas.warningMessage).toContain('faixa de isenção');
        expect(amazonas.pendenciaHomologacao).toContain('Em revisão');
    });

    it('toda UF informa norma, data da leitura e endereço', () => {
        (Object.keys(LEIS_ITCD) as UF[]).forEach(uf => {
            expect(getPerfilItcdUf(uf).fonteSituacao, uf).toMatch(/nº .*lida em \d{2}\/\d{2}\/\d{4}.*https?:/);
        });
    });
});

describe('CALC-06 — no resultado da partilha (tela e DOCX) e na minuta', () => {
    it('UF em revisão: aviso estruturado e a minuta exige confirmação', () => {
        const resultado = calculatePartition(caso({ heirs: [filho('f1'), filho('f2')], assets: [bem('imovel', 3_000_000, { state: 'AM' })] }));
        expect(resultado.itcdBreakdown[0].situacaoTabela).toBe('EM_REVISAO');
        expect(resultado.avisos.find(aviso => aviso.codigo === 'TABELA_EM_REVISAO')).toEqual(
            expect.objectContaining({ categoria: 'TABELA_NAO_HOMOLOGADA', gravidade: 'EXIGE_CONFIRMACAO', ufs: ['AM'] })
        );
        expect(resultado.minuta.motivos.map(motivo => motivo.codigo)).toContain('TABELA_EM_REVISAO');
    });

    it('UF lida na lei e sem assinatura: aviso informativo, sem travar a minuta', () => {
        const resultado = calculatePartition(caso({ heirs: [filho('f1')], assets: [bem('imovel', 1_000_000)] }));
        expect(resultado.avisos).toEqual(
            expect.arrayContaining([expect.objectContaining({ codigo: 'TABELA_PESQUISADA_NAO_CONFERIDA', gravidade: 'INFORMATIVO', ufs: ['SP'] })])
        );
        expect(resultado.minuta.exigeConfirmacao).toBe(false);
    });

    it('AP em mês sem UPF: imposto indeterminado, e não R$ 0,00 com cara de isenção', () => {
        const resultado = calculatePartition(
            caso({ deceased: { deathDate: '2027-01-15' }, heirs: [filho('f1')], assets: [bem('imovel', 1_000_000, { state: 'AP' })] })
        );
        expect(resultado.itcdBreakdown[0]).toEqual(expect.objectContaining({ calculoIndeterminado: true, semUnidadeFiscal: true }));
        expect(resultado.itcdIndeterminado).toBe(true);
        expect(resultado.minuta.exigeConfirmacao).toBe(true);
    });

    it('a doação por excesso de quinhão em UF em revisão também trava a minuta', () => {
        const resultado = calculatePartition(
            caso({
                settings: { excessTreatment: 'GIFT' },
                deceased: { lastResidenceState: 'MG' },
                heirs: [filho('c1', { residenceState: 'MG' }), filho('c2', { residenceState: 'AM' })],
                assets: [conta('conta', 400_000, { assignments: [{ personId: 'c1', percentage: 100, value: 400_000 }] })],
            })
        );
        expect(resultado.donationBreakdown.find(evento => evento.donorState === 'AM')!.situacaoTabela).toBe('EM_REVISAO');
        expect(resultado.minuta.motivos.find(motivo => motivo.codigo === 'TABELA_EM_REVISAO')?.ufs).toEqual(['AM']);
    });

    it.each([
        ['CE', 'sem Ufirce de 2027', 'INDICE_FISCAL_FORA_DA_VIGENCIA'],
        ['AP', 'sem a UPF/AP do mês', 'INDICE_FISCAL_FORA_DA_VIGENCIA'],
    ])('doação em %s %s: o total sai como indeterminado', (residenceState, _motivo, codigo) => {
        const resultado = calculatePartition(
            caso({
                settings: { excessTreatment: 'GIFT' },
                deceased: { deathDate: '2027-04-10', lastResidenceState: 'MG' },
                heirs: [filho('c1', { residenceState: 'MG' }), filho('c2', { residenceState })],
                assets: [conta('conta', 400_000, { assignments: [{ personId: 'c1', percentage: 100, value: 400_000 }] })],
            })
        );
        expect(resultado.donationBreakdown[0]).toEqual(expect.objectContaining({ calculoIndeterminado: true, semUnidadeFiscal: true }));
        expect(resultado.itcdIndeterminado).toBe(true);
        expect(resultado.minuta.motivos.map(motivo => motivo.codigo)).toContain(codigo);
    });

    it('o parentesco e o total da herança chegam à tabela (AC)', () => {
        const herdeiro = (id: string, type: string) => ({ id, name: id, type, ...(type === 'COLATERAL' ? { subtype: 'IRMAO' } : { subtype: 'FILHO' }) });
        const acre = (type: string) =>
            calculatePartition(caso({ heirs: [herdeiro('h1', type), herdeiro('h2', type)], assets: [bem('imovel', 2_000_000, { state: 'AC' })] })).taxAmount;
        expect(acre('DESCENDENTE')).toBe(83_000);
        expect(acre('COLATERAL')).toBe(160_000);
    });
});

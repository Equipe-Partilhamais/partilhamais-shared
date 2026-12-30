/**
 * Todos os avisos viajam no mesmo `warningMessage`, e o consumidor rotulava qualquer um deles como
 * "tabela não conferida". `classifyItcdWarning` é o que permite à tela dizer o que de fato houve.
 */
import { describe, expect, it } from 'vitest';
import { calculateItcdForState } from '../services/itcdStrategies';
import {
    avisoDescontoSemDataDoObito,
    avisoIndiceForaDaVigencia,
    avisoPontoAConfirmar,
    avisoTabelaPorSituacao,
    classifyItcdWarning,
    getPerfilItcdUf,
    groupItcdWarningCategories,
} from '../services/itcdStrategies';

describe('classificação das ressalvas do ITCD', () => {
    it('cada frase composta pelo motor é reconhecida na sua categoria', () => {
        expect(classifyItcdWarning(avisoTabelaPorSituacao('AM', getPerfilItcdUf('AM')))).toEqual(['TABELA_NAO_HOMOLOGADA']);
        expect(classifyItcdWarning(avisoPontoAConfirmar('RJ', 'texto da dúvida.'))).toEqual(['BASE_CALCULO']);
        expect(classifyItcdWarning(avisoIndiceForaDaVigencia('UFIR-RJ', 4.65, '2025-01-01'))).toEqual(['INDICE_FISCAL']);
        expect(classifyItcdWarning(avisoDescontoSemDataDoObito())).toEqual(['PRAZO']);
    });

    it('aviso de competência não é confundido com tabela não conferida', () => {
        // Texto composto pelo calculationService (front e back) na resolução dos arts. 158/159.
        const competencia =
            'De cujus no exterior: informe a UF de domicílio do sucessor (aba Autor da Herança) para determinar a competência (arts. 158, III / 159, II, LC 227/2026).';

        expect(classifyItcdWarning(competencia)).toEqual(['COMPETENCIA']);
        expect(classifyItcdWarning('Doador e donatário no exterior: competência estimada pela UF do processo.')).toEqual(['COMPETENCIA']);
    });

    it('o aviso de índice fora da vigência não vira competência por citar a palavra', () => {
        // A frase termina em "Confirme o índice da competência." — sem marcador específico
        // ela cairia em COMPETENCIA e a tela pediria uma UF que já está definida.
        expect(classifyItcdWarning(avisoIndiceForaDaVigencia('UPF/RS', 27.24, '2025-01-01')))
            .not.toContain('COMPETENCIA');
    });

    it('desconto por prazo em MG é PRAZO, e não tabela em revisão', () => {
        const resultado = calculateItcdForState('MG', 1_000_000, { applyInventoryDiscount: true }, '2020-01-10', 'CAUSA_MORTIS');
        expect(classifyItcdWarning(resultado.warningMessage)).toEqual(['PRAZO']);
    });

    it('texto desconhecido não é rotulado como tabela não conferida', () => {
        expect(classifyItcdWarning('Observação livre digitada por outro consumidor.')).toEqual(['OUTRO']);
        expect(classifyItcdWarning(undefined)).toEqual([]);
    });
});

describe('agrupamento das ressalvas por categoria', () => {
    it('separa a UF com prazo da UF em revisão', () => {
        const grupos = groupItcdWarningCategories([
            { state: 'AM', situacaoTabela: 'EM_REVISAO', warningMessage: avisoTabelaPorSituacao('AM', getPerfilItcdUf('AM')) },
            { state: 'MG', situacaoTabela: 'PESQUISADA', warningMessage: avisoDescontoSemDataDoObito() },
        ]);

        expect(grupos).toEqual([
            { categoria: 'TABELA_NAO_HOMOLOGADA', ufs: ['AM'] },
            { categoria: 'PRAZO', ufs: ['MG'] },
        ]);
    });

    it('ausência do carimbo conta como ressalva: o cálculo é de versão anterior', () => {
        const grupos = groupItcdWarningCategories([{ state: 'BA' }]);

        expect(grupos.map(g => g.categoria)).toEqual(['TABELA_NAO_HOMOLOGADA']);
    });

    it('tabela lida na lei e sem aviso não gera ressalva nenhuma', () => {
        expect(groupItcdWarningCategories([{ state: 'BA', situacaoTabela: 'PESQUISADA' }])).toEqual([]);
    });
});

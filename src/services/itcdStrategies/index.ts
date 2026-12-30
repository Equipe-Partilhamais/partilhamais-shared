
import { UF } from '../../types';
import { ItcdDadosDoCaso, ItcdReliability, ItcdResult, ItcdStrategy, ItcdStrategyParams, ItcdTaxType } from './types';
import { isHomologada } from './homologacao';
import { getPerfilItcdUf, situacaoDaVigencia, tabelaForaDaVigencia } from './perfilUf';
import {
    avisoForaDaVigencia,
    avisoIndiceForaDaVigencia,
    avisoPontoAConfirmar,
    avisoTabelaPorSituacao,
    avisoVigenciaSemData,
    pendenciaPorSituacao,
} from './warnings';
import { LEIS_ITCD } from './states';
import { calcularMG } from './states/MG';
import { estrategiaPorTabela, ressalvasDoCaso } from './tabelas';
import { DefaultStrategy } from './states/Default';

export * from './homologacao';
export * from './types';
export * from './warnings';
export * from './perfilUf';
export * from './tabelas';
export { LEIS_ITCD } from './states';

const strategies = Object.fromEntries(
    (Object.keys(LEIS_ITCD) as UF[]).map((uf): [UF, ItcdStrategy] => [uf, estrategiaPorTabela(uf, LEIS_ITCD[uf].tabelas)])
) as Record<UF, ItcdStrategy>;
// Só MG tem benefício por prazo e por valor além da tabela.
strategies.MG = { calculate: calcularMG };

/**
 * Carimba o resultado da estratégia com a confiabilidade da tabela e com os avisos que o
 * consumidor é obrigado a exibir. Fica aqui, e não em cada UF, para que nenhuma estratégia
 * possa "esquecer" de se declarar não homologada.
 */
const stampReliability = (uf: UF, params: ItcdStrategyParams, result: ItcdResult): ItcdResult => {
    const { taxType, deathDate } = params;
    const homologada = isHomologada(uf, taxType);
    const confiabilidade: ItcdReliability = homologada ? 'HOMOLOGADA' : 'NAO_CONFIGURADA';
    const perfil = getPerfilItcdUf(uf, deathDate);

    const avisos = [result.warningMessage];
    // Falta de assinatura não é ressalva do cálculo: vai em `pendenciaHomologacao`. A revisão é, e
    // continua sendo mesmo que alguém assine antes de o ponto ser resolvido.
    if (perfil.situacaoTabela === 'EM_REVISAO') avisos.push(avisoTabelaPorSituacao(uf, perfil));
    if (LEIS_ITCD[uf]) {
        avisos.push(...ressalvasDoCaso(uf, LEIS_ITCD[uf].tabelas, params, result.taxAmount).map(texto => avisoPontoAConfirmar(uf, texto)));
    }

    // A unidade fiscal tem de ser a vigente na data do fato gerador; quando a série não cobre essa
    // data o número sai do último ponto conhecido e isso precisa aparecer.
    const unidade = result.fiscalUnitUsed;
    if (unidade?.outdated) avisos.push(avisoIndiceForaDaVigencia(unidade.name, unidade.value, unidade.vigenciaInicio));

    // A vigência das tabelas é conferida contra a data do fato gerador com ou sem homologação:
    // tabela conferida fora da vigência continua errada.
    const vigencia = situacaoDaVigencia(uf, deathDate);
    if (tabelaForaDaVigencia(vigencia)) avisos.push(avisoForaDaVigencia(uf, perfil, deathDate!));
    else if (vigencia === 'SEM_DATA') avisos.push(avisoVigenciaSemData(uf));

    return {
        ...result,
        confiabilidade,
        warningMessage: avisos.filter(Boolean).join(' ') || undefined,
        pendenciaHomologacao: homologada ? undefined : pendenciaPorSituacao(perfil),
        situacaoTabela: perfil.situacaoTabela,
        ...(vigencia === 'SEM_REGISTRO' ? {} : { vigencia, vigenciaDesde: perfil.vigenciaDesde }),
    };
};

export const calculateItcdForState = (
    uf: UF,
    baseValue: number,
    settings: any,
    deathDate?: string,
    taxType: ItcdTaxType = 'CAUSA_MORTIS',
    dadosDoCaso: ItcdDadosDoCaso = {}
): ItcdResult => {
    const params: ItcdStrategyParams = { baseValue, settings, deathDate, taxType, ...dadosDoCaso };
    return stampReliability(uf, params, (strategies[uf] || DefaultStrategy).calculate(params));
};

import { TabelaItcd } from './tabelas';
/**
 * QUINHAO: a alíquota incide sobre o quinhão de cada herdeiro/legatário — há um fato gerador
 * por beneficiário (CTN, art. 35, parágrafo único). As leis que enquadram a faixa pelo total
 * transmitido dizem isso na própria tabela (`faixaPor`), e o imposto continua sendo por pessoa.
 * MONTE: a alíquota incide sobre o monte transmitido na UF, e o imposto é repartido.
 */
export type BaseDeCalculoItcd = 'QUINHAO' | 'MONTE';
/**
 * true: as dívidas (do espólio e as que oneram o bem) abatem a base.
 * false: a lei manda NÃO abater nenhuma dívida.
 * 'controvertido': a lei não diz, ou diz de forma que não resolve; o motor segue o tratamento
 * escolhido para cada dívida e avisa, mostrando a base bruta e a base com todas as dívidas abatidas.
 */
export type AbatimentoDividasItcd = true | false | 'controvertido';
/**
 * PESQUISADA: a tabela foi lida na lei estadual, com norma, artigo, data e endereço registrados.
 * EM_REVISAO: há um ponto que impede tratar o valor como o da lei (texto contraditório, dado que
 * falta, fonte que não abriu). O motivo vai em `motivoRevisao`, e a minuta exige confirmação.
 */
export type SituacaoTabelaItcd = 'PESQUISADA' | 'EM_REVISAO';
/** A lei tem tabela própria de doação ou aplica a mesma da causa mortis. */
export type TabelaDoacaoItcd = 'PROPRIA' | 'MESMA_DA_CAUSA_MORTIS';
export interface PerfilItcdUf {
    baseDeCalculo: BaseDeCalculoItcd;
    fonteBaseDeCalculo: string;
    abateDividas: AbatimentoDividasItcd;
    fonteAbateDividas: string;
    situacaoTabela: SituacaoTabelaItcd;
    /** Por que a UF está em revisão. */
    motivoRevisao?: string;
    /** Norma, data da leitura e endereço. */
    fonteSituacao: string;
    tabelaDoacao: TabelaDoacaoItcd;
    /** Início dos efeitos da tabela mais antiga registrada: antes disso o cálculo é indeterminado. */
    vigenciaDesde: string;
    /** Fim dos efeitos da última tabela registrada, quando a seguinte ainda não está aqui. */
    revogadaEm?: string;
}
export declare const CTN_35 = "CTN, art. 35, par\u00E1grafo \u00FAnico (um fato gerador por herdeiro ou legat\u00E1rio)";
export declare const descreverFonte: (tabela: TabelaItcd) => string;
/**
 * Perfil da UF na data do fato gerador (sem data, na da última leitura da lei). UF fora do registro
 * (dado antigo ou inválido) recebe um perfil conservador, que exige confirmação: nunca `undefined`,
 * para que nenhum consumidor trate "sem perfil" como "sem ressalva".
 */
export declare const getPerfilItcdUf: (uf: string, dataFatoGerador?: string) => PerfilItcdUf;
/** A base por quinhão desta UF se apoia só no CTN, sem norma estadual registrada? */
export declare const baseSoPeloCtn: (uf: string) => boolean;
/**
 * Situação da vigência das tabelas registradas em relação à data do fato gerador:
 * VIGENTE, ANTERIOR (antes da primeira tabela — nenhuma se aplica), POSTERIOR (depois do fim da
 * última — a seguinte não está aqui), SEM_DATA (a data não foi informada) ou SEM_REGISTRO (UF
 * sem lei registrada).
 */
export declare const situacaoDaVigencia: (uf: string, dataFatoGerador?: string) => "VIGENTE" | "ANTERIOR" | "POSTERIOR" | "SEM_DATA" | "SEM_REGISTRO";
/** Nenhuma tabela registrada se aplica à data: o valor é só referência e o cálculo é indeterminado. */
export declare const tabelaForaDaVigencia: (vigencia?: string) => boolean;
/** A minuta precisa de confirmação explícita do advogado para esta UF? (CALC-06) */
export declare const exigeConfirmacaoNaMinuta: (uf: string, dataFatoGerador?: string) => boolean;

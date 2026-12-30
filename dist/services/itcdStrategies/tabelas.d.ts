import { UF } from '../../types';
import { ItcdResult, ItcdStrategy, ItcdStrategyParams, ItcdTaxType } from './types';
/**
 * FAIXA_A_FAIXA: cada parcela do valor paga a alíquota da sua faixa.
 * SOBRE_O_TOTAL: a alíquota da faixa em que o valor cai incide sobre o valor inteiro.
 * Tabela de uma faixa só (alíquota única) dá o mesmo resultado nos dois métodos.
 */
export type MetodoItcd = 'FAIXA_A_FAIXA' | 'SOBRE_O_TOTAL';
/**
 * QUINHAO: o valor que o beneficiário recebe.
 * TOTAL: a soma do que é transmitido na UF — enquadra a faixa ou a isenção, e o imposto continua
 * sendo cobrado de cada beneficiário na proporção do que recebe.
 */
export type MedidaItcd = 'QUINHAO' | 'TOTAL';
export interface FaixaItcd {
    /** Limite superior da faixa, inclusive, em reais ou na unidade fiscal da UF. */
    ate: number;
    aliquota: number;
    /** O limite pertence à faixa seguinte ("inferior a X"). */
    limiteExclusivo?: boolean;
}
export interface IsencaoPorValorItcd {
    limite: number;
    /** Quem recebe exatamente o limite já paga ("inferior a X"). */
    limiteExclusivo?: boolean;
    /** O limite está em unidade fiscal. Padrão: a mesma medida das faixas da regra. */
    emUnidadeFiscal?: boolean;
    medidaPor: MedidaItcd;
    /**
     * SO_ATE_O_LIMITE: quem passa do limite paga sobre tudo.
     * DEDUZ_DA_BASE: o limite sai da base de todos.
     */
    efeito: 'SO_ATE_O_LIMITE' | 'DEDUZ_DA_BASE';
    /** Valor do quinhão acima do qual a dedução deixa de valer, na mesma unidade do limite. */
    deduzAte?: number;
    artigo: string;
}
export interface RegraItcd {
    metodo: MetodoItcd;
    faixas: FaixaItcd[];
    /** Os limites estão na unidade fiscal da UF (`fiscalUnitsApi`), e não em reais. */
    emUnidadeFiscal?: boolean;
    /** O que enquadra a faixa. Padrão: o quinhão. */
    faixaPor?: MedidaItcd;
    isencao?: IsencaoPorValorItcd;
    /** Alíquota única, sobre o valor inteiro, de quem é parente colateral. */
    aliquotaColateral?: number;
    /** Regra própria dos bens móveis, quando a lei os separa dos imóveis. */
    regraDosMoveis?: RegraItcd;
    /** Pontos em que a lei admite outra leitura e o valor mudaria. Avisa, sem travar. */
    ressalvas?: readonly RessalvaItcd[];
    /** Dúvida sobre faixa a faixa ou valor inteiro que já existia antes da LC 227/2026. */
    ressalvaDoMetodo?: string;
    /** Artigo(s) da tabela, do método e da isenção. */
    artigos: string;
}
/**
 * Ponto da lei a confirmar. Só avisa quando a dúvida muda o imposto do caso. Os limites estão na
 * medida das faixas e olham o valor recebido ou, com `comVariosBeneficiarios`, o total transmitido.
 */
export interface RessalvaItcd {
    texto: string;
    acimaDe?: number;
    ate?: number;
    /** Fim da dúvida (AAAA-MM-DD), exclusive: ela só existe para fatos geradores anteriores. */
    antesDe?: string;
    /** As leituras só divergem quando há mais de um beneficiário. */
    comVariosBeneficiarios?: boolean;
    /** A dúvida é sobre a própria isenção: vale quando o imposto deu zero, e não quando há imposto. */
    sobreValorIsento?: boolean;
}
export interface DividasItcd {
    /** A lei manda abater as dívidas da base (true), proíbe (false) ou não resolve ('controvertido'). */
    abate: true | false | 'controvertido';
    fonte: string;
}
export interface TabelaItcd {
    /** Início dos efeitos (AAAA-MM-DD), inclusive. */
    desde: string;
    /** Fim dos efeitos (AAAA-MM-DD), exclusive. Só na última tabela conhecida da UF, quando já se sabe que ela caducou. */
    ate?: string;
    /** Lei e redação aplicadas. */
    norma: string;
    /** Endereço do texto lido. */
    url: string;
    /** OFICIAL: site do Estado. SECUNDARIA: o texto oficial não abriu e a lei foi lida em repositório privado. */
    fonte: 'OFICIAL' | 'SECUNDARIA';
    /** Data da leitura (AAAA-MM-DD). */
    consultadaEm: string;
    causaMortis: RegraItcd;
    doacao: RegraItcd;
    /** Regra de dívidas deste período, quando difere da regra da UF. */
    dividas?: DividasItcd;
    /** Motivo que impede tratar o valor como o da lei neste período. Trava a minuta. */
    emRevisao?: string;
}
/** O que o PartilhaMais registra da lei de uma UF (`states/XX.ts`). */
export interface LeiItcdUf {
    /** Da mais antiga para a mais nova; cada uma vale até o início da seguinte. */
    tabelas: readonly TabelaItcd[];
    dividas: DividasItcd;
    /** Artigo estadual que cobra o imposto sobre o quinhão, quando a lei o diz (o CTN vale para todas). */
    fonteQuinhao?: string;
    /** O que a lei prevê e o cálculo não aplica, por depender de dado que o caso não tem. */
    naoAplicado?: readonly string[];
}
export declare const regraDaTabela: (tabela: TabelaItcd, taxType: ItcdTaxType) => RegraItcd;
/**
 * Tabela da data do fato gerador. Data anterior à primeira tabela devolve a primeira;
 * `situacaoDaVigencia` é quem diz que ela não se aplica.
 */
export declare const tabelaNaData: (tabelas: readonly TabelaItcd[], data?: string) => TabelaItcd;
/** Pares [limite, alíquota], do menor para o maior; o último limite é `Infinity`. */
export declare const emFaixas: (...pares: ReadonlyArray<readonly [ate: number, aliquota: number]>) => FaixaItcd[];
/** Alíquota única, sem faixas. */
export declare const aliquotaUnica: (aliquota: number, artigos: string) => RegraItcd;
/** Faixas em uma frase, para o fundamento do relatório: "2% até X; 4% até Y; 8% acima". */
export declare const descreverFaixas: (regra: RegraItcd, nomeDaUnidade?: string) => string;
export declare const descreverIsencao: (isencao: IsencaoPorValorItcd, emUnidadeFiscal: boolean, nomeDaUnidade?: string) => string;
export declare const descreverMetodo: (regra: RegraItcd) => string;
export declare const usaUnidadeFiscal: (regra: RegraItcd) => boolean;
/** Pontos da lei que admitem outra leitura e mudam o imposto deste caso. */
export declare const ressalvasDoCaso: (uf: UF, tabelas: readonly TabelaItcd[], { baseValue, deathDate, taxType, totalTransmitido }: ItcdStrategyParams, imposto: number) => string[];
/** Calcula pela tabela vigente na data do fato gerador. */
export declare const calcularPelaTabela: (uf: UF, tabelas: readonly TabelaItcd[], { baseValue, deathDate, taxType, totalTransmitido, colateral, parcelaDeMoveis }: ItcdStrategyParams) => ItcdResult;
export declare const estrategiaPorTabela: (uf: UF, tabelas: readonly TabelaItcd[]) => ItcdStrategy;

import type { UF } from '../../types';
import type { FiscalUnitVigencia } from '../fiscalUnitsApi';

// MULTA E JUROS DO ITCD COMO DADO.
//
// Cada UF é uma lista de períodos por componente, no mesmo estilo das tabelas de alíquota
// (`itcdStrategies/states`): vigência, norma, artigo e endereço do texto lido. Só entra a mora de
// quem paga por conta própria; a multa que depende de ação fiscal fica em `outrasPenalidades`.

export type ViaDoInventario = 'JUDICIAL' | 'EXTRAJUDICIAL';

/** Prazo somado a uma data: primeiro os meses, depois os dias e, por fim, o prazo seguinte. */
export interface PrazoLegal {
    meses?: number;
    dias?: number;
    depois?: PrazoLegal;
}

/** A lei do período não prevê a cobrança, ou só a prevê em ação fiscal. O valor é zero. */
export interface SemPrevisao {
    tipo: 'SEM_PREVISAO';
    motivo: string;
}

/** Não há regra que se possa aplicar com segurança. O valor fica indeterminado, nunca zero. */
export interface RegraNaoCalculada {
    tipo: 'NAO_CALCULADA';
    /**
     * NAO_VERIFICADA: a norma existe, mas o texto não foi lido.
     * NAO_LOCALIZADA: a norma foi procurada e não foi achada.
     * DEPENDE_DE_INDICE: a norma foi lida, mas exige correção monetária que o sistema não calcula.
     */
    situacao: 'NAO_VERIFICADA' | 'NAO_LOCALIZADA' | 'DEPENDE_DE_INDICE';
    motivo: string;
}

export interface DegrauDeMulta {
    percentual: number;
    /**
     * Quando o degrau começa. Ausente: no primeiro dia de atraso.
     * `contadoDe` separa as duas leituras de "se o atraso exceder a 180 dias": desde o óbito ou
     * desde o fim do prazo.
     */
    quando?: { contadoDe: 'OBITO' | 'FIM_DO_PRAZO'; passarDe: PrazoLegal };
}

export type PenalidadePorAtraso =
    | { forma: 'PERCENTUAL'; degraus: readonly DegrauDeMulta[] }
    | { forma: 'POR_DIA'; percentual: number; teto: number }
    | { forma: 'POR_MES_OU_FRACAO'; percentual: number; teto: number; minimo: { valor: number; validoAte: string } }
    | { forma: 'VALOR_FIXO'; unidadesFiscais: number };

/** Multa por abrir o inventário, ou entregar a declaração, depois do prazo. */
export interface MultaPorAtraso {
    tipo: 'MULTA_POR_ATRASO';
    /** Contado do óbito. */
    prazo: PrazoLegal;
    /** Vias a que a multa se aplica. Ausente: as duas. */
    vias?: readonly ViaDoInventario[];
    /** Vias em que o prazo conta de um ato do processo, e não do óbito: o último dia tem de ser informado. */
    prazoContadoDoProcesso?: readonly ViaDoInventario[];
    penalidade: PenalidadePorAtraso;
    minimoEmUnidadesFiscais?: number;
}

export interface FaixaDeMora {
    /** Último dia de atraso da faixa, inclusive. Ausente: sem limite. */
    ateDias?: number;
    /** O limite que cai em dia não útil passa para o dia útil seguinte. */
    prorrogaLimite?: boolean;
    percentual?: number;
    percentualPorDia?: number;
    /** Por mês completo; os dias restantes entram na proporção de 1/30 por dia. */
    percentualPorMes?: number;
}

export interface MultaDeMora {
    tipo: 'MULTA_DE_MORA';
    faixas: readonly FaixaDeMora[];
    teto: number;
    /** A lei manda aplicar o percentual sobre o imposto corrigido por um índice que o sistema não calcula. */
    sobreValorCorrigidoPor?: string;
    /** A multa é cobrada uma só vez quando o inventário e o pagamento atrasam. */
    naoAcumulaComAbertura?: boolean;
}

export type TaxaDoMes = 'SELIC' | number;

/** Juros somados mês a mês, sem capitalizar. */
export interface JurosMensais {
    tipo: 'JUROS_MENSAIS';
    /** Taxa do mês em que o prazo venceu. Ausente: esse mês não conta. */
    noMesDoVencimento?: TaxaDoMes;
    /** O mês do vencimento só conta se sobrou algum dia dele depois do vencimento. */
    soSeRestarDiaNoMesDoVencimento?: boolean;
    nosMesesSeguintes: TaxaDoMes;
    noMesDoPagamento: number;
    /** Percentual de quem paga atrasado, mas dentro do próprio mês do vencimento. */
    pagoNoMesDoVencimento: number;
    minimoPorMes?: number;
    incideSobreMultaDeMora?: boolean;
    /** A lei também manda corrigir o imposto por um índice que o sistema não calcula. */
    correcaoNaoCalculada?: string;
}

/** Juros simples por mês ou fração, contados de data a data desde o dia seguinte ao vencimento. */
export interface JurosPorMesOuFracao {
    tipo: 'JUROS_POR_MES_OU_FRACAO';
    percentual: number;
    /** Conta os meses do calendário tocados pelo atraso, em vez de data a data. */
    porMesDoCalendario?: boolean;
    correcaoNaoCalculada?: string;
}

/** Atualização pelo VMAC (Espírito Santo), que já embute a SELIC. */
export interface JurosPorVmac {
    tipo: 'JUROS_POR_VMAC';
    atualizaAte: 'MES_ANTERIOR_AO_PAGAMENTO' | 'MES_DO_PAGAMENTO';
    noMesDoPagamento: number;
}

export type RegraDeAtraso = MultaPorAtraso | SemPrevisao | RegraNaoCalculada;
export type RegraDeMora = MultaDeMora | SemPrevisao | RegraNaoCalculada;
export type RegraDeJuros = JurosMensais | JurosPorMesOuFracao | JurosPorVmac | SemPrevisao | RegraNaoCalculada;

/** Ponto em que a lei admite duas leituras. */
export interface Controversia<Regra> {
    /** As duas leituras, dizendo qual o cálculo aplica. */
    texto: string;
    /** A outra leitura, para mostrar o valor. Só há aviso quando o resultado muda. */
    outraRegra?: Regra;
    /** A pergunta a levar ao advogado. */
    pergunta: string;
}

export interface RessalvaDoPeriodo {
    texto: string;
    /** Limita a ressalva aos atrasos começados entre as datas, inclusive. */
    desde?: string;
    ate?: string;
    via?: ViaDoInventario;
}

export interface FonteLegal {
    norma: string;
    artigo: string;
    url: string;
    /** OFICIAL: site do Estado. SECUNDARIA: o texto oficial não abriu e a norma foi lida em repositório privado. */
    fonte: 'OFICIAL' | 'SECUNDARIA';
}

/** Vale até o início do período seguinte. */
export interface PeriodoLegal<Regra> extends FonteLegal {
    /** Início dos efeitos (AAAA-MM-DD), inclusive. */
    desde: string;
    /** A lei só alcança óbitos a partir de `desde`. Padrão: vale a data do atraso. */
    soParaObitosDesdeEssaData?: boolean;
    regra: Regra;
    controversia?: Controversia<Regra>;
    ressalvas?: readonly RessalvaDoPeriodo[];
}

export interface PrazoDePagamento extends FonteLegal {
    /** Óbitos a partir desta data. */
    desde: string;
    texto: string;
    /** Só quando a lei conta o prazo do óbito. */
    contadoDoObito?: {
        prazo: PrazoLegal;
        /** Vias em que esse é o próprio vencimento. Nas demais, é só o limite máximo. */
        vencimentoNasVias: readonly ViaDoInventario[];
    };
}

export interface LeiDeMultaEJuros {
    consultadaEm: string;
    aberturaDoInventario: readonly PeriodoLegal<RegraDeAtraso>[];
    /** Só nas UFs em que a lei multa o atraso na declaração do imposto. */
    declaracao?: readonly PeriodoLegal<RegraDeAtraso>[];
    multaDeMora: readonly PeriodoLegal<RegraDeMora>[];
    jurosDeMora: readonly PeriodoLegal<RegraDeJuros>[];
    prazoDePagamento: readonly PrazoDePagamento[];
    /** O prazo de pagamento que cai em dia não útil só é prorrogado dentro do mesmo mês. */
    prorrogaSoDentroDoMes?: boolean;
    /** Multas que dependem de ação fiscal ou de outro fato. Nunca entram na conta. */
    outrasPenalidades: readonly string[];
    /** Unidade fiscal das multas, quando a UF não tem série em `fiscalUnitsApi`. */
    unidadeFiscal?: { nome: string; valores: readonly FiscalUnitVigencia[] };
}

export interface EntradaMultaEJuros {
    uf: UF;
    /** Imposto devido, sem descontos e sem acréscimos, em reais. */
    impostoDevido: number;
    /** Todas as datas em AAAA-MM-DD. */
    dataObito?: string;
    dataAberturaInventario?: string;
    /** Entrega da declaração do imposto à Fazenda (GO, TO, RJ, PE e AC). */
    dataEntregaDeclaracao?: string;
    /** Último dia para declarar, quando o prazo conta de um ato do processo judicial. */
    prazoFinalDeclaracao?: string;
    /** Vencimento do imposto. Dispensável quando a lei o conta do óbito. */
    dataVencimento?: string;
    dataPagamento?: string;
    via?: ViaDoInventario;
}

/**
 * CALCULADO: o valor é o da lei.
 * PARCIAL: há uma parte que não foi calculada; o valor é o da parte calculada.
 * EM_DIA: o ato foi praticado no prazo.
 * NAO_PREVISTO: a lei não cobra, ou só cobra em ação fiscal.
 * NAO_INFORMADO: falta um dado do caso.
 * INDETERMINADO: falta a regra ou o índice.
 */
export type StatusDoComponente = 'CALCULADO' | 'PARCIAL' | 'EM_DIA' | 'NAO_PREVISTO' | 'NAO_INFORMADO' | 'INDETERMINADO';

export interface RegraAplicada extends FonteLegal {
    desde: string;
}

export interface MesDeJuros {
    /** AAAA-MM. */
    mes: string;
    percentual: number;
    origem: 'SELIC' | 'TAXA_DA_LEI' | 'MINIMO_DA_LEI';
}

export interface ComponenteMultaEJuros {
    status: StatusDoComponente;
    /** Em reais. `null`: não foi possível calcular (nunca zero por falta de dado). */
    valor: number | null;
    /** Percentual sobre a base. `null` quando não há percentual (valor fixo ou não calculado). */
    percentual: number | null;
    /** Maior percentual que a lei aplicada permite. */
    teto?: number;
    diasDeAtraso?: number;
    mesesDeAtraso?: number;
    /** Último dia do prazo, já prorrogado quando cai em fim de semana. */
    prazoFinal?: string;
    /** Norma usada. Nos juros pode haver mais de uma, mês a mês. */
    regras: RegraAplicada[];
    /** A lei admite outra leitura e o valor deste caso mudaria. */
    controvertido: boolean;
    /** Valor pela outra leitura, quando calculável. */
    valorPelaOutraLeitura?: number;
    explicacao: string;
    /** Só nos juros: a taxa de cada mês. */
    meses?: MesDeJuros[];
}

export type CodigoAvisoMultaEJuros =
    | 'DADO_AUSENTE'
    | 'DATA_INCONSISTENTE'
    | 'REGRA_CONTROVERTIDA'
    | 'REGRA_NAO_VERIFICADA'
    | 'RESSALVA'
    | 'SELIC_NAO_PUBLICADA'
    | 'CORRECAO_NAO_CALCULADA'
    | 'INDICE_FISCAL'
    | 'MUDANCA_DE_LEI'
    | 'LEI_MAIS_BENEFICA'
    | 'PRAZO_PRORROGADO'
    | 'POSSIVEL_FERIADO';

export type NomeDoComponente = 'ABERTURA_DO_INVENTARIO' | 'DECLARACAO' | 'MULTA_DE_MORA' | 'JUROS_DE_MORA' | 'VENCIMENTO';

export interface AvisoMultaEJuros {
    codigo: CodigoAvisoMultaEJuros;
    componente?: NomeDoComponente;
    /** Texto pronto para exibir. */
    mensagem: string;
}

export interface VencimentoApurado {
    /** Como informado ou calculado, sem prorrogação. `null` quando falta. */
    data: string | null;
    origem: 'INFORMADO' | 'CONTADO_DO_OBITO' | 'NAO_INFORMADO';
    /** Último dia possível pela lei, quando ela fixa um limite a partir do óbito. */
    limiteLegal?: string;
    regra?: RegraAplicada;
    /** O prazo, nas palavras da lei. */
    texto: string;
}

export interface ResultadoMultaEJuros {
    uf: UF;
    impostoDevido: number;
    vencimento: VencimentoApurado;
    aberturaDoInventario: ComponenteMultaEJuros;
    /** Ausente nas UFs que não multam o atraso na declaração. */
    declaracao?: ComponenteMultaEJuros;
    multaDeMora: ComponenteMultaEJuros;
    jurosDeMora: ComponenteMultaEJuros;
    /** Soma do que foi calculado, em reais. Só é o total da lei quando `totalCompleto`. */
    total: number;
    /** `false` quando algum componente está parcial, indeterminado ou sem dado. */
    totalCompleto: boolean;
    /** O que falta para completar o cálculo. */
    faltando: string[];
    avisos: AvisoMultaEJuros[];
    outrasPenalidades: readonly string[];
}

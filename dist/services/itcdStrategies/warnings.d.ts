import { ItcdReliability, ItcdWarningCategory } from './types';
import { PerfilItcdUf, SituacaoTabelaItcd } from './perfilUf';
/** Rótulo curto de cada categoria, para a tela e o documento exportado dizerem o que houve. */
export declare const ITCD_WARNING_LABELS: Record<ItcdWarningCategory, string>;
export declare const avisoTabelaForaDaVigencia: (uf: string, vigenciaDesde: string, dataFatoGerador: string) => string;
export declare const avisoTabelaRevogada: (uf: string, revogadaEm: string, dataFatoGerador: string) => string;
/** Aviso de tabela que não se aplica à data, qualquer que seja o lado (antes do início ou após o fim). */
export declare const avisoForaDaVigencia: (uf: string, perfil: Pick<PerfilItcdUf, "vigenciaDesde" | "revogadaEm">, dataFatoGerador: string) => string;
export declare const avisoVigenciaSemData: (uf: string) => string;
/**
 * CALC-03: falta o dado que define o Estado competente. A frase carrega os DOIS marcadores de
 * competência ("competência estimada" e "para determinar a competência"), para cair em
 * COMPETENCIA mesmo que alguém reescreva uma das metades.
 */
export declare const avisoCompetenciaIndeterminada: (dadoFaltante: string, ufProcesso: string, fundamento: string) => string;
/**
 * Revisão 2: de cujus no exterior, parte de um sucessor cuja UF de domicílio não se sabe. Leva os
 * dois marcadores de competência, como `avisoCompetenciaIndeterminada`.
 */
export declare const avisoSucessorSemUf: (nome: string, motivo: "SEM_UF" | "NO_EXTERIOR") => string;
export declare const avisoItcdSemBeneficiarios: (uf: string, base: number) => string;
export declare const avisoDividasNaoAbatidas: (uf: string, fundamento: string) => string;
export declare const avisoAbatimentoControvertido: (uf: string, impostoBaseBruta: number, impostoComTodasAbatidas: number) => string;
/** Ponto da lei a confirmar, registrado em `states/XX.ts` (`ressalvas`). */
export declare const avisoPontoAConfirmar: (uf: string, ressalva: string) => string;
/**
 * CALC-06: o aviso diz em que situação está a tabela da UF. A pesquisada mostra a lei aplicada e só
 * registra que falta a assinatura; a que está em revisão diz por quê e manda refazer o cálculo.
 */
export declare const avisoTabelaPorSituacao: (uf: string, perfil: Pick<PerfilItcdUf, "situacaoTabela" | "motivoRevisao" | "fonteSituacao">) => string;
/** CALC-06: o que falta para homologar, conforme a situação da tabela. */
export declare const pendenciaPorSituacao: (perfil: Pick<PerfilItcdUf, "situacaoTabela" | "motivoRevisao" | "fonteSituacao">) => string;
export declare const avisoIndiceForaDaVigencia: (nome: string, valor: number, vigenciaInicio?: string) => string;
export declare const avisoDescontoSemDataDoObito: () => string;
/**
 * Categorias presentes numa mensagem de ressalva (o campo carrega várias frases concatenadas).
 * Texto sem nenhum marcador conhecido volta como OUTRO — nunca como tabela não conferida.
 */
export declare const classifyItcdWarning: (message?: string) => ItcdWarningCategory[];
/** Item de apuração (por UF ou evento de doação) do qual se extraem as ressalvas. */
export interface ItcdWarningSource {
    state?: string;
    warningMessage?: string;
    confiabilidade?: ItcdReliability;
    situacaoTabela?: SituacaoTabelaItcd;
}
/**
 * Agrupa as ressalvas por categoria, com as UFs afetadas. Usado pela tela e pelo DOCX para
 * que o rótulo exibido corresponda ao que de fato aconteceu.
 *
 * A categoria TABELA_NAO_HOMOLOGADA sai do campo estruturado `situacaoTabela`, não da presença
 * de texto: ausência de carimbo (cálculo gravado por versão anterior) conta como ressalva — o
 * contrário devolveria um selo de qualidade que ninguém emitiu.
 */
export declare const groupItcdWarningCategories: (itens: ReadonlyArray<ItcdWarningSource>) => Array<{
    categoria: ItcdWarningCategory;
    ufs: string[];
}>;

import { UF } from '../../types';
import { LEIS_ITCD } from './states';
import { tabelaNaData, TabelaItcd } from './tabelas';

// Perfil jurídico de cada UF para o ITCD: sobre que base a alíquota incide, se as dívidas abatem a
// base, em que situação está a tabela e desde quando ela vale. Tudo sai de `states/XX.ts`, que
// registra a lei lida; aqui só se deriva. Nada disto é conferência: a homologação continua sendo a
// assinatura humana de `homologacao.ts`.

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

// CTN, art. 35, parágrafo único: "Nas transmissões causa mortis, ocorrem tantos fatos
// geradores distintos quantos sejam os herdeiros ou legatários." Norma geral nacional: vale
// para as 27 UFs enquanto nenhuma lei estadual registrada aqui disser outra coisa.
export const CTN_35 = 'CTN, art. 35, parágrafo único (um fato gerador por herdeiro ou legatário)';

const dataBR = (iso: string): string => iso.split('-').reverse().join('/');

export const descreverFonte = (tabela: TabelaItcd): string =>
    `${tabela.norma}, lida em ${dataBR(tabela.consultadaEm)}${tabela.fonte === 'SECUNDARIA' ? ' em repositório não oficial' : ''}: ${tabela.url}`;

const perfilDaLei = (uf: UF, dataFatoGerador?: string): PerfilItcdUf => {
    const lei = LEIS_ITCD[uf];
    const aplicada = tabelaNaData(lei.tabelas, dataFatoGerador);
    const dividas = aplicada.dividas ?? lei.dividas;
    return {
        baseDeCalculo: 'QUINHAO',
        fonteBaseDeCalculo: lei.fonteQuinhao ? `${CTN_35}; ${lei.fonteQuinhao}` : CTN_35,
        abateDividas: dividas.abate,
        fonteAbateDividas: dividas.fonte,
        situacaoTabela: aplicada.emRevisao ? 'EM_REVISAO' : 'PESQUISADA',
        motivoRevisao: aplicada.emRevisao,
        fonteSituacao: descreverFonte(aplicada),
        tabelaDoacao: aplicada.doacao === aplicada.causaMortis ? 'MESMA_DA_CAUSA_MORTIS' : 'PROPRIA',
        vigenciaDesde: lei.tabelas[0].desde,
        revogadaEm: lei.tabelas[lei.tabelas.length - 1].ate,
    };
};

/**
 * Perfil da UF na data do fato gerador (sem data, na da última leitura da lei). UF fora do registro
 * (dado antigo ou inválido) recebe um perfil conservador, que exige confirmação: nunca `undefined`,
 * para que nenhum consumidor trate "sem perfil" como "sem ressalva".
 */
export const getPerfilItcdUf = (uf: string, dataFatoGerador?: string): PerfilItcdUf =>
    LEIS_ITCD[uf as UF] ? perfilDaLei(uf as UF, dataFatoGerador) : {
        baseDeCalculo: 'QUINHAO',
        fonteBaseDeCalculo: CTN_35,
        abateDividas: 'controvertido',
        fonteAbateDividas: 'UF sem lei registrada no PartilhaMais.',
        situacaoTabela: 'EM_REVISAO',
        motivoRevisao: `não há lei registrada para a UF "${uf}"`,
        fonteSituacao: `UF "${uf}" sem lei registrada`,
        tabelaDoacao: 'MESMA_DA_CAUSA_MORTIS',
        vigenciaDesde: '',
    };

/** A base por quinhão desta UF se apoia só no CTN, sem norma estadual registrada? */
export const baseSoPeloCtn = (uf: string): boolean => getPerfilItcdUf(uf).fonteBaseDeCalculo === CTN_35;

/**
 * Situação da vigência das tabelas registradas em relação à data do fato gerador:
 * VIGENTE, ANTERIOR (antes da primeira tabela — nenhuma se aplica), POSTERIOR (depois do fim da
 * última — a seguinte não está aqui), SEM_DATA (a data não foi informada) ou SEM_REGISTRO (UF
 * sem lei registrada).
 */
export const situacaoDaVigencia = (
    uf: string,
    dataFatoGerador?: string
): 'VIGENTE' | 'ANTERIOR' | 'POSTERIOR' | 'SEM_DATA' | 'SEM_REGISTRO' => {
    const { vigenciaDesde: desde, revogadaEm } = getPerfilItcdUf(uf);
    if (!desde) return 'SEM_REGISTRO';
    if (!dataFatoGerador) return 'SEM_DATA';
    const data = dataFatoGerador.slice(0, 10);
    if (data < desde) return 'ANTERIOR';
    return revogadaEm && data >= revogadaEm ? 'POSTERIOR' : 'VIGENTE';
};

/** Nenhuma tabela registrada se aplica à data: o valor é só referência e o cálculo é indeterminado. */
export const tabelaForaDaVigencia = (vigencia?: string): boolean => vigencia === 'ANTERIOR' || vigencia === 'POSTERIOR';

/** A minuta precisa de confirmação explícita do advogado para esta UF? (CALC-06) */
export const exigeConfirmacaoNaMinuta = (uf: string, dataFatoGerador?: string): boolean =>
    getPerfilItcdUf(uf, dataFatoGerador).situacaoTabela === 'EM_REVISAO';

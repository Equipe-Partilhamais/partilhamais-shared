"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.groupItcdWarningCategories = exports.classifyItcdWarning = exports.avisoDescontoSemDataDoObito = exports.avisoIndiceForaDaVigencia = exports.pendenciaPorSituacao = exports.avisoTabelaPorSituacao = exports.avisoPontoAConfirmar = exports.avisoAbatimentoControvertido = exports.avisoDividasNaoAbatidas = exports.avisoItcdSemBeneficiarios = exports.avisoSucessorSemUf = exports.avisoCompetenciaIndeterminada = exports.avisoVigenciaSemData = exports.avisoForaDaVigencia = exports.avisoTabelaRevogada = exports.avisoTabelaForaDaVigencia = exports.ITCD_WARNING_LABELS = void 0;
const formatters_1 = require("../../utils/formatters");
/**
 * Composição e classificação das ressalvas do ITCD.
 *
 * O motor entrega todos os avisos num único `warningMessage`, e o consumidor chamava
 * qualquer um deles de "tabela não conferida contra a lei estadual" — rótulo errado para
 * um aviso de prazo de desconto ou de competência. As frases NASCEM aqui (builders) e são
 * RECONHECIDAS aqui (marcadores): quem mudar o texto muda o rótulo junto, e a tela não
 * volta a rotular errado.
 */
// Trecho invariável de cada frase: é o que o builder interpola e o que o classificador procura.
const M_EM_REVISAO = 'está em revisão no PartilhaMais';
const M_INDICE_FORA_DA_VIGENCIA = 'não cobre a data do fato gerador';
const M_PRAZO_SEM_DATA = 'Desconto não calculado';
// Estes dois são compostos FORA do motor, na resolução de competência dos arts. 158/159
// (calculationService do front e do back). Ficam registrados aqui porque é aqui que o
// consumidor pergunta "de que tipo é esta ressalva"; sem o registro, um aviso de competência
// cairia em OUTRO e voltaria a ser exibido sob o rótulo de tabela não conferida.
const M_COMPETENCIA_SUCESSOR = 'para determinar a competência';
const M_COMPETENCIA_ESTIMADA = 'competência estimada';
// Compostos pelo motor de partilha (`services/partilha`), ao montar a base de cada UF.
const M_SEM_BENEFICIARIOS = 'sem beneficiário para ratear a base';
const M_DIVIDAS_NAO_ABATIDAS = 'as dívidas não são abatidas da base do ITCD';
const M_PONTO_A_CONFIRMAR = 'há um ponto da lei a confirmar';
const M_ABATIMENTO_CONTROVERTIDO = 'abatimento de dívidas na base do ITCD não tem regra registrada';
// Vigência da tabela codificada (revisão): fato gerador anterior ao início registrado, ou sem data.
const M_TABELA_FORA_DA_VIGENCIA = 'anterior ao início de vigência da tabela registrada';
const M_TABELA_REVOGADA = 'posterior ao fim de vigência da tabela registrada';
const M_VIGENCIA_SEM_DATA = 'a data do fato gerador é que define a tabela aplicável';
const MARCADORES = [
    { categoria: 'TABELA_NAO_HOMOLOGADA', marcador: M_EM_REVISAO },
    { categoria: 'TABELA_NAO_HOMOLOGADA', marcador: M_TABELA_FORA_DA_VIGENCIA },
    { categoria: 'TABELA_NAO_HOMOLOGADA', marcador: M_TABELA_REVOGADA },
    { categoria: 'TABELA_NAO_HOMOLOGADA', marcador: M_VIGENCIA_SEM_DATA },
    { categoria: 'INDICE_FISCAL', marcador: M_INDICE_FORA_DA_VIGENCIA },
    { categoria: 'COMPETENCIA', marcador: M_COMPETENCIA_SUCESSOR },
    { categoria: 'COMPETENCIA', marcador: M_COMPETENCIA_ESTIMADA },
    { categoria: 'BASE_CALCULO', marcador: M_SEM_BENEFICIARIOS },
    { categoria: 'BASE_CALCULO', marcador: M_DIVIDAS_NAO_ABATIDAS },
    { categoria: 'BASE_CALCULO', marcador: M_ABATIMENTO_CONTROVERTIDO },
    { categoria: 'BASE_CALCULO', marcador: M_PONTO_A_CONFIRMAR },
    { categoria: 'PRAZO', marcador: M_PRAZO_SEM_DATA },
];
/** Rótulo curto de cada categoria, para a tela e o documento exportado dizerem o que houve. */
exports.ITCD_WARNING_LABELS = {
    TABELA_NAO_HOMOLOGADA: 'a tabela de ITCD está em revisão ou não cobre a data do fato gerador',
    INDICE_FISCAL: 'a unidade fiscal usada não cobre a data do fato gerador',
    COMPETENCIA: 'a competência do imposto depende de dado que ainda não foi informado',
    BASE_CALCULO: 'a base de cálculo depende de interpretação da lei ou de dado que falta no caso',
    PRAZO: 'há desconto por prazo que depende de data não informada',
    OUTRO: 'há ressalva registrada pelo motor de cálculo',
};
const reais = (valor) => (0, formatters_1.formatCurrency)(valor);
/** AAAA-MM-DD → DD/MM/AAAA, sem depender do locale do Node. */
const dataBR = (iso) => {
    const [a, m, d] = iso.slice(0, 10).split('-');
    return `${d}/${m}/${a}`;
};
const avisoTabelaForaDaVigencia = (uf, vigenciaDesde, dataFatoGerador) => `ITCD de ${uf} INDETERMINADO: o fato gerador (${dataBR(dataFatoGerador)}) é ${M_TABELA_FORA_DA_VIGENCIA} ` +
    `(${dataBR(vigenciaDesde)}). A tabela aplicável nessa data não está no PartilhaMais: o valor exibido é o da tabela mais ` +
    `antiga registrada, só como referência, e não vale para este fato gerador.`;
exports.avisoTabelaForaDaVigencia = avisoTabelaForaDaVigencia;
const avisoTabelaRevogada = (uf, revogadaEm, dataFatoGerador) => `ITCD de ${uf} INDETERMINADO: o fato gerador (${dataBR(dataFatoGerador)}) é ${M_TABELA_REVOGADA} ` +
    `(${dataBR(revogadaEm)}). A tabela seguinte não está no PartilhaMais: o valor exibido é o da tabela anterior, só como ` +
    `referência, e não vale para este fato gerador.`;
exports.avisoTabelaRevogada = avisoTabelaRevogada;
/** Aviso de tabela que não se aplica à data, qualquer que seja o lado (antes do início ou após o fim). */
const avisoForaDaVigencia = (uf, perfil, dataFatoGerador) => perfil.revogadaEm && dataFatoGerador.slice(0, 10) >= perfil.revogadaEm
    ? (0, exports.avisoTabelaRevogada)(uf, perfil.revogadaEm, dataFatoGerador)
    : (0, exports.avisoTabelaForaDaVigencia)(uf, perfil.vigenciaDesde, dataFatoGerador);
exports.avisoForaDaVigencia = avisoForaDaVigencia;
const avisoVigenciaSemData = (uf) => `ITCD de ${uf}: ${M_VIGENCIA_SEM_DATA}. Informe a data do óbito.`;
exports.avisoVigenciaSemData = avisoVigenciaSemData;
/**
 * CALC-03: falta o dado que define o Estado competente. A frase carrega os DOIS marcadores de
 * competência ("competência estimada" e "para determinar a competência"), para cair em
 * COMPETENCIA mesmo que alguém reescreva uma das metades.
 */
const avisoCompetenciaIndeterminada = (dadoFaltante, ufProcesso, fundamento) => `Competência indeterminada: ${dadoFaltante} não foi informado, e é ele que define o Estado competente (${fundamento}). ` +
    `O valor desta UF está com ${M_COMPETENCIA_ESTIMADA} pela UF do processo (${ufProcesso}) apenas como referência; ` +
    `informe o dado ${M_COMPETENCIA_SUCESSOR} antes de recolher o imposto ou gerar a minuta.`;
exports.avisoCompetenciaIndeterminada = avisoCompetenciaIndeterminada;
/**
 * Revisão 2: de cujus no exterior, parte de um sucessor cuja UF de domicílio não se sabe. Leva os
 * dois marcadores de competência, como `avisoCompetenciaIndeterminada`.
 */
const avisoSucessorSemUf = (nome, motivo) => motivo === 'NO_EXTERIOR'
    ? `Sucessor ${nome} domiciliado no exterior: com o de cujus também no exterior, a competência sobre a parte dele segue ` +
        `a localização do bem no Brasil (LC 227/2026, art. 159, V), que o cadastro não informa — ${M_COMPETENCIA_ESTIMADA} ` +
        `apenas como referência; informe a localização do bem ${M_COMPETENCIA_SUCESSOR}.`
    : `Sucessor ${nome} sem UF de domicílio informada: a competência sobre a parte dele nos bens que seguem o domicílio do ` +
        `sucessor (LC 227/2026, arts. 158, III, e 159, II) não pode ser determinada — ${M_COMPETENCIA_ESTIMADA} apenas como ` +
        `referência; informe a UF de residência na qualificação ${M_COMPETENCIA_SUCESSOR}.`;
exports.avisoSucessorSemUf = avisoSucessorSemUf;
const avisoItcdSemBeneficiarios = (uf, base) => `ITCD de ${uf} não calculado: ${M_SEM_BENEFICIARIOS} de ${reais(base)} — nenhum herdeiro ou legatário recebe quinhão ` +
    `neste cálculo (CTN, art. 35, parágrafo único). Cadastre os herdeiros antes de usar o valor.`;
exports.avisoItcdSemBeneficiarios = avisoItcdSemBeneficiarios;
const avisoDividasNaoAbatidas = (uf, fundamento) => `Em ${uf} ${M_DIVIDAS_NAO_ABATIDAS}, qualquer que seja o tratamento escolhido para a dívida (${fundamento}). ` +
    `Há decisões judiciais admitindo o abatimento de dívida comprovada; adotar essa tese é decisão do advogado e, ` +
    `em regra, depende de medida judicial.`;
exports.avisoDividasNaoAbatidas = avisoDividasNaoAbatidas;
const avisoAbatimentoControvertido = (uf, impostoBaseBruta, impostoComTodasAbatidas) => `Em ${uf} o ${M_ABATIMENTO_CONTROVERTIDO} no PartilhaMais: o cálculo seguiu o tratamento escolhido para cada dívida. ` +
    `Sem abater nenhuma dívida o ITCD seria ${reais(impostoBaseBruta)}; abatendo todas, ${reais(impostoComTodasAbatidas)}. ` +
    `Confirme a regra da SEFAZ/${uf} antes de usar.`;
exports.avisoAbatimentoControvertido = avisoAbatimentoControvertido;
/** Ponto da lei a confirmar, registrado em `states/XX.ts` (`ressalvas`). */
const avisoPontoAConfirmar = (uf, ressalva) => `Em ${uf} ${M_PONTO_A_CONFIRMAR}: ${ressalva} Confirme na SEFAZ/${uf} antes de usar.`;
exports.avisoPontoAConfirmar = avisoPontoAConfirmar;
const descreveIndice = (valor, vigenciaInicio) => `R$ ${valor.toFixed(2)}${vigenciaInicio ? `, vigência ${vigenciaInicio}` : ''}`;
/**
 * CALC-06: o aviso diz em que situação está a tabela da UF. A pesquisada mostra a lei aplicada e só
 * registra que falta a assinatura; a que está em revisão diz por quê e manda refazer o cálculo.
 */
const avisoTabelaPorSituacao = (uf, perfil) => perfil.situacaoTabela === 'EM_REVISAO'
    ? `A tabela de ITCD de ${uf} ${M_EM_REVISAO}: ${perfil.motivoRevisao}. Confira o cálculo na SEFAZ/${uf} antes de recolher ` +
        `o imposto ou de usar o valor na minuta.`
    : `ITCD de ${uf} calculado conforme a lei estadual (${perfil.fonteSituacao}), ainda sem conferência assinada por um responsável.`;
exports.avisoTabelaPorSituacao = avisoTabelaPorSituacao;
/** CALC-06: o que falta para homologar, conforme a situação da tabela. */
const pendenciaPorSituacao = (perfil) => perfil.situacaoTabela === 'EM_REVISAO'
    ? `Em revisão: ${perfil.motivoRevisao}.`
    : `Conforme ${perfil.fonteSituacao}. Falta a conferência assinada por um responsável identificado.`;
exports.pendenciaPorSituacao = pendenciaPorSituacao;
const avisoIndiceForaDaVigencia = (nome, valor, vigenciaInicio) => `Valor de ${nome} usado (${descreveIndice(valor, vigenciaInicio)}) ${M_INDICE_FORA_DA_VIGENCIA}. Confirme o índice da competência.`;
exports.avisoIndiceForaDaVigencia = avisoIndiceForaDaVigencia;
const avisoDescontoSemDataDoObito = () => `Data do óbito não informada. ${M_PRAZO_SEM_DATA}.`;
exports.avisoDescontoSemDataDoObito = avisoDescontoSemDataDoObito;
/**
 * Categorias presentes numa mensagem de ressalva (o campo carrega várias frases concatenadas).
 * Texto sem nenhum marcador conhecido volta como OUTRO — nunca como tabela não conferida.
 */
const classifyItcdWarning = (message) => {
    if (!message)
        return [];
    const encontradas = MARCADORES
        .filter(item => message.includes(item.marcador))
        .map(item => item.categoria);
    const unicas = Array.from(new Set(encontradas));
    return unicas.length > 0 ? unicas : ['OUTRO'];
};
exports.classifyItcdWarning = classifyItcdWarning;
// Da mais grave para a menos: é a ordem em que a tela e o documento listam as ressalvas.
const ORDEM_CATEGORIAS = [
    'TABELA_NAO_HOMOLOGADA',
    'INDICE_FISCAL',
    'COMPETENCIA',
    'BASE_CALCULO',
    'PRAZO',
    'OUTRO',
];
/**
 * Agrupa as ressalvas por categoria, com as UFs afetadas. Usado pela tela e pelo DOCX para
 * que o rótulo exibido corresponda ao que de fato aconteceu.
 *
 * A categoria TABELA_NAO_HOMOLOGADA sai do campo estruturado `situacaoTabela`, não da presença
 * de texto: ausência de carimbo (cálculo gravado por versão anterior) conta como ressalva — o
 * contrário devolveria um selo de qualidade que ninguém emitiu.
 */
const groupItcdWarningCategories = (itens) => {
    const porCategoria = new Map();
    itens.forEach(item => {
        const categorias = new Set((0, exports.classifyItcdWarning)(item.warningMessage));
        if (item.situacaoTabela !== 'PESQUISADA')
            categorias.add('TABELA_NAO_HOMOLOGADA');
        categorias.forEach(categoria => {
            const ufs = porCategoria.get(categoria) || new Set();
            if (item.state)
                ufs.add(item.state);
            porCategoria.set(categoria, ufs);
        });
    });
    return ORDEM_CATEGORIAS
        .filter(categoria => porCategoria.has(categoria))
        .map(categoria => ({
        categoria,
        ufs: Array.from(porCategoria.get(categoria)).sort(),
    }));
};
exports.groupItcdWarningCategories = groupItcdWarningCategories;

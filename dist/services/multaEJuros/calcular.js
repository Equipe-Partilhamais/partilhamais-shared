"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.calcularMultaEJuros = void 0;
const money_1 = require("../../utils/money");
const atraso_1 = require("./atraso");
const comum_1 = require("./comum");
const datas_1 = require("./datas");
const juros_1 = require("./juros");
const leis_1 = require("./leis");
const mora_1 = require("./mora");
const STATUS_COMPLETOS = ['CALCULADO', 'EM_DIA', 'NAO_PREVISTO'];
const QUANTIDADE_DE_VIAS = 2;
/** Lê a data; a que não existe ou é anterior ao óbito vira aviso e conta como não informada. */
const lerData = (apuracao, nome, informada) => {
    if (!informada)
        return undefined;
    const data = (0, datas_1.normalizarData)(informada);
    if (!data) {
        (0, comum_1.avisar)(apuracao, 'DATA_INCONSISTENTE', 'VENCIMENTO', `A ${nome} ("${informada}") não é uma data válida e foi desconsiderada.`);
        return undefined;
    }
    if (apuracao.obito && data < apuracao.obito) {
        (0, comum_1.avisar)(apuracao, 'DATA_INCONSISTENTE', 'VENCIMENTO', `A ${nome} (${(0, datas_1.dataPorExtenso)(data)}) é anterior ao óbito (${(0, datas_1.dataPorExtenso)(apuracao.obito)}) e foi desconsiderada.`);
        return undefined;
    }
    return data;
};
const prazoDePagamentoDoCaso = ({ lei, obito, pagamento }) => {
    const referencia = obito ?? pagamento ?? lei.consultadaEm;
    return [...lei.prazoDePagamento].reverse().find(prazo => prazo.desde <= referencia);
};
const apurarVencimento = (apuracao, informado) => {
    const prazo = prazoDePagamentoDoCaso(apuracao);
    const contadoDoObito = prazo?.contadoDoObito;
    const limiteLegal = contadoDoObito && apuracao.obito ? (0, datas_1.somarPrazo)(apuracao.obito, contadoDoObito.prazo) : undefined;
    const comum = {
        ...(limiteLegal ? { limiteLegal } : {}),
        ...(prazo ? { regra: (0, comum_1.regraAplicada)({ ...prazo, regra: null }) } : {}),
        texto: prazo?.texto ?? 'O prazo de pagamento dos óbitos dessa data não está registrado no PartilhaMais.',
    };
    if (informado) {
        if (limiteLegal && informado > (0, datas_1.proximoDiaUtil)(limiteLegal)) {
            (0, comum_1.avisar)(apuracao, 'DATA_INCONSISTENTE', 'VENCIMENTO', `O vencimento informado (${(0, datas_1.dataPorExtenso)(informado)}) passa do limite da lei, que é ${(0, datas_1.dataPorExtenso)(limiteLegal)} ` +
                `(${prazo.norma}, ${prazo.artigo}). O cálculo usou o informado; confira se houve prorrogação.`);
        }
        return { data: informado, origem: 'INFORMADO', ...comum };
    }
    const { via } = apuracao;
    const vias = contadoDoObito?.vencimentoNasVias ?? [];
    const venceNoLimite = limiteLegal && (vias.length === QUANTIDADE_DE_VIAS || (via && vias.includes(via)));
    return venceNoLimite ? { data: limiteLegal, origem: 'CONTADO_DO_OBITO', ...comum } : { data: null, origem: 'NAO_INFORMADO', ...comum };
};
const prorrogarVencimento = (apuracao, vencimento) => {
    const diaUtil = (0, datas_1.proximoDiaUtil)(vencimento);
    return apuracao.lei.prorrogaSoDentroDoMes && (0, datas_1.mesDaData)(diaUtil) !== (0, datas_1.mesDaData)(vencimento) ? vencimento : diaUtil;
};
// Sem ponto antes do parêntese: a tela e o relatório põem esta descrição no meio de uma frase.
const descreverVencimentoQueFalta = ({ limiteLegal, texto }) => `a data de vencimento do imposto (${limiteLegal ? `${texto} Limite neste caso: ${(0, datas_1.dataPorExtenso)(limiteLegal)}` : texto.replace(/\.$/, '')})`;
/**
 * Multa e juros de quem paga o ITCD da herança atrasado por conta própria, antes de qualquer ação
 * fiscal. Cada componente sai com o valor, a norma e o que falta; nada é estimado: sem data, sem
 * regra lida ou sem índice publicado, o componente fica sem valor.
 *
 * Os descontos por pagamento antecipado não entram aqui.
 */
const calcularMultaEJuros = (entrada) => {
    const lei = leis_1.LEIS_DE_MULTA_E_JUROS[entrada.uf];
    if (!lei)
        throw new Error(`UF sem regra de multa e juros registrada: "${entrada.uf}".`);
    const impostoValido = Number.isFinite(entrada.impostoDevido) && entrada.impostoDevido >= 0;
    const apuracao = {
        uf: entrada.uf,
        lei,
        imposto: impostoValido ? (0, money_1.roundMoney)(entrada.impostoDevido) : 0,
        via: entrada.via,
        avisos: [],
        faltando: [],
    };
    apuracao.obito = lerData(apuracao, 'data do óbito', entrada.dataObito);
    apuracao.pagamento = lerData(apuracao, 'data do pagamento', entrada.dataPagamento);
    const dataDaAbertura = lerData(apuracao, 'data de abertura do inventário', entrada.dataAberturaInventario);
    const dataDaDeclaracao = lerData(apuracao, 'data de entrega da declaração', entrada.dataEntregaDeclaracao);
    const prazoDaDeclaracao = lerData(apuracao, 'data final para entregar a declaração', entrada.prazoFinalDeclaracao);
    const vencimento = apurarVencimento(apuracao, lerData(apuracao, 'data de vencimento', entrada.dataVencimento));
    const semImposto = (componente) => (0, comum_1.semDado)(apuracao, componente, 'o valor do imposto devido');
    const aberturaDoInventario = impostoValido
        ? (0, atraso_1.apurarAtraso)(apuracao, { componente: 'ABERTURA_DO_INVENTARIO', nomeDoDado: 'a data de abertura do inventário', data: dataDaAbertura }, lei.aberturaDoInventario)
        : semImposto('ABERTURA_DO_INVENTARIO');
    const declaracao = lei.declaracao && (impostoValido
        ? (0, atraso_1.apurarAtraso)(apuracao, {
            componente: 'DECLARACAO',
            nomeDoDado: 'a data de entrega da declaração do imposto',
            data: dataDaDeclaracao,
            prazoInformado: prazoDaDeclaracao,
        }, lei.declaracao)
        : semImposto('DECLARACAO'));
    const apurarPagamento = () => {
        if (!impostoValido)
            return [semImposto('MULTA_DE_MORA'), semImposto('JUROS_DE_MORA')];
        const falta = !vencimento.data
            ? descreverVencimentoQueFalta(vencimento)
            : !apuracao.pagamento && 'a data do pagamento';
        if (falta)
            return [(0, comum_1.semDado)(apuracao, 'MULTA_DE_MORA', falta), (0, comum_1.semDado)(apuracao, 'JUROS_DE_MORA', falta)];
        const ultimoDia = prorrogarVencimento(apuracao, vencimento.data);
        if (apuracao.pagamento > vencimento.data)
            (0, comum_1.avisarProrrogacao)(apuracao, 'VENCIMENTO', vencimento.data, ultimoDia);
        const multaDeMora = (0, mora_1.apurarMultaDeMora)(apuracao, ultimoDia, aberturaDoInventario);
        return [multaDeMora, (0, juros_1.apurarJuros)(apuracao, ultimoDia, multaDeMora)];
    };
    const [multaDeMora, jurosDeMora] = apurarPagamento();
    const componentes = [aberturaDoInventario, declaracao, multaDeMora, jurosDeMora]
        .filter((componente) => componente !== undefined);
    return {
        uf: entrada.uf,
        impostoDevido: apuracao.imposto,
        vencimento,
        aberturaDoInventario,
        ...(declaracao ? { declaracao } : {}),
        multaDeMora,
        jurosDeMora,
        total: (0, money_1.fromCents)(componentes.reduce((soma, { valor }) => soma + (0, money_1.toCents)(valor), 0)),
        totalCompleto: componentes.every(({ status }) => STATUS_COMPLETOS.includes(status)),
        faltando: apuracao.faltando,
        avisos: apuracao.avisos,
        outrasPenalidades: lei.outrasPenalidades,
    };
};
exports.calcularMultaEJuros = calcularMultaEJuros;

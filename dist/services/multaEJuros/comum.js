"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.unidadeFiscalNaData = exports.avisarProrrogacao = exports.avisarPossivelFeriado = exports.avisarLeiMaisBenefica = exports.avisarMudancaDeLei = exports.avisarRessalvas = exports.dependeDoObito = exports.periodoNaData = exports.periodosDoObito = exports.semRegra = exports.semDado = exports.componenteZerado = exports.componenteSemValor = exports.citar = exports.regraAplicada = exports.anotarFalta = exports.avisar = void 0;
const formatters_1 = require("../../utils/formatters");
const fiscalUnitsApi_1 = require("../fiscalUnitsApi");
const datas_1 = require("./datas");
const avisar = (apuracao, codigo, componente, mensagem) => {
    if (!apuracao.avisos.some(aviso => aviso.mensagem === mensagem))
        apuracao.avisos.push({ codigo, componente, mensagem });
};
exports.avisar = avisar;
const anotarFalta = (apuracao, falta) => {
    if (!apuracao.faltando.includes(falta))
        apuracao.faltando.push(falta);
};
exports.anotarFalta = anotarFalta;
const regraAplicada = ({ desde, norma, artigo, url, fonte }) => ({
    desde,
    norma,
    artigo,
    url,
    fonte,
});
exports.regraAplicada = regraAplicada;
const citar = ({ norma, artigo }) => `${norma}, ${artigo}`;
exports.citar = citar;
const componenteSemValor = (status, explicacao, complemento = {}) => ({
    status,
    valor: null,
    percentual: null,
    regras: [],
    controvertido: false,
    explicacao,
    ...complemento,
});
exports.componenteSemValor = componenteSemValor;
const componenteZerado = (status, explicacao, complemento = {}) => ({
    status,
    valor: 0,
    percentual: 0,
    regras: [],
    controvertido: false,
    explicacao,
    ...complemento,
});
exports.componenteZerado = componenteZerado;
/** Falta um dado do caso: registra o que falta e devolve o componente sem valor. */
const semDado = (apuracao, componente, falta, complemento = {}) => {
    (0, exports.anotarFalta)(apuracao, falta);
    (0, exports.avisar)(apuracao, 'DADO_AUSENTE', componente, `Não calculado: falta informar ${falta}.`);
    return (0, exports.componenteSemValor)('NAO_INFORMADO', `Falta informar ${falta}.`, complemento);
};
exports.semDado = semDado;
/** Falta a regra: registra o motivo e devolve o componente sem valor. */
const semRegra = (apuracao, componente, motivo, complemento = {}) => {
    (0, exports.anotarFalta)(apuracao, motivo);
    (0, exports.avisar)(apuracao, 'REGRA_NAO_VERIFICADA', componente, `Não calculado: ${motivo}.`);
    return (0, exports.componenteSemValor)('INDETERMINADO', `Não calculado: ${motivo}.`, complemento);
};
exports.semRegra = semRegra;
/** Períodos que alcançam o óbito, do mais antigo ao mais novo. */
const periodosDoObito = (periodos, obito) => periodos.filter(periodo => !periodo.soParaObitosDesdeEssaData || (obito !== undefined && obito >= periodo.desde));
exports.periodosDoObito = periodosDoObito;
const periodoNaData = (periodos, data, obito) => [...(0, exports.periodosDoObito)(periodos, obito)].reverse().find(periodo => periodo.desde <= data);
exports.periodoNaData = periodoNaData;
/** A regra da data depende de quando a pessoa morreu, e isso não foi informado? */
const dependeDoObito = (periodos, data, obito) => obito === undefined && periodos.some(periodo => periodo.soParaObitosDesdeEssaData && periodo.desde <= data);
exports.dependeDoObito = dependeDoObito;
const avisarRessalvas = (apuracao, componente, periodo, inicioDoAtraso) => {
    (periodo.ressalvas ?? [])
        .filter(({ desde, ate, via }) => (!desde || inicioDoAtraso >= desde) && (!ate || inicioDoAtraso <= ate) && (!via || via === apuracao.via))
        .forEach(({ texto }) => (0, exports.avisar)(apuracao, 'RESSALVA', componente, texto));
};
exports.avisarRessalvas = avisarRessalvas;
/** Diz que a lei mudou no meio do caminho e qual foi usada. */
const avisarMudancaDeLei = (apuracao, componente, periodos, usado, inicioDoAtraso) => {
    const inicio = apuracao.obito ?? inicioDoAtraso;
    const fim = apuracao.pagamento ?? inicioDoAtraso;
    const aplicaveis = (0, exports.periodosDoObito)(periodos, apuracao.obito);
    const mudancas = aplicaveis.filter(periodo => periodo.desde > inicio && periodo.desde <= fim);
    if (mudancas.length === 0)
        return;
    const datas = mudancas.map(periodo => (0, datas_1.dataPorExtenso)(periodo.desde)).join(' e ');
    (0, exports.avisar)(apuracao, 'MUDANCA_DE_LEI', componente, `A regra mudou entre o óbito e o pagamento (em ${datas}). Foi usada a que valia em ${(0, datas_1.dataPorExtenso)(inicioDoAtraso)}, ` +
        `primeiro dia do atraso: ${(0, exports.citar)(usado)}.`);
};
exports.avisarMudancaDeLei = avisarMudancaDeLei;
/** CTN, art. 106, II: a penalidade menor de lei posterior alcança o ato ainda não julgado em definitivo. */
const avisarLeiMaisBenefica = (apuracao, componente, atual, valorAplicado, valorPelaLeiAtual) => {
    if (valorPelaLeiAtual === null || valorPelaLeiAtual >= valorAplicado)
        return;
    (0, exports.avisar)(apuracao, 'LEI_MAIS_BENEFICA', componente, `Pela lei em vigor na data do pagamento (${(0, exports.citar)(atual)}), a multa seria de ${(0, formatters_1.formatCurrency)(valorPelaLeiAtual)}, e não de ` +
        `${(0, formatters_1.formatCurrency)(valorAplicado)}. A lei posterior mais branda pode ser aplicada a atos ainda não julgados em definitivo ` +
        '(CTN, art. 106, II); confirme com a Fazenda.');
};
exports.avisarLeiMaisBenefica = avisarLeiMaisBenefica;
/** O atraso de poucos dias pode não existir se o último dia do prazo foi feriado. */
const avisarPossivelFeriado = (apuracao, componente, prazoFinal, dataDoAto) => {
    const DIAS_DE_UM_FERIADO_PROLONGADO = 4;
    if ((0, datas_1.diasEntre)(prazoFinal, dataDoAto) > DIAS_DE_UM_FERIADO_PROLONGADO)
        return;
    (0, exports.avisar)(apuracao, 'POSSIVEL_FERIADO', componente, `O atraso é de poucos dias. Se ${(0, datas_1.dataPorExtenso)(prazoFinal)} foi feriado, o prazo terminou no dia útil seguinte (CTN, art. 210). ` +
        'O sistema só considera sábados e domingos.');
};
exports.avisarPossivelFeriado = avisarPossivelFeriado;
const avisarProrrogacao = (apuracao, componente, ultimoDia, prorrogado) => {
    if (ultimoDia === prorrogado)
        return;
    (0, exports.avisar)(apuracao, 'PRAZO_PRORROGADO', componente, `O prazo terminava em ${(0, datas_1.dataPorExtenso)(ultimoDia)}, fim de semana, e passou para ${(0, datas_1.dataPorExtenso)(prorrogado)} (CTN, art. 210).`);
};
exports.avisarProrrogacao = avisarProrrogacao;
const unidadeFiscalNaData = ({ uf, lei }, data) => {
    if (lei.unidadeFiscal) {
        const ponto = lei.unidadeFiscal.valores.find(({ vigenciaInicio, vigenciaFim }) => vigenciaInicio <= data && (!vigenciaFim || data <= vigenciaFim));
        return { nome: lei.unidadeFiscal.nome, valor: ponto?.value ?? null };
    }
    const unidade = fiscalUnitsApi_1.fiscalUnitsApi.getUnit(uf, data);
    return { nome: unidade?.name ?? 'unidade fiscal', valor: unidade && !unidade.outdated ? unidade.value : null };
};
exports.unidadeFiscalNaData = unidadeFiscalNaData;

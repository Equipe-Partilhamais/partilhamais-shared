"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mesPorExtenso = exports.dataPorExtenso = exports.mesesCompletosEntre = exports.ehUltimoDiaDoMes = exports.mesesEntre = exports.somarAoMes = exports.mesDaData = exports.proximoDiaUtil = exports.somarPrazo = exports.somarMeses = exports.diasEntre = exports.somarDias = exports.normalizarData = void 0;
// Datas como texto AAAA-MM-DD, calculadas em UTC: com o fuso local, o mesmo prazo daria um dia a
// mais ou a menos conforme o computador.
const MILISSEGUNDOS_POR_DIA = 86400000;
const SABADO = 6;
const DOMINGO = 0;
const paraUtc = (data) => {
    const [ano, mes, dia] = data.split('-').map(Number);
    return Date.UTC(ano, mes - 1, dia);
};
const paraTexto = (instante) => new Date(instante).toISOString().slice(0, 10);
/** A data normalizada, ou `null` se não existir no calendário (30 de fevereiro, texto livre). */
const normalizarData = (data) => {
    const texto = (data ?? '').slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(texto))
        return null;
    const instante = paraUtc(texto);
    return !Number.isNaN(instante) && paraTexto(instante) === texto ? texto : null;
};
exports.normalizarData = normalizarData;
const somarDias = (data, dias) => paraTexto(paraUtc(data) + dias * MILISSEGUNDOS_POR_DIA);
exports.somarDias = somarDias;
const diasEntre = (inicio, fim) => Math.round((paraUtc(fim) - paraUtc(inicio)) / MILISSEGUNDOS_POR_DIA);
exports.diasEntre = diasEntre;
/** Mesmo dia do mês de destino ou, se ele não existir, o último dia desse mês. */
const somarMeses = (data, meses) => {
    const [ano, mes, dia] = data.split('-').map(Number);
    const ultimoDiaDoDestino = new Date(Date.UTC(ano, mes + meses, 0)).getUTCDate();
    return paraTexto(Date.UTC(ano, mes - 1 + meses, Math.min(dia, ultimoDiaDoDestino)));
};
exports.somarMeses = somarMeses;
const somarPrazo = (data, prazo) => {
    const fim = (0, exports.somarDias)((0, exports.somarMeses)(data, prazo.meses ?? 0), prazo.dias ?? 0);
    return prazo.depois ? (0, exports.somarPrazo)(fim, prazo.depois) : fim;
};
exports.somarPrazo = somarPrazo;
/** Primeiro dia que não seja sábado nem domingo. Feriado não entra: varia por Estado e por ano. */
const proximoDiaUtil = (data) => {
    const diaDaSemana = new Date(paraUtc(data)).getUTCDay();
    if (diaDaSemana === SABADO)
        return (0, exports.somarDias)(data, 2);
    return diaDaSemana === DOMINGO ? (0, exports.somarDias)(data, 1) : data;
};
exports.proximoDiaUtil = proximoDiaUtil;
const mesDaData = (data) => data.slice(0, 7);
exports.mesDaData = mesDaData;
const somarAoMes = (mes, quantidade) => (0, exports.mesDaData)((0, exports.somarMeses)(`${mes}-01`, quantidade));
exports.somarAoMes = somarAoMes;
const mesesEntre = (mesInicial, mesFinal) => {
    const [anoInicial, numeroInicial] = mesInicial.split('-').map(Number);
    const [anoFinal, numeroFinal] = mesFinal.split('-').map(Number);
    return (anoFinal - anoInicial) * 12 + numeroFinal - numeroInicial;
};
exports.mesesEntre = mesesEntre;
const ehUltimoDiaDoMes = (data) => (0, exports.mesDaData)((0, exports.somarDias)(data, 1)) !== (0, exports.mesDaData)(data);
exports.ehUltimoDiaDoMes = ehUltimoDiaDoMes;
/** Meses completos, de data a data, entre o início e o fim. */
const mesesCompletosEntre = (inicio, fim) => {
    const mesesDoCalendario = (0, exports.mesesEntre)((0, exports.mesDaData)(inicio), (0, exports.mesDaData)(fim));
    return (0, exports.somarMeses)(inicio, mesesDoCalendario) <= fim ? mesesDoCalendario : mesesDoCalendario - 1;
};
exports.mesesCompletosEntre = mesesCompletosEntre;
const dataPorExtenso = (data) => data.split('-').reverse().join('/');
exports.dataPorExtenso = dataPorExtenso;
const mesPorExtenso = (mes) => mes.split('-').reverse().join('/');
exports.mesPorExtenso = mesPorExtenso;

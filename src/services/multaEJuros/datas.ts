import type { PrazoLegal } from './tipos';

// Datas como texto AAAA-MM-DD, calculadas em UTC: com o fuso local, o mesmo prazo daria um dia a
// mais ou a menos conforme o computador.

const MILISSEGUNDOS_POR_DIA = 86_400_000;
const SABADO = 6;
const DOMINGO = 0;

const paraUtc = (data: string): number => {
    const [ano, mes, dia] = data.split('-').map(Number);
    return Date.UTC(ano, mes - 1, dia);
};

const paraTexto = (instante: number): string => new Date(instante).toISOString().slice(0, 10);

/** A data normalizada, ou `null` se não existir no calendário (30 de fevereiro, texto livre). */
export const normalizarData = (data?: string | null): string | null => {
    const texto = (data ?? '').slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(texto)) return null;
    const instante = paraUtc(texto);
    return !Number.isNaN(instante) && paraTexto(instante) === texto ? texto : null;
};

export const somarDias = (data: string, dias: number): string => paraTexto(paraUtc(data) + dias * MILISSEGUNDOS_POR_DIA);

export const diasEntre = (inicio: string, fim: string): number =>
    Math.round((paraUtc(fim) - paraUtc(inicio)) / MILISSEGUNDOS_POR_DIA);

/** Mesmo dia do mês de destino ou, se ele não existir, o último dia desse mês. */
export const somarMeses = (data: string, meses: number): string => {
    const [ano, mes, dia] = data.split('-').map(Number);
    const ultimoDiaDoDestino = new Date(Date.UTC(ano, mes + meses, 0)).getUTCDate();
    return paraTexto(Date.UTC(ano, mes - 1 + meses, Math.min(dia, ultimoDiaDoDestino)));
};

export const somarPrazo = (data: string, prazo: PrazoLegal): string => {
    const fim = somarDias(somarMeses(data, prazo.meses ?? 0), prazo.dias ?? 0);
    return prazo.depois ? somarPrazo(fim, prazo.depois) : fim;
};

/** Primeiro dia que não seja sábado nem domingo. Feriado não entra: varia por Estado e por ano. */
export const proximoDiaUtil = (data: string): string => {
    const diaDaSemana = new Date(paraUtc(data)).getUTCDay();
    if (diaDaSemana === SABADO) return somarDias(data, 2);
    return diaDaSemana === DOMINGO ? somarDias(data, 1) : data;
};

export const mesDaData = (data: string): string => data.slice(0, 7);

export const somarAoMes = (mes: string, quantidade: number): string => mesDaData(somarMeses(`${mes}-01`, quantidade));

export const mesesEntre = (mesInicial: string, mesFinal: string): number => {
    const [anoInicial, numeroInicial] = mesInicial.split('-').map(Number);
    const [anoFinal, numeroFinal] = mesFinal.split('-').map(Number);
    return (anoFinal - anoInicial) * 12 + numeroFinal - numeroInicial;
};

export const ehUltimoDiaDoMes = (data: string): boolean => mesDaData(somarDias(data, 1)) !== mesDaData(data);

/** Meses completos, de data a data, entre o início e o fim. */
export const mesesCompletosEntre = (inicio: string, fim: string): number => {
    const mesesDoCalendario = mesesEntre(mesDaData(inicio), mesDaData(fim));
    return somarMeses(inicio, mesesDoCalendario) <= fim ? mesesDoCalendario : mesesDoCalendario - 1;
};

export const dataPorExtenso = (data: string): string => data.split('-').reverse().join('/');

export const mesPorExtenso = (mes: string): string => mes.split('-').reverse().join('/');

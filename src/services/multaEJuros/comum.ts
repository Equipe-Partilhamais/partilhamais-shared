import type { UF } from '../../types';
import { formatCurrency } from '../../utils/formatters';
import { fiscalUnitsApi } from '../fiscalUnitsApi';
import { dataPorExtenso, diasEntre } from './datas';
import type {
    AvisoMultaEJuros,
    ComponenteMultaEJuros,
    LeiDeMultaEJuros,
    NomeDoComponente,
    PeriodoLegal,
    RegraAplicada,
    StatusDoComponente,
    ViaDoInventario,
} from './tipos';

/** Os dados do caso já validados, e o que o cálculo vai anotando pelo caminho. */
export interface Apuracao {
    uf: UF;
    lei: LeiDeMultaEJuros;
    imposto: number;
    obito?: string;
    pagamento?: string;
    via?: ViaDoInventario;
    avisos: AvisoMultaEJuros[];
    faltando: string[];
}

export const avisar = (
    apuracao: Apuracao,
    codigo: AvisoMultaEJuros['codigo'],
    componente: NomeDoComponente,
    mensagem: string
): void => {
    if (!apuracao.avisos.some(aviso => aviso.mensagem === mensagem)) apuracao.avisos.push({ codigo, componente, mensagem });
};

export const anotarFalta = (apuracao: Apuracao, falta: string): void => {
    if (!apuracao.faltando.includes(falta)) apuracao.faltando.push(falta);
};

export const regraAplicada = ({ desde, norma, artigo, url, fonte }: PeriodoLegal<unknown>): RegraAplicada => ({
    desde,
    norma,
    artigo,
    url,
    fonte,
});

export const citar = ({ norma, artigo }: PeriodoLegal<unknown>): string => `${norma}, ${artigo}`;

export const componenteSemValor = (
    status: Extract<StatusDoComponente, 'NAO_INFORMADO' | 'INDETERMINADO'>,
    explicacao: string,
    complemento: Partial<ComponenteMultaEJuros> = {}
): ComponenteMultaEJuros => ({
    status,
    valor: null,
    percentual: null,
    regras: [],
    controvertido: false,
    explicacao,
    ...complemento,
});

export const componenteZerado = (
    status: Extract<StatusDoComponente, 'EM_DIA' | 'NAO_PREVISTO'>,
    explicacao: string,
    complemento: Partial<ComponenteMultaEJuros> = {}
): ComponenteMultaEJuros => ({
    status,
    valor: 0,
    percentual: 0,
    regras: [],
    controvertido: false,
    explicacao,
    ...complemento,
});

/** Falta um dado do caso: registra o que falta e devolve o componente sem valor. */
export const semDado = (
    apuracao: Apuracao,
    componente: NomeDoComponente,
    falta: string,
    complemento: Partial<ComponenteMultaEJuros> = {}
): ComponenteMultaEJuros => {
    anotarFalta(apuracao, falta);
    avisar(apuracao, 'DADO_AUSENTE', componente, `Não calculado: falta informar ${falta}.`);
    return componenteSemValor('NAO_INFORMADO', `Falta informar ${falta}.`, complemento);
};

/** Falta a regra: registra o motivo e devolve o componente sem valor. */
export const semRegra = (
    apuracao: Apuracao,
    componente: NomeDoComponente,
    motivo: string,
    complemento: Partial<ComponenteMultaEJuros> = {}
): ComponenteMultaEJuros => {
    anotarFalta(apuracao, motivo);
    avisar(apuracao, 'REGRA_NAO_VERIFICADA', componente, `Não calculado: ${motivo}.`);
    return componenteSemValor('INDETERMINADO', `Não calculado: ${motivo}.`, complemento);
};

/** Períodos que alcançam o óbito, do mais antigo ao mais novo. */
export const periodosDoObito = <Regra>(
    periodos: readonly PeriodoLegal<Regra>[],
    obito?: string
): readonly PeriodoLegal<Regra>[] =>
    periodos.filter(periodo => !periodo.soParaObitosDesdeEssaData || (obito !== undefined && obito >= periodo.desde));

export const periodoNaData = <Regra>(
    periodos: readonly PeriodoLegal<Regra>[],
    data: string,
    obito?: string
): PeriodoLegal<Regra> | undefined =>
    [...periodosDoObito(periodos, obito)].reverse().find(periodo => periodo.desde <= data);

/** A regra da data depende de quando a pessoa morreu, e isso não foi informado? */
export const dependeDoObito = (periodos: readonly PeriodoLegal<unknown>[], data: string, obito?: string): boolean =>
    obito === undefined && periodos.some(periodo => periodo.soParaObitosDesdeEssaData && periodo.desde <= data);

export const avisarRessalvas = (
    apuracao: Apuracao,
    componente: NomeDoComponente,
    periodo: PeriodoLegal<unknown>,
    inicioDoAtraso: string
): void => {
    (periodo.ressalvas ?? [])
        .filter(({ desde, ate, via }) =>
            (!desde || inicioDoAtraso >= desde) && (!ate || inicioDoAtraso <= ate) && (!via || via === apuracao.via))
        .forEach(({ texto }) => avisar(apuracao, 'RESSALVA', componente, texto));
};

/** Diz que a lei mudou no meio do caminho e qual foi usada. */
export const avisarMudancaDeLei = <Regra>(
    apuracao: Apuracao,
    componente: NomeDoComponente,
    periodos: readonly PeriodoLegal<Regra>[],
    usado: PeriodoLegal<Regra>,
    inicioDoAtraso: string
): void => {
    const inicio = apuracao.obito ?? inicioDoAtraso;
    const fim = apuracao.pagamento ?? inicioDoAtraso;
    const aplicaveis = periodosDoObito(periodos, apuracao.obito);
    const mudancas = aplicaveis.filter(periodo => periodo.desde > inicio && periodo.desde <= fim);
    if (mudancas.length === 0) return;
    const datas = mudancas.map(periodo => dataPorExtenso(periodo.desde)).join(' e ');
    avisar(
        apuracao,
        'MUDANCA_DE_LEI',
        componente,
        `A regra mudou entre o óbito e o pagamento (em ${datas}). Foi usada a que valia em ${dataPorExtenso(inicioDoAtraso)}, ` +
            `primeiro dia do atraso: ${citar(usado)}.`
    );
};

/** CTN, art. 106, II: a penalidade menor de lei posterior alcança o ato ainda não julgado em definitivo. */
export const avisarLeiMaisBenefica = (
    apuracao: Apuracao,
    componente: NomeDoComponente,
    atual: PeriodoLegal<unknown>,
    valorAplicado: number,
    valorPelaLeiAtual: number | null
): void => {
    if (valorPelaLeiAtual === null || valorPelaLeiAtual >= valorAplicado) return;
    avisar(
        apuracao,
        'LEI_MAIS_BENEFICA',
        componente,
        `Pela lei em vigor na data do pagamento (${citar(atual)}), a multa seria de ${formatCurrency(valorPelaLeiAtual)}, e não de ` +
            `${formatCurrency(valorAplicado)}. A lei posterior mais branda pode ser aplicada a atos ainda não julgados em definitivo ` +
            '(CTN, art. 106, II); confirme com a Fazenda.'
    );
};

/** O atraso de poucos dias pode não existir se o último dia do prazo foi feriado. */
export const avisarPossivelFeriado = (
    apuracao: Apuracao,
    componente: NomeDoComponente,
    prazoFinal: string,
    dataDoAto: string
): void => {
    const DIAS_DE_UM_FERIADO_PROLONGADO = 4;
    if (diasEntre(prazoFinal, dataDoAto) > DIAS_DE_UM_FERIADO_PROLONGADO) return;
    avisar(
        apuracao,
        'POSSIVEL_FERIADO',
        componente,
        `O atraso é de poucos dias. Se ${dataPorExtenso(prazoFinal)} foi feriado, o prazo terminou no dia útil seguinte (CTN, art. 210). ` +
            'O sistema só considera sábados e domingos.'
    );
};

export const avisarProrrogacao = (
    apuracao: Apuracao,
    componente: NomeDoComponente,
    ultimoDia: string,
    prorrogado: string
): void => {
    if (ultimoDia === prorrogado) return;
    avisar(
        apuracao,
        'PRAZO_PRORROGADO',
        componente,
        `O prazo terminava em ${dataPorExtenso(ultimoDia)}, fim de semana, e passou para ${dataPorExtenso(prorrogado)} (CTN, art. 210).`
    );
};

export interface UnidadeFiscalNaData {
    nome: string;
    /** `null`: a série não cobre a data. */
    valor: number | null;
}

export const unidadeFiscalNaData = ({ uf, lei }: Apuracao, data: string): UnidadeFiscalNaData => {
    if (lei.unidadeFiscal) {
        const ponto = lei.unidadeFiscal.valores.find(
            ({ vigenciaInicio, vigenciaFim }) => vigenciaInicio <= data && (!vigenciaFim || data <= vigenciaFim)
        );
        return { nome: lei.unidadeFiscal.nome, valor: ponto?.value ?? null };
    }
    const unidade = fiscalUnitsApi.getUnit(uf, data);
    return { nome: unidade?.name ?? 'unidade fiscal', valor: unidade && !unidade.outdated ? unidade.value : null };
};

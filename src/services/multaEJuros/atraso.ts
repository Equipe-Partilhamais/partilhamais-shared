import { formatCurrency } from '../../utils/formatters';
import { roundMoney } from '../../utils/money';
import {
    anotarFalta,
    Apuracao,
    avisar,
    avisarLeiMaisBenefica,
    avisarMudancaDeLei,
    avisarPossivelFeriado,
    avisarProrrogacao,
    avisarRessalvas,
    citar,
    componenteSemValor,
    componenteZerado,
    periodoNaData,
    periodosDoObito,
    regraAplicada,
    semDado,
    semRegra,
    unidadeFiscalNaData,
} from './comum';
import { dataPorExtenso, diasEntre, mesesCompletosEntre, proximoDiaUtil, somarDias, somarMeses, somarPrazo } from './datas';
import { aplicarPercentual, limparPercentual, percentualPorExtenso } from './percentual';
import type { ComponenteMultaEJuros, MultaPorAtraso, NomeDoComponente, PeriodoLegal, RegraDeAtraso } from './tipos';

export interface AtoComPrazo {
    componente: Extract<NomeDoComponente, 'ABERTURA_DO_INVENTARIO' | 'DECLARACAO'>;
    /** Como o dado é pedido ao usuário ("a data de abertura do inventário"). */
    nomeDoDado: string;
    data?: string;
    /** Último dia informado pelo usuário, quando o prazo não conta do óbito. */
    prazoInformado?: string;
}

interface Prazo {
    ultimoDia: string;
    prorrogado: string;
}

/** Resultado de uma regra para uma data, antes de virar componente. */
interface MultaApurada {
    valor: number | null;
    percentual: number | null;
    teto?: number;
    detalhe: string;
    /** O que impediu o cálculo. */
    falta?: string;
}

const SEM_MULTA: MultaApurada = { valor: 0, percentual: 0, detalhe: '' };

const VIAS = { JUDICIAL: 'judicial', EXTRAJUDICIAL: 'por escritura' } as const;

const prazoDaRegra = (regra: MultaPorAtraso, apuracao: Apuracao, ato: AtoComPrazo): Prazo | null => {
    const contaDoProcesso = apuracao.via !== undefined && regra.prazoContadoDoProcesso?.includes(apuracao.via);
    const ultimoDia = contaDoProcesso ? ato.prazoInformado : somarPrazo(apuracao.obito!, regra.prazo);
    return ultimoDia ? { ultimoDia, prorrogado: proximoDiaUtil(ultimoDia) } : null;
};

const percentualDaPenalidade = (
    { penalidade }: MultaPorAtraso,
    obito: string,
    prazo: Prazo,
    dataDoAto: string
): { percentual: number; teto: number } | null => {
    switch (penalidade.forma) {
        case 'PERCENTUAL': {
            const alcancados = penalidade.degraus.filter(({ quando }) =>
                !quando || dataDoAto > somarPrazo(quando.contadoDe === 'OBITO' ? obito : prazo.ultimoDia, quando.passarDe));
            return {
                percentual: Math.max(0, ...alcancados.map(degrau => degrau.percentual)),
                teto: Math.max(...penalidade.degraus.map(degrau => degrau.percentual)),
            };
        }
        case 'POR_DIA':
            return {
                percentual: limparPercentual(Math.min(penalidade.teto, diasEntre(prazo.prorrogado, dataDoAto) * penalidade.percentual)),
                teto: penalidade.teto,
            };
        case 'POR_MES_OU_FRACAO': {
            const completos = mesesCompletosEntre(prazo.prorrogado, dataDoAto);
            const fracao = somarMeses(prazo.prorrogado, completos) < dataDoAto ? 1 : 0;
            return {
                percentual: limparPercentual(Math.min(penalidade.teto, (completos + fracao) * penalidade.percentual)),
                teto: penalidade.teto,
            };
        }
        case 'VALOR_FIXO':
            return null;
    }
};

/** As unidades fiscais têm até quatro casas, que o formato de moeda esconderia. */
const formatarUnidadeFiscal = (valor: number): string =>
    `R$ ${valor.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 4 })}`;

const multaEmUnidadesFiscais = (apuracao: Apuracao, quantidade: number): MultaApurada => {
    const { pagamento } = apuracao;
    if (!pagamento) return { valor: null, percentual: null, detalhe: '', falta: 'a data do pagamento' };
    const unidade = unidadeFiscalNaData(apuracao, pagamento);
    if (unidade.valor === null) {
        return { valor: null, percentual: null, detalhe: '', falta: `o valor da ${unidade.nome} em ${dataPorExtenso(pagamento)}` };
    }
    return {
        valor: roundMoney(quantidade * unidade.valor),
        percentual: null,
        detalhe: `${quantidade} ${unidade.nome}, a ${formatarUnidadeFiscal(unidade.valor)} em ${dataPorExtenso(pagamento)}`,
    };
};

/** Multa da regra para quem praticou o ato na data, já sabendo que o prazo existe. */
const multaDaRegra = (regra: RegraDeAtraso, apuracao: Apuracao, ato: AtoComPrazo): MultaApurada => {
    if (regra.tipo === 'SEM_PREVISAO') return SEM_MULTA;
    if (regra.tipo === 'NAO_CALCULADA') return { valor: null, percentual: null, detalhe: '', falta: regra.motivo };
    if (regra.vias && apuracao.via && !regra.vias.includes(apuracao.via)) return SEM_MULTA;
    const prazo = prazoDaRegra(regra, apuracao, ato);
    if (!prazo) return { valor: null, percentual: null, detalhe: '', falta: 'o último dia do prazo da declaração' };
    if (ato.data! <= prazo.prorrogado) return SEM_MULTA;

    const { penalidade } = regra;
    if (penalidade.forma === 'VALOR_FIXO') return multaEmUnidadesFiscais(apuracao, penalidade.unidadesFiscais);

    const { percentual, teto } = percentualDaPenalidade(regra, apuracao.obito!, prazo, ato.data!)!;
    const valor = aplicarPercentual(apuracao.imposto, percentual);
    const detalhe = `${percentualPorExtenso(percentual)} de ${formatCurrency(apuracao.imposto)}`;

    if (regra.minimoEmUnidadesFiscais && percentual > 0) {
        const minimo = multaEmUnidadesFiscais(apuracao, regra.minimoEmUnidadesFiscais);
        if (minimo.valor === null || minimo.valor > valor) {
            return { ...minimo, detalhe: minimo.valor === null ? '' : `mínimo da lei, de ${minimo.detalhe}` };
        }
    }
    if (penalidade.forma === 'POR_MES_OU_FRACAO' && valor < penalidade.minimo.valor) {
        const { valor: minimo, validoAte } = penalidade.minimo;
        if ((apuracao.pagamento ?? ato.data!) > validoAte) {
            return { valor: null, percentual: null, detalhe: '', falta: `o valor mínimo da multa depois de ${dataPorExtenso(validoAte)}` };
        }
        return { valor: minimo, percentual: null, teto, detalhe: `mínimo da lei, de ${formatCurrency(minimo)}` };
    }
    return { valor, percentual, teto, detalhe };
};

const conferirOutraLeitura = (
    apuracao: Apuracao,
    ato: AtoComPrazo,
    periodo: PeriodoLegal<RegraDeAtraso>,
    componente: ComponenteMultaEJuros
): ComponenteMultaEJuros => {
    const { controversia } = periodo;
    if (!controversia || componente.valor === null) return componente;
    const outra = controversia.outraRegra ? multaDaRegra(controversia.outraRegra, apuracao, ato) : null;
    const mudaOCaso = outra ? outra.valor !== componente.valor : componente.valor !== 0;
    if (!mudaOCaso) return componente;
    const valores = outra
        ? ` Neste caso: ${formatCurrency(componente.valor)} pela leitura aplicada e ` +
          `${outra.valor === null ? 'valor não calculado' : formatCurrency(outra.valor)} pela outra.`
        : '';
    avisar(apuracao, 'REGRA_CONTROVERTIDA', ato.componente, `${controversia.texto}${valores}`);
    return {
        ...componente,
        controvertido: true,
        ...(outra && outra.valor !== null ? { valorPelaOutraLeitura: outra.valor } : {}),
    };
};

const multar = (
    apuracao: Apuracao,
    ato: AtoComPrazo,
    periodos: readonly PeriodoLegal<RegraDeAtraso>[],
    periodo: PeriodoLegal<RegraDeAtraso>,
    regra: MultaPorAtraso,
    prazo: Prazo
): ComponenteMultaEJuros => {
    const inicioDoAtraso = somarDias(prazo.prorrogado, 1);
    const multa = multaDaRegra(regra, apuracao, ato);
    const contexto = {
        prazoFinal: prazo.prorrogado,
        diasDeAtraso: diasEntre(prazo.prorrogado, ato.data!),
        regras: [regraAplicada(periodo)],
    };
    avisarPossivelFeriado(apuracao, ato.componente, prazo.prorrogado, ato.data!);
    avisarMudancaDeLei(apuracao, ato.componente, periodos, periodo, inicioDoAtraso);
    avisarRessalvas(apuracao, ato.componente, periodo, inicioDoAtraso);

    if (multa.valor === null) {
        anotarFalta(apuracao, multa.falta!);
        avisar(apuracao, 'INDICE_FISCAL', ato.componente, `Há multa por atraso, mas falta ${multa.falta} para calcular o valor.`);
        return conferirOutraLeitura(apuracao, ato, periodo, componenteSemValor('INDETERMINADO', `Há atraso, mas falta ${multa.falta}.`, contexto));
    }
    if (regra.penalidade.forma === 'VALOR_FIXO') {
        avisar(
            apuracao,
            'INDICE_FISCAL',
            ato.componente,
            `A multa é fixa (${multa.detalhe}), e não um percentual do imposto: vale para o inventário inteiro. A conversão usa a data do ` +
                'pagamento; a lei não diz de que dia é o valor da unidade.'
        );
    }

    const atual = apuracao.pagamento && periodoNaData(periodos, apuracao.pagamento, apuracao.obito);
    if (atual && atual !== periodo) {
        avisarLeiMaisBenefica(apuracao, ato.componente, atual, multa.valor, multaDaRegra(atual.regra, apuracao, ato).valor);
    }
    return conferirOutraLeitura(apuracao, ato, periodo, {
        status: 'CALCULADO',
        valor: multa.valor,
        percentual: multa.percentual,
        ...(multa.teto === undefined ? {} : { teto: multa.teto }),
        ...contexto,
        controvertido: false,
        explicacao: multa.valor === 0
            ? `Fora do prazo, que terminou em ${dataPorExtenso(prazo.prorrogado)}, mas antes do primeiro degrau da multa.`
            : `O prazo terminou em ${dataPorExtenso(prazo.prorrogado)}. Multa: ${multa.detalhe}.`,
    });
};

/**
 * Multa por abrir o inventário, ou entregar a declaração, fora do prazo.
 *
 * Vale a lei do primeiro dia de atraso. Por isso os períodos são percorridos na ordem do tempo: se a
 * lei mudou antes de o prazo terminar, é o prazo da lei nova que conta.
 */
export const apurarAtraso = (
    apuracao: Apuracao,
    ato: AtoComPrazo,
    periodos: readonly PeriodoLegal<RegraDeAtraso>[]
): ComponenteMultaEJuros => {
    const { obito, via } = apuracao;
    if (!obito) return semDado(apuracao, ato.componente, 'a data do óbito');

    const aplicaveis = periodosDoObito(periodos, obito);
    if (aplicaveis.length === 0 || obito < aplicaveis[0].desde) {
        const inicio = aplicaveis[0] ? ` anterior a ${dataPorExtenso(aplicaveis[0].desde)}` : '';
        return semRegra(apuracao, ato.componente, `a regra do óbito${inicio} não está registrada no PartilhaMais`);
    }

    for (let indice = 0; indice < aplicaveis.length; indice++) {
        const periodo = aplicaveis[indice];
        const fim = aplicaveis[indice + 1]?.desde;
        if (fim && fim <= obito) continue;
        const { regra } = periodo;
        const regras = [regraAplicada(periodo)];

        if (regra.tipo === 'NAO_CALCULADA') return semRegra(apuracao, ato.componente, regra.motivo, { regras });

        if (regra.tipo === 'SEM_PREVISAO') {
            if (fim && (!ato.data || ato.data >= fim)) continue;
            const semMulta = componenteZerado('NAO_PREVISTO', regra.motivo, { regras });
            return ato.data ? conferirOutraLeitura(apuracao, ato, periodo, semMulta) : semMulta;
        }

        const precisaDaVia = regra.prazoContadoDoProcesso && !via;
        if (precisaDaVia) return semDado(apuracao, ato.componente, 'se o inventário é judicial ou por escritura', { regras });
        const foraDaVia = via && regra.vias && !regra.vias.includes(via);
        if (foraDaVia) {
            return componenteZerado('NAO_PREVISTO', `A multa não alcança o inventário ${VIAS[via]} (${citar(periodo)}).`, { regras });
        }
        const prazo = prazoDaRegra(regra, apuracao, ato);
        if (!prazo) return semDado(apuracao, ato.componente, 'o último dia do prazo da declaração, contado do processo judicial', { regras });

        const primeiroDiaDeAtraso = somarDias(prazo.prorrogado, 1);
        const anterior = aplicaveis[indice - 1];
        if (primeiroDiaDeAtraso < periodo.desde && anterior?.regra.tipo === 'SEM_PREVISAO') {
            return componenteZerado('NAO_PREVISTO', `O prazo venceu antes de a multa existir. ${anterior.regra.motivo}`, {
                regras: [regraAplicada(anterior)],
            });
        }
        const mudouAntesDoAtraso = fim !== undefined && primeiroDiaDeAtraso >= fim;
        if (!ato.data) {
            if (mudouAntesDoAtraso) continue;
            return semDado(apuracao, ato.componente, ato.nomeDoDado, { prazoFinal: prazo.prorrogado, regras });
        }
        if (ato.data <= prazo.prorrogado) {
            if (ato.data > prazo.ultimoDia) avisarProrrogacao(apuracao, ato.componente, prazo.ultimoDia, prazo.prorrogado);
            return conferirOutraLeitura(
                apuracao,
                ato,
                periodo,
                componenteZerado('EM_DIA', `Dentro do prazo, que terminou em ${dataPorExtenso(prazo.prorrogado)}.`, {
                    prazoFinal: prazo.prorrogado,
                    regras,
                })
            );
        }
        if (mudouAntesDoAtraso) continue;
        if (regra.vias && !via) return semDado(apuracao, ato.componente, 'se o inventário é judicial ou por escritura', { regras });
        avisarProrrogacao(apuracao, ato.componente, prazo.ultimoDia, prazo.prorrogado);
        return multar(apuracao, ato, periodos, periodo, regra, prazo);
    }
    return semRegra(apuracao, ato.componente, 'nenhuma regra registrada se aplica às datas do caso');
};

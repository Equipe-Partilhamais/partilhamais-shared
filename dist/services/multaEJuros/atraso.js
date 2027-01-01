"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.apurarAtraso = void 0;
const formatters_1 = require("../../utils/formatters");
const money_1 = require("../../utils/money");
const comum_1 = require("./comum");
const datas_1 = require("./datas");
const percentual_1 = require("./percentual");
const SEM_MULTA = { valor: 0, percentual: 0, detalhe: '' };
const VIAS = { JUDICIAL: 'judicial', EXTRAJUDICIAL: 'por escritura' };
const prazoDaRegra = (regra, apuracao, ato) => {
    const contaDoProcesso = apuracao.via !== undefined && regra.prazoContadoDoProcesso?.includes(apuracao.via);
    const ultimoDia = contaDoProcesso ? ato.prazoInformado : (0, datas_1.somarPrazo)(apuracao.obito, regra.prazo);
    return ultimoDia ? { ultimoDia, prorrogado: (0, datas_1.proximoDiaUtil)(ultimoDia) } : null;
};
const percentualDaPenalidade = ({ penalidade }, obito, prazo, dataDoAto) => {
    switch (penalidade.forma) {
        case 'PERCENTUAL': {
            const alcancados = penalidade.degraus.filter(({ quando }) => !quando || dataDoAto > (0, datas_1.somarPrazo)(quando.contadoDe === 'OBITO' ? obito : prazo.ultimoDia, quando.passarDe));
            return {
                percentual: Math.max(0, ...alcancados.map(degrau => degrau.percentual)),
                teto: Math.max(...penalidade.degraus.map(degrau => degrau.percentual)),
            };
        }
        case 'POR_DIA':
            return {
                percentual: (0, percentual_1.limparPercentual)(Math.min(penalidade.teto, (0, datas_1.diasEntre)(prazo.prorrogado, dataDoAto) * penalidade.percentual)),
                teto: penalidade.teto,
            };
        case 'POR_MES_OU_FRACAO': {
            const completos = (0, datas_1.mesesCompletosEntre)(prazo.prorrogado, dataDoAto);
            const fracao = (0, datas_1.somarMeses)(prazo.prorrogado, completos) < dataDoAto ? 1 : 0;
            return {
                percentual: (0, percentual_1.limparPercentual)(Math.min(penalidade.teto, (completos + fracao) * penalidade.percentual)),
                teto: penalidade.teto,
            };
        }
        case 'VALOR_FIXO':
            return null;
    }
};
/** As unidades fiscais têm até quatro casas, que o formato de moeda esconderia. */
const formatarUnidadeFiscal = (valor) => `R$ ${valor.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 4 })}`;
const multaEmUnidadesFiscais = (apuracao, quantidade) => {
    const { pagamento } = apuracao;
    if (!pagamento)
        return { valor: null, percentual: null, detalhe: '', falta: 'a data do pagamento' };
    const unidade = (0, comum_1.unidadeFiscalNaData)(apuracao, pagamento);
    if (unidade.valor === null) {
        return { valor: null, percentual: null, detalhe: '', falta: `o valor da ${unidade.nome} em ${(0, datas_1.dataPorExtenso)(pagamento)}` };
    }
    return {
        valor: (0, money_1.roundMoney)(quantidade * unidade.valor),
        percentual: null,
        detalhe: `${quantidade} ${unidade.nome}, a ${formatarUnidadeFiscal(unidade.valor)} em ${(0, datas_1.dataPorExtenso)(pagamento)}`,
    };
};
/** Multa da regra para quem praticou o ato na data, já sabendo que o prazo existe. */
const multaDaRegra = (regra, apuracao, ato) => {
    if (regra.tipo === 'SEM_PREVISAO')
        return SEM_MULTA;
    if (regra.tipo === 'NAO_CALCULADA')
        return { valor: null, percentual: null, detalhe: '', falta: regra.motivo };
    if (regra.vias && apuracao.via && !regra.vias.includes(apuracao.via))
        return SEM_MULTA;
    const prazo = prazoDaRegra(regra, apuracao, ato);
    if (!prazo)
        return { valor: null, percentual: null, detalhe: '', falta: 'o último dia do prazo da declaração' };
    if (ato.data <= prazo.prorrogado)
        return SEM_MULTA;
    const { penalidade } = regra;
    if (penalidade.forma === 'VALOR_FIXO')
        return multaEmUnidadesFiscais(apuracao, penalidade.unidadesFiscais);
    const { percentual, teto } = percentualDaPenalidade(regra, apuracao.obito, prazo, ato.data);
    const valor = (0, percentual_1.aplicarPercentual)(apuracao.imposto, percentual);
    const detalhe = `${(0, percentual_1.percentualPorExtenso)(percentual)} de ${(0, formatters_1.formatCurrency)(apuracao.imposto)}`;
    if (regra.minimoEmUnidadesFiscais && percentual > 0) {
        const minimo = multaEmUnidadesFiscais(apuracao, regra.minimoEmUnidadesFiscais);
        if (minimo.valor === null || minimo.valor > valor) {
            return { ...minimo, detalhe: minimo.valor === null ? '' : `mínimo da lei, de ${minimo.detalhe}` };
        }
    }
    if (penalidade.forma === 'POR_MES_OU_FRACAO' && valor < penalidade.minimo.valor) {
        const { valor: minimo, validoAte } = penalidade.minimo;
        if ((apuracao.pagamento ?? ato.data) > validoAte) {
            return { valor: null, percentual: null, detalhe: '', falta: `o valor mínimo da multa depois de ${(0, datas_1.dataPorExtenso)(validoAte)}` };
        }
        return { valor: minimo, percentual: null, teto, detalhe: `mínimo da lei, de ${(0, formatters_1.formatCurrency)(minimo)}` };
    }
    return { valor, percentual, teto, detalhe };
};
const conferirOutraLeitura = (apuracao, ato, periodo, componente) => {
    const { controversia } = periodo;
    if (!controversia || componente.valor === null)
        return componente;
    const outra = controversia.outraRegra ? multaDaRegra(controversia.outraRegra, apuracao, ato) : null;
    const mudaOCaso = outra ? outra.valor !== componente.valor : componente.valor !== 0;
    if (!mudaOCaso)
        return componente;
    const valores = outra
        ? ` Neste caso: ${(0, formatters_1.formatCurrency)(componente.valor)} pela leitura aplicada e ` +
            `${outra.valor === null ? 'valor não calculado' : (0, formatters_1.formatCurrency)(outra.valor)} pela outra.`
        : '';
    (0, comum_1.avisar)(apuracao, 'REGRA_CONTROVERTIDA', ato.componente, `${controversia.texto}${valores}`);
    return {
        ...componente,
        controvertido: true,
        ...(outra && outra.valor !== null ? { valorPelaOutraLeitura: outra.valor } : {}),
    };
};
const multar = (apuracao, ato, periodos, periodo, regra, prazo) => {
    const inicioDoAtraso = (0, datas_1.somarDias)(prazo.prorrogado, 1);
    const multa = multaDaRegra(regra, apuracao, ato);
    const contexto = {
        prazoFinal: prazo.prorrogado,
        diasDeAtraso: (0, datas_1.diasEntre)(prazo.prorrogado, ato.data),
        regras: [(0, comum_1.regraAplicada)(periodo)],
    };
    (0, comum_1.avisarPossivelFeriado)(apuracao, ato.componente, prazo.prorrogado, ato.data);
    (0, comum_1.avisarMudancaDeLei)(apuracao, ato.componente, periodos, periodo, inicioDoAtraso);
    (0, comum_1.avisarRessalvas)(apuracao, ato.componente, periodo, inicioDoAtraso);
    if (multa.valor === null) {
        (0, comum_1.anotarFalta)(apuracao, multa.falta);
        (0, comum_1.avisar)(apuracao, 'INDICE_FISCAL', ato.componente, `Há multa por atraso, mas falta ${multa.falta} para calcular o valor.`);
        return conferirOutraLeitura(apuracao, ato, periodo, (0, comum_1.componenteSemValor)('INDETERMINADO', `Há atraso, mas falta ${multa.falta}.`, contexto));
    }
    if (regra.penalidade.forma === 'VALOR_FIXO') {
        (0, comum_1.avisar)(apuracao, 'INDICE_FISCAL', ato.componente, `A multa é fixa (${multa.detalhe}), e não um percentual do imposto: vale para o inventário inteiro. A conversão usa a data do ` +
            'pagamento; a lei não diz de que dia é o valor da unidade.');
    }
    const atual = apuracao.pagamento && (0, comum_1.periodoNaData)(periodos, apuracao.pagamento, apuracao.obito);
    if (atual && atual !== periodo) {
        (0, comum_1.avisarLeiMaisBenefica)(apuracao, ato.componente, atual, multa.valor, multaDaRegra(atual.regra, apuracao, ato).valor);
    }
    return conferirOutraLeitura(apuracao, ato, periodo, {
        status: 'CALCULADO',
        valor: multa.valor,
        percentual: multa.percentual,
        ...(multa.teto === undefined ? {} : { teto: multa.teto }),
        ...contexto,
        controvertido: false,
        explicacao: multa.valor === 0
            ? `Fora do prazo, que terminou em ${(0, datas_1.dataPorExtenso)(prazo.prorrogado)}, mas antes do primeiro degrau da multa.`
            : `O prazo terminou em ${(0, datas_1.dataPorExtenso)(prazo.prorrogado)}. Multa: ${multa.detalhe}.`,
    });
};
/**
 * Multa por abrir o inventário, ou entregar a declaração, fora do prazo.
 *
 * Vale a lei do primeiro dia de atraso. Por isso os períodos são percorridos na ordem do tempo: se a
 * lei mudou antes de o prazo terminar, é o prazo da lei nova que conta.
 */
const apurarAtraso = (apuracao, ato, periodos) => {
    const { obito, via } = apuracao;
    if (!obito)
        return (0, comum_1.semDado)(apuracao, ato.componente, 'a data do óbito');
    const aplicaveis = (0, comum_1.periodosDoObito)(periodos, obito);
    if (aplicaveis.length === 0 || obito < aplicaveis[0].desde) {
        const inicio = aplicaveis[0] ? ` anterior a ${(0, datas_1.dataPorExtenso)(aplicaveis[0].desde)}` : '';
        return (0, comum_1.semRegra)(apuracao, ato.componente, `a regra do óbito${inicio} não está registrada no PartilhaMais`);
    }
    for (let indice = 0; indice < aplicaveis.length; indice++) {
        const periodo = aplicaveis[indice];
        const fim = aplicaveis[indice + 1]?.desde;
        if (fim && fim <= obito)
            continue;
        const { regra } = periodo;
        const regras = [(0, comum_1.regraAplicada)(periodo)];
        if (regra.tipo === 'NAO_CALCULADA')
            return (0, comum_1.semRegra)(apuracao, ato.componente, regra.motivo, { regras });
        if (regra.tipo === 'SEM_PREVISAO') {
            if (fim && (!ato.data || ato.data >= fim))
                continue;
            const semMulta = (0, comum_1.componenteZerado)('NAO_PREVISTO', regra.motivo, { regras });
            return ato.data ? conferirOutraLeitura(apuracao, ato, periodo, semMulta) : semMulta;
        }
        const precisaDaVia = regra.prazoContadoDoProcesso && !via;
        if (precisaDaVia)
            return (0, comum_1.semDado)(apuracao, ato.componente, 'se o inventário é judicial ou por escritura', { regras });
        const foraDaVia = via && regra.vias && !regra.vias.includes(via);
        if (foraDaVia) {
            return (0, comum_1.componenteZerado)('NAO_PREVISTO', `A multa não alcança o inventário ${VIAS[via]} (${(0, comum_1.citar)(periodo)}).`, { regras });
        }
        const prazo = prazoDaRegra(regra, apuracao, ato);
        if (!prazo)
            return (0, comum_1.semDado)(apuracao, ato.componente, 'o último dia do prazo da declaração, contado do processo judicial', { regras });
        const primeiroDiaDeAtraso = (0, datas_1.somarDias)(prazo.prorrogado, 1);
        const anterior = aplicaveis[indice - 1];
        if (primeiroDiaDeAtraso < periodo.desde && anterior?.regra.tipo === 'SEM_PREVISAO') {
            return (0, comum_1.componenteZerado)('NAO_PREVISTO', `O prazo venceu antes de a multa existir. ${anterior.regra.motivo}`, {
                regras: [(0, comum_1.regraAplicada)(anterior)],
            });
        }
        const mudouAntesDoAtraso = fim !== undefined && primeiroDiaDeAtraso >= fim;
        if (!ato.data) {
            if (mudouAntesDoAtraso)
                continue;
            return (0, comum_1.semDado)(apuracao, ato.componente, ato.nomeDoDado, { prazoFinal: prazo.prorrogado, regras });
        }
        if (ato.data <= prazo.prorrogado) {
            if (ato.data > prazo.ultimoDia)
                (0, comum_1.avisarProrrogacao)(apuracao, ato.componente, prazo.ultimoDia, prazo.prorrogado);
            return conferirOutraLeitura(apuracao, ato, periodo, (0, comum_1.componenteZerado)('EM_DIA', `Dentro do prazo, que terminou em ${(0, datas_1.dataPorExtenso)(prazo.prorrogado)}.`, {
                prazoFinal: prazo.prorrogado,
                regras,
            }));
        }
        if (mudouAntesDoAtraso)
            continue;
        if (regra.vias && !via)
            return (0, comum_1.semDado)(apuracao, ato.componente, 'se o inventário é judicial ou por escritura', { regras });
        (0, comum_1.avisarProrrogacao)(apuracao, ato.componente, prazo.ultimoDia, prazo.prorrogado);
        return multar(apuracao, ato, periodos, periodo, regra, prazo);
    }
    return (0, comum_1.semRegra)(apuracao, ato.componente, 'nenhuma regra registrada se aplica às datas do caso');
};
exports.apurarAtraso = apurarAtraso;

import { fromCents, roundMoney, toCents } from '../../utils/money';
import { apurarAtraso } from './atraso';
import { Apuracao, avisar, avisarProrrogacao, regraAplicada, semDado } from './comum';
import { dataPorExtenso, mesDaData, normalizarData, proximoDiaUtil, somarPrazo } from './datas';
import { apurarJuros } from './juros';
import { LEIS_DE_MULTA_E_JUROS } from './leis';
import { apurarMultaDeMora } from './mora';
import type {
    ComponenteMultaEJuros,
    EntradaMultaEJuros,
    PrazoDePagamento,
    ResultadoMultaEJuros,
    StatusDoComponente,
    VencimentoApurado,
} from './tipos';

const STATUS_COMPLETOS: readonly StatusDoComponente[] = ['CALCULADO', 'EM_DIA', 'NAO_PREVISTO'];

const QUANTIDADE_DE_VIAS = 2;

/** Lê a data; a que não existe ou é anterior ao óbito vira aviso e conta como não informada. */
const lerData = (apuracao: Apuracao, nome: string, informada?: string): string | undefined => {
    if (!informada) return undefined;
    const data = normalizarData(informada);
    if (!data) {
        avisar(apuracao, 'DATA_INCONSISTENTE', 'VENCIMENTO', `A ${nome} ("${informada}") não é uma data válida e foi desconsiderada.`);
        return undefined;
    }
    if (apuracao.obito && data < apuracao.obito) {
        avisar(
            apuracao,
            'DATA_INCONSISTENTE',
            'VENCIMENTO',
            `A ${nome} (${dataPorExtenso(data)}) é anterior ao óbito (${dataPorExtenso(apuracao.obito)}) e foi desconsiderada.`
        );
        return undefined;
    }
    return data;
};

const prazoDePagamentoDoCaso = ({ lei, obito, pagamento }: Apuracao): PrazoDePagamento | undefined => {
    const referencia = obito ?? pagamento ?? lei.consultadaEm;
    return [...lei.prazoDePagamento].reverse().find(prazo => prazo.desde <= referencia);
};

const apurarVencimento = (apuracao: Apuracao, informado?: string): VencimentoApurado => {
    const prazo = prazoDePagamentoDoCaso(apuracao);
    const contadoDoObito = prazo?.contadoDoObito;
    const limiteLegal = contadoDoObito && apuracao.obito ? somarPrazo(apuracao.obito, contadoDoObito.prazo) : undefined;
    const comum = {
        ...(limiteLegal ? { limiteLegal } : {}),
        ...(prazo ? { regra: regraAplicada({ ...prazo, regra: null }) } : {}),
        texto: prazo?.texto ?? 'O prazo de pagamento dos óbitos dessa data não está registrado no PartilhaMais.',
    };
    if (informado) {
        if (limiteLegal && informado > proximoDiaUtil(limiteLegal)) {
            avisar(
                apuracao,
                'DATA_INCONSISTENTE',
                'VENCIMENTO',
                `O vencimento informado (${dataPorExtenso(informado)}) passa do limite da lei, que é ${dataPorExtenso(limiteLegal)} ` +
                    `(${prazo!.norma}, ${prazo!.artigo}). O cálculo usou o informado; confira se houve prorrogação.`
            );
        }
        return { data: informado, origem: 'INFORMADO', ...comum };
    }
    const { via } = apuracao;
    const vias = contadoDoObito?.vencimentoNasVias ?? [];
    const venceNoLimite = limiteLegal && (vias.length === QUANTIDADE_DE_VIAS || (via && vias.includes(via)));
    return venceNoLimite ? { data: limiteLegal, origem: 'CONTADO_DO_OBITO', ...comum } : { data: null, origem: 'NAO_INFORMADO', ...comum };
};

const prorrogarVencimento = (apuracao: Apuracao, vencimento: string): string => {
    const diaUtil = proximoDiaUtil(vencimento);
    return apuracao.lei.prorrogaSoDentroDoMes && mesDaData(diaUtil) !== mesDaData(vencimento) ? vencimento : diaUtil;
};

// Sem ponto antes do parêntese: a tela e o relatório põem esta descrição no meio de uma frase.
const descreverVencimentoQueFalta = ({ limiteLegal, texto }: VencimentoApurado): string =>
    `a data de vencimento do imposto (${limiteLegal ? `${texto} Limite neste caso: ${dataPorExtenso(limiteLegal)}` : texto.replace(/\.$/, '')})`;

/**
 * Multa e juros de quem paga o ITCD da herança atrasado por conta própria, antes de qualquer ação
 * fiscal. Cada componente sai com o valor, a norma e o que falta; nada é estimado: sem data, sem
 * regra lida ou sem índice publicado, o componente fica sem valor.
 *
 * Os descontos por pagamento antecipado não entram aqui.
 */
export const calcularMultaEJuros = (entrada: EntradaMultaEJuros): ResultadoMultaEJuros => {
    const lei = LEIS_DE_MULTA_E_JUROS[entrada.uf];
    if (!lei) throw new Error(`UF sem regra de multa e juros registrada: "${entrada.uf}".`);

    const impostoValido = Number.isFinite(entrada.impostoDevido) && entrada.impostoDevido >= 0;
    const apuracao: Apuracao = {
        uf: entrada.uf,
        lei,
        imposto: impostoValido ? roundMoney(entrada.impostoDevido) : 0,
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

    const semImposto = (componente: 'ABERTURA_DO_INVENTARIO' | 'DECLARACAO' | 'MULTA_DE_MORA' | 'JUROS_DE_MORA') =>
        semDado(apuracao, componente, 'o valor do imposto devido');

    const aberturaDoInventario = impostoValido
        ? apurarAtraso(
            apuracao,
            { componente: 'ABERTURA_DO_INVENTARIO', nomeDoDado: 'a data de abertura do inventário', data: dataDaAbertura },
            lei.aberturaDoInventario
        )
        : semImposto('ABERTURA_DO_INVENTARIO');

    const declaracao = lei.declaracao && (impostoValido
        ? apurarAtraso(
            apuracao,
            {
                componente: 'DECLARACAO',
                nomeDoDado: 'a data de entrega da declaração do imposto',
                data: dataDaDeclaracao,
                prazoInformado: prazoDaDeclaracao,
            },
            lei.declaracao
        )
        : semImposto('DECLARACAO'));

    const apurarPagamento = (): [ComponenteMultaEJuros, ComponenteMultaEJuros] => {
        if (!impostoValido) return [semImposto('MULTA_DE_MORA'), semImposto('JUROS_DE_MORA')];
        const falta = !vencimento.data
            ? descreverVencimentoQueFalta(vencimento)
            : !apuracao.pagamento && 'a data do pagamento';
        if (falta) return [semDado(apuracao, 'MULTA_DE_MORA', falta), semDado(apuracao, 'JUROS_DE_MORA', falta)];

        const ultimoDia = prorrogarVencimento(apuracao, vencimento.data!);
        if (apuracao.pagamento! > vencimento.data!) avisarProrrogacao(apuracao, 'VENCIMENTO', vencimento.data!, ultimoDia);
        const multaDeMora = apurarMultaDeMora(apuracao, ultimoDia, aberturaDoInventario);
        return [multaDeMora, apurarJuros(apuracao, ultimoDia, multaDeMora)];
    };
    const [multaDeMora, jurosDeMora] = apurarPagamento();

    const componentes = [aberturaDoInventario, declaracao, multaDeMora, jurosDeMora]
        .filter((componente): componente is ComponenteMultaEJuros => componente !== undefined);
    return {
        uf: entrada.uf,
        impostoDevido: apuracao.imposto,
        vencimento,
        aberturaDoInventario,
        ...(declaracao ? { declaracao } : {}),
        multaDeMora,
        jurosDeMora,
        total: fromCents(componentes.reduce((soma, { valor }) => soma + toCents(valor), 0)),
        totalCompleto: componentes.every(({ status }) => STATUS_COMPLETOS.includes(status)),
        faltando: apuracao.faltando,
        avisos: apuracao.avisos,
        outrasPenalidades: lei.outrasPenalidades,
    };
};

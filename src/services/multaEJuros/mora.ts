import { formatCurrency } from '../../utils/formatters';
import {
    anotarFalta,
    Apuracao,
    avisar,
    avisarLeiMaisBenefica,
    avisarMudancaDeLei,
    avisarPossivelFeriado,
    avisarRessalvas,
    componenteZerado,
    dependeDoObito,
    periodoNaData,
    regraAplicada,
    semDado,
    semRegra,
} from './comum';
import { dataPorExtenso, diasEntre, mesesCompletosEntre, proximoDiaUtil, somarDias, somarMeses } from './datas';
import { aplicarPercentual, limparPercentual, percentualPorExtenso } from './percentual';
import type { ComponenteMultaEJuros, FaixaDeMora, MultaDeMora, RegraDeMora } from './tipos';

const COMPONENTE = 'MULTA_DE_MORA';
const DIAS_DO_MES_COMERCIAL = 30;

const diasDoLimite = ({ ateDias, prorrogaLimite }: FaixaDeMora, vencimento: string): number => {
    if (ateDias === undefined) return Infinity;
    return prorrogaLimite ? diasEntre(vencimento, proximoDiaUtil(somarDias(vencimento, ateDias))) : ateDias;
};

const percentualDaMora = ({ faixas, teto }: MultaDeMora, vencimento: string, pagamento: string): number => {
    const dias = diasEntre(vencimento, pagamento);
    const faixa = faixas.find(candidata => dias <= diasDoLimite(candidata, vencimento))!;
    const mesesCompletos = mesesCompletosEntre(vencimento, pagamento);
    const diasRestantes = diasEntre(somarMeses(vencimento, mesesCompletos), pagamento);
    const percentual =
        (faixa.percentual ?? 0) +
        (faixa.percentualPorDia ?? 0) * dias +
        (faixa.percentualPorMes ?? 0) * (mesesCompletos + diasRestantes / DIAS_DO_MES_COMERCIAL);
    return limparPercentual(Math.min(teto, percentual));
};

const valorDaMora = (regra: RegraDeMora, imposto: number, vencimento: string, pagamento: string): number | null => {
    if (regra.tipo === 'NAO_CALCULADA') return null;
    return regra.tipo === 'SEM_PREVISAO' ? 0 : aplicarPercentual(imposto, percentualDaMora(regra, vencimento, pagamento));
};

/** Multa pelo atraso no pagamento espontâneo. Vale a lei do primeiro dia de atraso. */
export const apurarMultaDeMora = (
    apuracao: Apuracao,
    vencimento: string,
    abertura: ComponenteMultaEJuros
): ComponenteMultaEJuros => {
    const { lei, imposto, obito } = apuracao;
    const pagamento = apuracao.pagamento!;
    if (pagamento <= vencimento) {
        return componenteZerado('EM_DIA', `Pago no prazo, que terminou em ${dataPorExtenso(vencimento)}.`, { prazoFinal: vencimento });
    }

    const inicioDoAtraso = somarDias(vencimento, 1);
    const contexto = { prazoFinal: vencimento, diasDeAtraso: diasEntre(vencimento, pagamento) };
    if (dependeDoObito(lei.multaDeMora, inicioDoAtraso, obito)) return semDado(apuracao, COMPONENTE, 'a data do óbito', contexto);
    const periodo = periodoNaData(lei.multaDeMora, inicioDoAtraso, obito);
    if (!periodo) {
        return semRegra(apuracao, COMPONENTE, `a multa de mora dos vencimentos até ${dataPorExtenso(vencimento)} não está registrada no PartilhaMais`, contexto);
    }

    const { regra, controversia } = periodo;
    const regras = [regraAplicada(periodo)];
    if (regra.tipo === 'NAO_CALCULADA') return semRegra(apuracao, COMPONENTE, regra.motivo, { ...contexto, regras });
    avisarPossivelFeriado(apuracao, COMPONENTE, vencimento, pagamento);
    avisarRessalvas(apuracao, COMPONENTE, periodo, inicioDoAtraso);
    if (regra.tipo === 'SEM_PREVISAO') return componenteZerado('NAO_PREVISTO', regra.motivo, { ...contexto, regras });

    if (regra.naoAcumulaComAbertura && (abertura.valor ?? 0) > 0) {
        return componenteZerado('NAO_PREVISTO', 'A lei cobra a multa uma só vez, e ela já entrou pelo atraso do inventário.', { ...contexto, regras });
    }

    const percentual = percentualDaMora(regra, vencimento, pagamento);
    const valor = aplicarPercentual(imposto, percentual);
    avisarMudancaDeLei(apuracao, COMPONENTE, lei.multaDeMora, periodo, inicioDoAtraso);
    const atual = periodoNaData(lei.multaDeMora, pagamento, obito)!;
    if (atual !== periodo) avisarLeiMaisBenefica(apuracao, COMPONENTE, atual, valor, valorDaMora(atual.regra, imposto, vencimento, pagamento));

    if (regra.sobreValorCorrigidoPor) {
        const falta = `a correção do imposto pelo índice ${regra.sobreValorCorrigidoPor}, sobre a qual incide a multa de mora`;
        anotarFalta(apuracao, falta);
        avisar(apuracao, 'CORRECAO_NAO_CALCULADA', COMPONENTE, `A multa de mora foi calculada sobre o imposto sem correção: falta ${falta}.`);
    }

    const valorPelaOutraLeitura = controversia?.outraRegra && valorDaMora(controversia.outraRegra, imposto, vencimento, pagamento);
    const controvertido = controversia !== undefined && (controversia.outraRegra ? valorPelaOutraLeitura !== valor : valor > 0);
    if (controvertido) {
        const valores = typeof valorPelaOutraLeitura === 'number'
            ? ` Neste caso: ${formatCurrency(valor)} pela leitura aplicada e ${formatCurrency(valorPelaOutraLeitura)} pela outra.`
            : '';
        avisar(apuracao, 'REGRA_CONTROVERTIDA', COMPONENTE, `${controversia.texto}${valores}`);
    }

    return {
        status: regra.sobreValorCorrigidoPor ? 'PARCIAL' : 'CALCULADO',
        valor,
        percentual,
        teto: regra.teto,
        ...contexto,
        regras,
        controvertido,
        ...(controvertido && typeof valorPelaOutraLeitura === 'number' ? { valorPelaOutraLeitura } : {}),
        explicacao:
            `${contexto.diasDeAtraso} ${contexto.diasDeAtraso === 1 ? 'dia' : 'dias'} depois do vencimento, em ${dataPorExtenso(vencimento)}: ` +
            `${percentualPorExtenso(percentual)} de ${formatCurrency(imposto)}.`,
    };
};

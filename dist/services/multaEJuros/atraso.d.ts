import { Apuracao } from './comum';
import type { ComponenteMultaEJuros, NomeDoComponente, PeriodoLegal, RegraDeAtraso } from './tipos';
export interface AtoComPrazo {
    componente: Extract<NomeDoComponente, 'ABERTURA_DO_INVENTARIO' | 'DECLARACAO'>;
    /** Como o dado é pedido ao usuário ("a data de abertura do inventário"). */
    nomeDoDado: string;
    data?: string;
    /** Último dia informado pelo usuário, quando o prazo não conta do óbito. */
    prazoInformado?: string;
}
/**
 * Multa por abrir o inventário, ou entregar a declaração, fora do prazo.
 *
 * Vale a lei do primeiro dia de atraso. Por isso os períodos são percorridos na ordem do tempo: se a
 * lei mudou antes de o prazo terminar, é o prazo da lei nova que conta.
 */
export declare const apurarAtraso: (apuracao: Apuracao, ato: AtoComPrazo, periodos: readonly PeriodoLegal<RegraDeAtraso>[]) => ComponenteMultaEJuros;

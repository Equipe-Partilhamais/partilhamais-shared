import { Apuracao } from './comum';
import type { ComponenteMultaEJuros } from './tipos';
/** Juros do atraso no pagamento, mês a mês, pela lei de cada mês. */
export declare const apurarJuros: (apuracao: Apuracao, vencimento: string, multaDeMora: ComponenteMultaEJuros) => ComponenteMultaEJuros;

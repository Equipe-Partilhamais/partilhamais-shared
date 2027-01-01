import { Apuracao } from './comum';
import type { ComponenteMultaEJuros } from './tipos';
/** Multa pelo atraso no pagamento espontâneo. Vale a lei do primeiro dia de atraso. */
export declare const apurarMultaDeMora: (apuracao: Apuracao, vencimento: string, abertura: ComponenteMultaEJuros) => ComponenteMultaEJuros;

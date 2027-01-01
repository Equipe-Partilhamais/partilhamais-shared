import type { FiscalUnitVigencia } from '../fiscalUnitsApi';
/**
 * Valores das unidades fiscais anteriores a 2025, por UF, em ordem crescente e cada um com o último
 * dia em que vale. Ano ou mês não localizado fica de fora: o óbito dessa data sai indeterminado.
 */
export declare const UNIDADES_HISTORICAS: Record<string, FiscalUnitVigencia[]>;

import type { FiscalUnitVigencia } from '../fiscalUnitsApi';
import { AC } from './AC';
import { AL } from './AL';
import { AM } from './AM';
import { AP } from './AP';
import { BA } from './BA';
import { CE } from './CE';
import { DF } from './DF';
import { ES } from './ES';
import { GO } from './GO';
import { MA } from './MA';
import { MG } from './MG';
import { MS } from './MS';
import { MT } from './MT';
import { PA } from './PA';
import { PB } from './PB';
import { PE } from './PE';
import { PI } from './PI';
import { PR } from './PR';
import { RJ } from './RJ';
import { RN } from './RN';
import { RO } from './RO';
import { RR } from './RR';
import { RS } from './RS';
import { SC } from './SC';
import { SE } from './SE';
import { SP } from './SP';
import { TO } from './TO';

/**
 * Valores das unidades fiscais anteriores a 2025, por UF, em ordem crescente e cada um com o último
 * dia em que vale. Ano ou mês não localizado fica de fora: o óbito dessa data sai indeterminado.
 */
export const UNIDADES_HISTORICAS: Record<string, FiscalUnitVigencia[]> = {
    AC, AL, AM, AP, BA, CE, DF, ES, GO, MA, MG, MS, MT, PA, PB, PE, PI, PR, RJ, RN, RO, RR, RS, SC, SE, SP, TO,
};

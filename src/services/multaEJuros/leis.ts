import type { UF } from '../../types';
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
import type { LeiDeMultaEJuros } from './tipos';

/** Multa por atraso, multa de mora, juros e prazo de pagamento do ITCD da herança, por UF. */
export const LEIS_DE_MULTA_E_JUROS: Readonly<Record<UF, LeiDeMultaEJuros>> = {
    AC, AL, AM, AP, BA, CE, DF, ES, GO, MA, MG, MS, MT, PA,
    PB, PE, PI, PR, RJ, RN, RO, RR, RS, SC, SE, SP, TO,
};

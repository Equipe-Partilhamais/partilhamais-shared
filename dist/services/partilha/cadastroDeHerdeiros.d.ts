import { type SuccessionHeir } from '../successionCore';
import type { AvisoCalculo } from './tipos';
export interface SituacaoDaVocacao {
    descendentesChamados: string[];
    colateraisChamados: string[];
    /** Não há descendente, ascendente nem cônjuge que afaste os colaterais. */
    colateraisSaoChamados: boolean;
    contemplados: string[];
}
export declare const avisosDoCadastroDeHerdeiros: (herdeiros: SuccessionHeir[], vocacao: SituacaoDaVocacao) => AvisoCalculo[];

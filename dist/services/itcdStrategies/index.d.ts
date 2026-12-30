import { UF } from '../../types';
import { ItcdDadosDoCaso, ItcdResult, ItcdTaxType } from './types';
export * from './homologacao';
export * from './types';
export * from './warnings';
export * from './perfilUf';
export * from './tabelas';
export { LEIS_ITCD } from './states';
export declare const calculateItcdForState: (uf: UF, baseValue: number, settings: any, deathDate?: string, taxType?: ItcdTaxType, dadosDoCaso?: ItcdDadosDoCaso) => ItcdResult;

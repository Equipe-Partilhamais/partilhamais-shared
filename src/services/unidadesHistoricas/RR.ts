import type { FiscalUnitVigencia } from '../fiscalUnitsApi';

const uferr = (ano: number, value: number): FiscalUnitVigencia => ({
    vigenciaInicio: `${ano}-01-01`,
    vigenciaFim: `${ano}-12-31`,
    value,
    source: 'Tabela da UFERR, SEFAZ-RR (sefaz.rr.gov.br/downloads/legislacao, pasta "15 - UFERR")',
    conferida: false,
});

export const RR: FiscalUnitVigencia[] = [
    uferr(2000, 98.46),
    uferr(2001, 98.46),
    uferr(2002, 109.33),
    uferr(2003, 134.81),
    uferr(2004, 148.18),
    uferr(2005, 166.3),
    uferr(2006, 169.09),
    uferr(2007, 175.18),
    uferr(2008, 186.74),
    uferr(2009, 207.65),
    uferr(2010, 207.65),
    uferr(2011, 229.97),
    uferr(2012, 242.76),
    uferr(2013, 260.29),
    uferr(2014, 274.58),
    uferr(2015, 285.84),
    uferr(2016, 316.17),
    uferr(2017, 337.48),
    uferr(2018, 337.48),
    uferr(2019, 365.77),
    uferr(2020, 385.37),
    uferr(2021, 401.97),
    uferr(2022, 445.14),
    uferr(2023, 471.4),
    uferr(2024, 493.46),
];

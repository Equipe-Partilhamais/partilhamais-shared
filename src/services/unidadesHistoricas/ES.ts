import type { FiscalUnitVigencia } from '../fiscalUnitsApi';

const FONTE_VRTE = 'Consulta oficial do VRTE, SEFAZ-ES (s1-internet.sefaz.es.gov.br/site-internet-dua/consulta-vrte)';
const vrte = (ano: number, value: number): FiscalUnitVigencia => ({
    vigenciaInicio: `${ano}-01-01`,
    vigenciaFim: `${ano}-12-31`,
    value,
    source: FONTE_VRTE,
    conferida: false,
});

// A Lei nº 4.215/1989, que valeu até 2013, não media o imposto em unidade fiscal.
export const ES: FiscalUnitVigencia[] = [
    vrte(2014, 2.521),
    vrte(2015, 2.6871),
    vrte(2016, 2.9539),
    vrte(2017, 3.1865),
    vrte(2018, 3.2726),
    vrte(2019, 3.4217),
    vrte(2020, 3.5084),
    vrte(2021, 3.6459),
    vrte(2022, 4.035),
    vrte(2023, 4.2961),
    vrte(2024, 4.5032),
];

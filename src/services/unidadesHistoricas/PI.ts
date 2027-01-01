import type { FiscalUnitVigencia } from '../fiscalUnitsApi';

const ufrPi = (ano: number, value: number, source: string): FiscalUnitVigencia => ({
    vigenciaInicio: `${ano}-01-01`,
    vigenciaFim: `${ano}-12-31`,
    value,
    source,
    conferida: false,
});

const naTabelaDaSefaz = (decreto: string): string => `Decreto/PI nº ${decreto}, na tabela oficial da SEFAZ-PI (www.sefaz.pi.gov.br/phocadownload/ufr_pi.pdf)`;
const noPortalDaLegislacao = (decreto: string): string => `Decreto/PI nº ${decreto}, no portal da legislação da SEFAZ-PI (portaldalegislacao.sefaz.pi.gov.br)`;

// A lei só usa a UFR-PI desde 30/12/2010 (Lei/PI nº 6.043/2010).
export const PI: FiscalUnitVigencia[] = [
    ufrPi(2010, 2.02, naTabelaDaSefaz('14.000/2009')),
    ufrPi(2011, 2.13, naTabelaDaSefaz('14.358/2010')),
    ufrPi(2012, 2.27, naTabelaDaSefaz('14.720/2011')),
    ufrPi(2013, 2.4, naTabelaDaSefaz('15.039/2012')),
    ufrPi(2014, 2.54, noPortalDaLegislacao('15.494, de 26/12/2013')),
    ufrPi(2015, 2.71, noPortalDaLegislacao('15.849, de 17/12/2014')),
    ufrPi(2016, 2.99, noPortalDaLegislacao('16.368, de 28/12/2015')),
    ufrPi(2017, 3.2, noPortalDaLegislacao('16.954, de 23/12/2016')),
    ufrPi(2018, 3.29, noPortalDaLegislacao('17.571, de 28/12/2017')),
    ufrPi(2019, 3.42, noPortalDaLegislacao('18.060, de 21/12/2018')),
    ufrPi(2020, 3.53, noPortalDaLegislacao('18.740, de 19/12/2019')),
    ufrPi(2021, 3.68, noPortalDaLegislacao('19.421, de 29/12/2020')),
    ufrPi(2022, 4.08, noPortalDaLegislacao('20.427, de 23/12/2021')),
    ufrPi(2023, 4.32, noPortalDaLegislacao('21.733, de 28/12/2022')),
    ufrPi(2024, 4.52, noPortalDaLegislacao('22.603, de 12/12/2023')),
];

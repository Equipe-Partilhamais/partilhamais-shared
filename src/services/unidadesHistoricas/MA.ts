import type { FiscalUnitVigencia } from '../fiscalUnitsApi';

const salarioMinimo = (vigenciaInicio: string, vigenciaFim: string, value: number, ato: string): FiscalUnitVigencia => ({
    vigenciaInicio,
    vigenciaFim,
    value,
    source: `${ato} (planalto.gov.br)`,
    conferida: false,
});

// A lei do Maranhão só usa o salário mínimo desde 10/12/2009 (Medida Provisória/MA nº 69/2009).
export const MA: FiscalUnitVigencia[] = [
    salarioMinimo('2009-02-01', '2009-12-31', 465, 'Lei federal nº 11.944/2009'),
    salarioMinimo('2010-01-01', '2010-12-31', 510, 'Lei federal nº 12.255/2010'),
    salarioMinimo('2011-01-01', '2011-02-28', 540, 'Medida Provisória federal nº 516/2010'),
    salarioMinimo('2011-03-01', '2011-12-31', 545, 'Lei federal nº 12.382/2011'),
    salarioMinimo('2012-01-01', '2012-12-31', 622, 'Decreto federal nº 7.655/2011'),
    salarioMinimo('2013-01-01', '2013-12-31', 678, 'Decreto federal nº 7.872/2012'),
    salarioMinimo('2014-01-01', '2014-12-31', 724, 'Decreto federal nº 8.166/2013'),
    salarioMinimo('2015-01-01', '2015-12-31', 788, 'Decreto federal nº 8.381/2014'),
    salarioMinimo('2016-01-01', '2016-12-31', 880, 'Decreto federal nº 8.618/2015'),
    salarioMinimo('2017-01-01', '2017-12-31', 937, 'Decreto federal nº 8.948/2016'),
    salarioMinimo('2018-01-01', '2018-12-31', 954, 'Decreto federal nº 9.255/2017'),
    salarioMinimo('2019-01-01', '2019-12-31', 998, 'Decreto federal nº 9.661/2019'),
    salarioMinimo('2020-01-01', '2020-01-31', 1039, 'Lei federal nº 14.013/2020, art. 1º'),
    salarioMinimo('2020-02-01', '2020-12-31', 1045, 'Lei federal nº 14.013/2020, art. 2º'),
    salarioMinimo('2021-01-01', '2021-12-31', 1100, 'Lei federal nº 14.158/2021'),
    salarioMinimo('2022-01-01', '2022-12-31', 1212, 'Lei federal nº 14.358/2022'),
    salarioMinimo('2023-01-01', '2023-04-30', 1302, 'Medida Provisória federal nº 1.143/2022'),
    salarioMinimo('2023-05-01', '2023-12-31', 1320, 'Lei federal nº 14.663/2023, art. 2º'),
    salarioMinimo('2024-01-01', '2024-12-31', 1412, 'Decreto federal nº 11.864/2023'),
];

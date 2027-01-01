import type { FiscalUnitVigencia } from '../fiscalUnitsApi';

const TABELA_UFESP = 'tabela "Valores da UFESP", SEFAZ-SP (legislacao.fazenda.sp.gov.br/Paginas/ValoresDaUFESP.aspx)';

const ufesp = (ano: number, value: number, ato = 'Ato não indicado'): FiscalUnitVigencia => ({
    vigenciaInicio: `${ano}-01-01`,
    vigenciaFim: `${ano}-12-31`,
    value,
    source: `${ato}; ${TABELA_UFESP}`,
    conferida: false,
});

export const SP: FiscalUnitVigencia[] = [
    ufesp(2000, 9.27),
    ufesp(2001, 9.83),
    ufesp(2002, 10.52, 'Comunicado DA nº 27/2001, de 26/12/2001'),
    ufesp(2003, 11.49, 'Comunicado DA nº 32/2002, de 18/12/2002'),
    ufesp(2004, 12.49, 'Comunicado DA nº 39/2003, de 18/12/2003'),
    ufesp(2005, 13.30, 'Comunicado DA nº 50/2004, de 20/12/2004'),
    ufesp(2006, 13.93, 'Comunicado DA nº 57/2005, de 20/12/2005'),
    ufesp(2007, 14.23, 'Comunicado DA nº 51/2006, de 20/12/2006'),
    ufesp(2008, 14.88, 'Comunicado DA nº 53/2007, de 19/12/2007'),
    ufesp(2009, 15.85, 'Comunicado DA nº 52/2008, de 17/12/2008'),
    ufesp(2010, 16.42, 'Comunicado DA nº 55/2009, de 17/12/2009'),
    ufesp(2011, 17.45, 'Comunicado DA nº 88/2010, de 17/12/2010'),
    ufesp(2012, 18.44, 'Comunicado DA nº 87/2011, de 19/12/2011'),
    ufesp(2013, 19.37, 'Comunicado DA nº 90/2012, de 18/12/2012'),
    ufesp(2014, 20.14, 'Comunicado DA nº 75/2013, de 18/12/2013'),
    ufesp(2015, 21.25, 'Comunicado DA nº 80/2014, de 16/12/2014'),
    ufesp(2016, 23.55, 'Comunicado DA nº 98/2015, de 17/12/2015'),
    ufesp(2017, 25.07, 'Comunicado DA nº 98/2016, de 19/12/2016'),
    ufesp(2018, 25.70, 'Comunicado DA nº 96/2017, de 20/12/2017'),
    ufesp(2019, 26.53, 'Comunicado DA nº 89/2018, de 18/12/2018'),
    ufesp(2020, 27.61, 'Comunicado DICAR nº 83/2019, de 18/12/2019'),
    ufesp(2021, 29.09, 'Comunicado DICAR nº 86/2020, de 17/12/2020'),
    ufesp(2022, 31.97, 'Comunicado DICAR nº 89/2021, de 17/12/2021'),
    ufesp(2023, 34.26, 'Comunicado DICAR nº 90/2022, de 19/12/2022'),
    ufesp(2024, 35.36, 'Comunicado DICAR nº 93/2023, de 19/12/2023'),
];

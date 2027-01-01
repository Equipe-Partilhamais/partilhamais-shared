import type { FiscalUnitVigencia } from '../fiscalUnitsApi';

const TABELA_UFIR_RJ = 'tabela da UFIR-RJ, SEFAZ-RJ (portal.fazenda.rj.gov.br/pagamentos/ufir-rj)';

const ufirRj = (ano: number, value: number, resolucao: string): FiscalUnitVigencia => ({
    vigenciaInicio: `${ano}-01-01`,
    vigenciaFim: `${ano}-12-31`,
    value,
    source: `Resolução ${resolucao}; ${TABELA_UFIR_RJ}`,
    conferida: false,
});

export const RJ: FiscalUnitVigencia[] = [
    // A UFIR-RJ só foi criada em novembro de 2000; até lá a lei estadual usava a UFIR federal.
    { vigenciaInicio: '2000-01-01', vigenciaFim: '2000-10-31', unidade: 'UFIR', value: 1.0641, source: `UFIR federal de 2000; ${TABELA_UFIR_RJ}`, conferida: false },
    { vigenciaInicio: '2000-11-01', vigenciaFim: '2000-12-31', value: 1.0641, source: `Decreto/RJ nº 27.518/2000; ${TABELA_UFIR_RJ}`, conferida: false },
    ufirRj(2001, 1.1283, 'SEF nº 5.663/2000'),
    ufirRj(2002, 1.2130, 'SEF nº 6.367/2001'),
    ufirRj(2003, 1.3584, 'SEF nº 6.543/2002'),
    ufirRj(2004, 1.4924, 'SER nº 060/2003'),
    ufirRj(2005, 1.6049, 'SER nº 156/2004'),
    ufirRj(2006, 1.6992, 'SER nº 235/2005'),
    ufirRj(2007, 1.7495, 'SER nº 343/2006'),
    ufirRj(2008, 1.8258, 'SEFAZ nº 100/2007'),
    ufirRj(2009, 1.9372, 'SEFAZ nº 187/2008'),
    ufirRj(2010, 2.0183, 'SEFAZ nº 265/2009'),
    ufirRj(2011, 2.1352, 'SEFAZ nº 354/2010'),
    ufirRj(2012, 2.2752, 'SEFAZ nº 465/2011'),
    ufirRj(2013, 2.4066, 'SEFAZ nº 563/2012'),
    ufirRj(2014, 2.5473, 'SEFAZ nº 700/2013'),
    ufirRj(2015, 2.7119, 'SEFAZ nº 824/2014'),
    ufirRj(2016, 3.0023, 'SEFAZ nº 952/2015'),
    ufirRj(2017, 3.1999, 'SEFAZ nº 1048/2016'),
    ufirRj(2018, 3.2939, 'SEFAZ nº 178/2017'),
    ufirRj(2019, 3.4211, 'SEFAZ nº 366/2018'),
    ufirRj(2020, 3.5550, 'SEFAZ nº 101/2019'),
    ufirRj(2021, 3.7053, 'SEFAZ nº 190/2020'),
    ufirRj(2022, 4.0915, 'SEFAZ nº 330/2021'),
    ufirRj(2023, 4.3329, 'SEFAZ nº 482/2022'),
    ufirRj(2024, 4.5373, 'SEFAZ nº 597/2023'),
];

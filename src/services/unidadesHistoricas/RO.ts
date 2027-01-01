import type { FiscalUnitVigencia } from '../fiscalUnitsApi';

const upfRo = (ano: number, value: number, source: string): FiscalUnitVigencia => ({
    vigenciaInicio: `${ano}-01-01`,
    vigenciaFim: `${ano}-12-31`,
    value,
    source,
    conferida: false,
});

const porResolucao = (ano: number, value: number, resolucao: string, diario: string): FiscalUnitVigencia =>
    upfRo(ano, value, `Resolução nº ${resolucao}/GAB/CRE (RO), DOE-RO de ${diario}`);

// Os valores conferem com a tabela da SEFIN (agenciavirtual.sefin.ro.gov.br, "Unidade Padrão Fiscal - UPF").
export const RO: FiscalUnitVigencia[] = [
    upfRo(2001, 19.04, 'Decreto/RO nº 9.333/2000, art. 2º, DOE-RO nº 4.646, de 28/12/2000'),
    porResolucao(2002, 21.14, '006/2001', '20/12/2001'),
    porResolucao(2003, 26.06, '003/2002', '11/12/2002'),
    porResolucao(2004, 28.64, '009/2003', '15/12/2003'),
    porResolucao(2005, 32.14, '004/2004', '09/12/2004'),
    porResolucao(2006, 32.68, '006/2005', '12/12/2005'),
    porResolucao(2007, 33.85, '003/2006', '11/12/2006'),
    porResolucao(2008, 36.08, '002/2007', '18/12/2007'),
    porResolucao(2009, 40.12, '004/2008', '22/12/2008'),
    porResolucao(2010, 40.12, '002/2009', '29/12/2009'),
    porResolucao(2011, 44.43, '001/2010', '13/12/2010'),
    porResolucao(2012, 46.9, '001/2011', '14/12/2011'),
    porResolucao(2013, 50.29, '001/2012', '19/12/2012'),
    porResolucao(2014, 53.05, '003/2013', '18/12/2013'),
    porResolucao(2015, 55.23, '002/2014', '15/12/2014'),
    porResolucao(2016, 61.09, '002/2015', '15/12/2015'),
    porResolucao(2017, 65.21, '001/2016', '16/12/2016'),
    porResolucao(2018, 65.21, '011/2017', '15/12/2017'),
    porResolucao(2019, 70.68, '005/2018', '11/12/2018'),
    porResolucao(2020, 74.47, '005/2019', '13/12/2019'),
    porResolucao(2021, 92.54, '002/2020', '10/12/2020'),
    porResolucao(2022, 102.48, '003/2021', '13/12/2021'),
    porResolucao(2023, 108.53, '1/2022', '09/12/2022'),
    porResolucao(2024, 113.61, '3/2023', '13/12/2023'),
];

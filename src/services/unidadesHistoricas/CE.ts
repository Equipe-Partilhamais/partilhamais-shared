import type { FiscalUnitVigencia } from '../fiscalUnitsApi';

const TABELA_DA_SEFAZ = 'Tabela oficial UFIR e Ufirce de 1995 a 2010, SEFAZ-CE (servicos.sefaz.ce.gov.br/internet/download/selic/ufirce_95_2010.pdf)';

// O Ceará adotou a UFIR federal de 1996 a 2000 (Lei/CE nº 12.538/1995) e criou a Ufirce em 2001 (Lei/CE nº 13.083/2000).
const ufir = (vigenciaInicio: string, vigenciaFim: string, value: number): FiscalUnitVigencia => ({
    vigenciaInicio,
    vigenciaFim,
    value,
    unidade: 'UFIR',
    source: TABELA_DA_SEFAZ,
    conferida: false,
});

const ufirce = (ano: number, value: number, source: string): FiscalUnitVigencia => ({
    vigenciaInicio: `${ano}-01-01`,
    vigenciaFim: `${ano}-12-31`,
    value,
    source,
    conferida: false,
});

const instrucaoNormativa = (numero: string, leitura: string): string => `Instrução Normativa SEFAZ-CE nº ${numero}; valor lido em ${leitura}`;

export const CE: FiscalUnitVigencia[] = [
    ufir('1996-01-01', '1996-06-30', 0.8287),
    ufir('1996-07-01', '1996-12-31', 0.8847),
    ufir('1997-01-01', '1997-12-31', 0.9108),
    ufir('1998-01-01', '1998-12-31', 0.9611),
    ufir('1999-01-01', '1999-12-31', 0.977),
    ufir('2000-01-01', '2000-12-31', 1.0641),
    ufirce(2001, 1.1739, TABELA_DA_SEFAZ),
    ufirce(2002, 1.3035, TABELA_DA_SEFAZ),
    ufirce(2003, 1.6073, TABELA_DA_SEFAZ),
    ufirce(2004, 1.7667, TABELA_DA_SEFAZ),
    ufirce(2005, 1.9827, TABELA_DA_SEFAZ),
    ufirce(2006, 2.016, TABELA_DA_SEFAZ),
    ufirce(2007, 2.0883, TABELA_DA_SEFAZ),
    ufirce(2008, 2.2204, TABELA_DA_SEFAZ),
    ufirce(2009, 2.469, TABELA_DA_SEFAZ),
    ufirce(2010, 2.4257, TABELA_DA_SEFAZ),
    ufirce(2011, 2.6865, instrucaoNormativa('50, de 13/12/2010', 'servicos.sefaz.ce.gov.br/internet/download/selic/tabela%20ufirce_2011.pdf')),
    ufirce(2012, 2.836, instrucaoNormativa('46, de 08/12/2011', 'normasbrasil.com.br (norma 122754)')),
    ufirce(2013, 3.0407, instrucaoNormativa('39, de 12/12/2012', 'contabeis.com.br/legislacao/121856')),
    ufirce(2014, 3.2075, instrucaoNormativa('50, de 11/12/2013', 'normasbrasil.com.br (norma 262930)')),
    ufirce(2015, 3.339, instrucaoNormativa('40, de 11/12/2014', 'www.ce.gov.br/sefaz/2014/12/31/ufirce-2015')),
    ufirce(2016, 3.69417, instrucaoNormativa('49, de 09/12/2015', 'www.ce.gov.br/sefaz/2015/12/17/divulgado-a-ufirce-para-2016-r-369417')),
    ufirce(2017, 3.94424, instrucaoNormativa('59, de 09/12/2016', 'www.ce.gov.br/sefaz/2016/12/20/ufirce-2017-r-394424')),
    ufirce(2018, 3.93123, instrucaoNormativa('79, de 12/12/2017', 'normasbrasil.com.br (norma 353655)')),
    ufirce(2019, 4.26072, instrucaoNormativa('60, de 12/12/2018', 'www.ce.gov.br/sefaz/2018/12/19/ufirce-2019')),
    ufirce(2020, 4.48977, instrucaoNormativa('85, de 10/12/2019', 'www.ce.gov.br/sefaz/2019/12/13/governo-divulga-valor-da-ufirce-para-2020')),
    // A IN nº 88/2020 tinha fixado 5,58003; o Estado reduziu a correção, e a IN nº 93/2020 fixou o valor final.
    ufirce(2021, 4.68333, instrucaoNormativa('93/2020', 'www.ce.gov.br/sefaz/2020/12/30/fazenda-divulga-o-valor-da-ufirce-para-2021')),
    ufirce(2022, 5.18625, instrucaoNormativa('119, de 14/12/2021', 'www.ce.gov.br/sefaz/2021/12/20/divulgado-valor-da-ufirce-para-2022')),
    ufirce(2023, 5.49228, instrucaoNormativa('116, de 15/12/2022', 'www.ce.gov.br/sefaz/2022/12/23/sefaz-ceara-divulga-valor-da-ufirce-para-2023')),
    ufirce(2024, 5.74952, instrucaoNormativa('143, de 13/12/2023', 'www.ce.gov.br/sefaz/2023/12/20/fazenda-divulga-valor-da-ufirce-para-2024')),
];

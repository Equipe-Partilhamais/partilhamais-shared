import type { FiscalUnitVigencia } from '../fiscalUnitsApi';

const doAno = (ano: number, value: number, source: string, unidade?: string): FiscalUnitVigencia => ({
    vigenciaInicio: `${ano}-01-01`,
    vigenciaFim: `${ano}-12-31`,
    ...(unidade && { unidade }),
    value,
    source,
    conferida: false,
});

const ufir = (ano: number, value: number): FiscalUnitVigencia =>
    doAno(ano, value, 'Tabela da UFIR, Receita Federal (gov.br/receitafederal, "Valor da UFIR")', 'UFIR');

const ufemg = (ano: number, value: number, resolucao: string): FiscalUnitVigencia =>
    doAno(ano, value, `Resolução SEF/MG nº ${resolucao}, art. 1º (exercício de ${ano})`);

// A Lei nº 12.426/1996 media as faixas em UFIR, extinta em outubro de 2000. A UFEMG só a substituiu em
// 2002, e não se achou ato que fixe o valor de 2001: esse ano fica de fora.
export const MG: FiscalUnitVigencia[] = [
    ufir(1997, 0.9108),
    ufir(1998, 0.9611),
    ufir(1999, 0.977),
    ufir(2000, 1.0641),
    doAno(2002, 1.0641, 'Lei/MG nº 6.763/1975, art. 224, §§ 1º e 5º, redação da Lei nº 14.136/2001'),
    ufemg(2003, 1.249, '3.303, de 02/12/2002'),
    ufemg(2004, 1.4461, '3.486, de 19/12/2003'),
    ufemg(2005, 1.6175, '3.603, de 14/12/2004'),
    ufemg(2006, 1.6528, '3.722, de 06/12/2005'),
    ufemg(2007, 1.708, '3.837, de 07/12/2006'),
    ufemg(2008, 1.8122, '3.934, de 03/12/2007'),
    ufemg(2009, 2.0349, '4.045, de 25/11/2008'),
    ufemg(2010, 1.9991, '4.169, de 03/12/2009'),
    ufemg(2011, 2.1813, '4.270, de 19/11/2010'),
    ufemg(2012, 2.3291, '4.375, de 28/11/2011'),
    ufemg(2013, 2.5016, '4.499, de 21/11/2012'),
    ufemg(2014, 2.6382, '4.618, de 02/12/2013'),
    ufemg(2015, 2.7229, '4.723, de 21/11/2014'),
    ufemg(2016, 3.0109, '4.841, de 02/12/2015'),
    ufemg(2017, 3.2514, '4.952, de 01/12/2016'),
    ufemg(2018, 3.2514, '5.073, de 29/12/2017'),
    ufemg(2019, 3.5932, '5.200, de 27/11/2018'),
    ufemg(2020, 3.7116, '5.320, de 22/11/2019'),
    ufemg(2021, 3.944, '5.425, de 15/12/2020'),
    ufemg(2022, 4.7703, '5.523, de 15/12/2021'),
    ufemg(2023, 5.0369, '5.630, de 28/11/2022'),
    ufemg(2024, 5.2797, '5.748, de 27/12/2023'),
];

import type { FiscalUnitVigencia } from '../fiscalUnitsApi';

// A lei media as faixas em UFIR, índice federal, até a Lei nº 11.561/2000 trocá-la pela UPF-RS em 2001.
const FONTE_UFIR = 'Tabela da UFIR, Receita Federal (gov.br/receitafederal, "Valor da UFIR")';
const ufir = (ano: number, value: number): FiscalUnitVigencia => ({
    vigenciaInicio: `${ano}-01-01`,
    vigenciaFim: `${ano}-12-31`,
    unidade: 'UFIR',
    value,
    source: FONTE_UFIR,
    conferida: false,
});

const upfRs = (ano: number, value: number, instrucao: string): FiscalUnitVigencia => ({
    vigenciaInicio: `${ano}-01-01`,
    vigenciaFim: `${ano}-12-31`,
    value,
    source: `IN ${instrucao} (RS) — tabela oficial da UPF-RS, Apêndice XXIV da IN DRP nº 45/98`,
    conferida: false,
});

export const RS: FiscalUnitVigencia[] = [
    ufir(1998, 0.9611),
    ufir(1999, 0.977),
    ufir(2000, 1.0641),
    upfRs(2001, 6.4425, '066/00'),
    upfRs(2002, 6.9263, '056/01'),
    upfRs(2003, 7.7568, '067/02'),
    upfRs(2004, 8.5216, '062/03'),
    upfRs(2005, 9.1641, '068/04'),
    upfRs(2006, 9.7029, '058/05'),
    upfRs(2007, 9.9901, '104/06'),
    upfRs(2008, 10.4257, '088/07'),
    upfRs(2009, 11.0617, '080/08'),
    upfRs(2010, 11.5241, '097/09'),
    upfRs(2011, 12.1913, 'RE 085/10'),
    upfRs(2012, 12.9911, 'RE 095/11'),
    upfRs(2013, 13.742, 'RE 097/12'),
    upfRs(2014, 14.5459, 'RE 113/13'),
    upfRs(2015, 15.4856, 'RE 099/14'),
    upfRs(2016, 17.1441, 'RE 065/15'),
    upfRs(2017, 18.2722, 'RE 076/16'),
    upfRs(2018, 18.8094, 'RE 045/17'),
    upfRs(2019, 19.5356, 'RE 063/18'),
    upfRs(2020, 20.2994, 'RE 058/19'),
    upfRs(2021, 21.1581, 'RE 102/20'),
    upfRs(2022, 23.3635, 'RE 107/21'),
    upfRs(2023, 24.7419, 'RE 110/22'),
    upfRs(2024, 25.9097, 'RE 098/23'),
];

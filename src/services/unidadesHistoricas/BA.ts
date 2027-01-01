import type { FiscalUnitVigencia } from '../fiscalUnitsApi';

// A tabela do ITD ficou em UFIR até 28/03/2013 (Decreto/BA nº 1.342/1992). A UFIR acabou em 2000, com 1,0641, e a
// Lei/BA nº 7.753/2000, art. 6º, § 3º, manda reconverter em reais pelo valor dela em 26/10/2000.
const ufir = (vigenciaInicio: string, vigenciaFim: string, source: string): FiscalUnitVigencia => ({
    vigenciaInicio,
    vigenciaFim,
    value: 1.0641,
    unidade: 'UFIR',
    source,
    conferida: false,
});

export const BA: FiscalUnitVigencia[] = [
    ufir('2000-01-01', '2000-12-31', 'UFIR de 2000: tabela oficial da SEFAZ-CE (servicos.sefaz.ce.gov.br/internet/download/selic/ufirce_95_2010.pdf)'),
    ufir('2001-01-01', '2013-03-28', 'Último valor da UFIR, mantido em reais pela Lei/BA nº 7.753/2000, art. 6º, § 3º (valor em 26/10/2000)'),
];

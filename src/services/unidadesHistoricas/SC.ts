import type { FiscalUnitVigencia } from '../fiscalUnitsApi';

// A lei media as faixas em UFIR, índice federal, extinta em 26/10/2000.
const FONTE_UFIR = 'Tabela da UFIR, Receita Federal (gov.br/receitafederal, "Valor da UFIR")';
const ufir = (ano: number, value: number): FiscalUnitVigencia => ({
    vigenciaInicio: `${ano}-01-01`,
    vigenciaFim: `${ano}-12-31`,
    unidade: 'UFIR',
    value,
    source: FONTE_UFIR,
    conferida: false,
});

export const SC: FiscalUnitVigencia[] = [
    ufir(1998, 0.9611),
    ufir(1999, 0.977),
    ufir(2000, 1.0641),
    {
        // Extinta a UFIR, o Estado manteve o último valor até a lei que passou os limites para reais.
        vigenciaInicio: '2001-01-01',
        vigenciaFim: '2005-02-28',
        unidade: 'UFIR',
        value: 1.0641,
        source: 'Decreto/SC nº 1.942/2000, art. 1º (valor fixo desde 27/10/2000), e Lei/SC nº 13.194/2004, art. 2º',
        conferida: false,
    },
];

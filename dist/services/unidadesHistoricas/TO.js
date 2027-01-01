"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TO = void 0;
const ufir = (ano, value) => ({
    vigenciaInicio: `${ano}-01-01`,
    vigenciaFim: `${ano}-12-31`,
    unidade: 'UFIR',
    value,
    source: 'Tabela da UFIR, Receita Federal (gov.br/receitafederal, "Valor da UFIR")',
    conferida: false,
});
// A Lei/TO nº 1.202/2000, art. 14, trocou as quantias em UFIR por reais, na mesma expressão numérica.
exports.TO = [ufir(1997, 0.9108), ufir(1998, 0.9611), ufir(1999, 0.977), ufir(2000, 1.0641)];

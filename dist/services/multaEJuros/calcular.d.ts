import type { EntradaMultaEJuros, ResultadoMultaEJuros } from './tipos';
/**
 * Multa e juros de quem paga o ITCD da herança atrasado por conta própria, antes de qualquer ação
 * fiscal. Cada componente sai com o valor, a norma e o que falta; nada é estimado: sem data, sem
 * regra lida ou sem índice publicado, o componente fica sem valor.
 *
 * Os descontos por pagamento antecipado não entram aqui.
 */
export declare const calcularMultaEJuros: (entrada: EntradaMultaEJuros) => ResultadoMultaEJuros;

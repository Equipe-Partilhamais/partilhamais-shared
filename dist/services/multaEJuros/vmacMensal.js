"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.vmacDoMes = exports.FONTE_VMAC = void 0;
/**
 * Valor Mensal de Atualização dos Créditos (VMAC), do Espírito Santo, em reais, de janeiro a
 * dezembro. Consulta oficial da SEFAZ-ES, lida em 31/12/2026 (Lei/ES nº 12.008/2023).
 *
 * O valor de cada mês já traz a SELIC até o mês anterior, somada (e não capitalizada) sobre o valor
 * de janeiro de 2024. Conferido mês a mês contra a série do Banco Central.
 */
const VALORES_POR_ANO = {
    2024: [4.5032, 4.5469, 4.5829, 4.6203, 4.6604, 4.6977, 4.7333, 4.7743, 4.8135, 4.8513, 4.8932, 4.9288],
    2025: [4.9706, 5.0161, 5.0607, 5.1039, 5.1517, 5.203, 5.2525, 5.3102, 5.3624, 5.4173, 5.475, 5.5223],
    2026: [5.5772, 5.6295, 5.6745, 5.729, 5.7781, 5.8262, 5.8767, 5.9316, 5.9807, 6.0293, 6.0775, 6.1212],
};
exports.FONTE_VMAC = 'https://s1-internet.sefaz.es.gov.br/site-internet-dua/consulta-vmac';
const vmacDoMes = (mes) => {
    const [ano, numeroDoMes] = mes.split('-').map(Number);
    return VALORES_POR_ANO[ano]?.[numeroDoMes - 1] ?? null;
};
exports.vmacDoMes = vmacDoMes;

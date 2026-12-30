"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.calculateItcdForState = exports.LEIS_ITCD = void 0;
const homologacao_1 = require("./homologacao");
const perfilUf_1 = require("./perfilUf");
const warnings_1 = require("./warnings");
const states_1 = require("./states");
const MG_1 = require("./states/MG");
const tabelas_1 = require("./tabelas");
const Default_1 = require("./states/Default");
__exportStar(require("./homologacao"), exports);
__exportStar(require("./types"), exports);
__exportStar(require("./warnings"), exports);
__exportStar(require("./perfilUf"), exports);
__exportStar(require("./tabelas"), exports);
var states_2 = require("./states");
Object.defineProperty(exports, "LEIS_ITCD", { enumerable: true, get: function () { return states_2.LEIS_ITCD; } });
const strategies = Object.fromEntries(Object.keys(states_1.LEIS_ITCD).map((uf) => [uf, (0, tabelas_1.estrategiaPorTabela)(uf, states_1.LEIS_ITCD[uf].tabelas)]));
// Só MG tem benefício por prazo e por valor além da tabela.
strategies.MG = { calculate: MG_1.calcularMG };
/**
 * Carimba o resultado da estratégia com a confiabilidade da tabela e com os avisos que o
 * consumidor é obrigado a exibir. Fica aqui, e não em cada UF, para que nenhuma estratégia
 * possa "esquecer" de se declarar não homologada.
 */
const stampReliability = (uf, params, result) => {
    const { taxType, deathDate } = params;
    const homologada = (0, homologacao_1.isHomologada)(uf, taxType);
    const confiabilidade = homologada ? 'HOMOLOGADA' : 'NAO_CONFIGURADA';
    const perfil = (0, perfilUf_1.getPerfilItcdUf)(uf, deathDate);
    const avisos = [result.warningMessage];
    // Falta de assinatura não é ressalva do cálculo: vai em `pendenciaHomologacao`. A revisão é, e
    // continua sendo mesmo que alguém assine antes de o ponto ser resolvido.
    if (perfil.situacaoTabela === 'EM_REVISAO')
        avisos.push((0, warnings_1.avisoTabelaPorSituacao)(uf, perfil));
    if (states_1.LEIS_ITCD[uf]) {
        avisos.push(...(0, tabelas_1.ressalvasDoCaso)(uf, states_1.LEIS_ITCD[uf].tabelas, params, result.taxAmount).map(texto => (0, warnings_1.avisoPontoAConfirmar)(uf, texto)));
    }
    // A unidade fiscal tem de ser a vigente na data do fato gerador; quando a série não cobre essa
    // data o número sai do último ponto conhecido e isso precisa aparecer.
    const unidade = result.fiscalUnitUsed;
    if (unidade?.outdated)
        avisos.push((0, warnings_1.avisoIndiceForaDaVigencia)(unidade.name, unidade.value, unidade.vigenciaInicio));
    // A vigência das tabelas é conferida contra a data do fato gerador com ou sem homologação:
    // tabela conferida fora da vigência continua errada.
    const vigencia = (0, perfilUf_1.situacaoDaVigencia)(uf, deathDate);
    if ((0, perfilUf_1.tabelaForaDaVigencia)(vigencia))
        avisos.push((0, warnings_1.avisoForaDaVigencia)(uf, perfil, deathDate));
    else if (vigencia === 'SEM_DATA')
        avisos.push((0, warnings_1.avisoVigenciaSemData)(uf));
    return {
        ...result,
        confiabilidade,
        warningMessage: avisos.filter(Boolean).join(' ') || undefined,
        pendenciaHomologacao: homologada ? undefined : (0, warnings_1.pendenciaPorSituacao)(perfil),
        situacaoTabela: perfil.situacaoTabela,
        ...(vigencia === 'SEM_REGISTRO' ? {} : { vigencia, vigenciaDesde: perfil.vigenciaDesde }),
    };
};
const calculateItcdForState = (uf, baseValue, settings, deathDate, taxType = 'CAUSA_MORTIS', dadosDoCaso = {}) => {
    const params = { baseValue, settings, deathDate, taxType, ...dadosDoCaso };
    return stampReliability(uf, params, (strategies[uf] || Default_1.DefaultStrategy).calculate(params));
};
exports.calculateItcdForState = calculateItcdForState;

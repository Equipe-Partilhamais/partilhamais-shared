"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.exigeConfirmacaoNaMinuta = exports.tabelaForaDaVigencia = exports.situacaoDaVigencia = exports.baseSoPeloCtn = exports.getPerfilItcdUf = exports.descreverFonte = exports.CTN_35 = void 0;
const states_1 = require("./states");
const tabelas_1 = require("./tabelas");
// CTN, art. 35, parágrafo único: "Nas transmissões causa mortis, ocorrem tantos fatos
// geradores distintos quantos sejam os herdeiros ou legatários." Norma geral nacional: vale
// para as 27 UFs enquanto nenhuma lei estadual registrada aqui disser outra coisa.
exports.CTN_35 = 'CTN, art. 35, parágrafo único (um fato gerador por herdeiro ou legatário)';
const dataBR = (iso) => iso.split('-').reverse().join('/');
const descreverFonte = (tabela) => `${tabela.norma}, lida em ${dataBR(tabela.consultadaEm)}${tabela.fonte === 'SECUNDARIA' ? ' em repositório não oficial' : ''}: ${tabela.url}`;
exports.descreverFonte = descreverFonte;
const perfilDaLei = (uf, dataFatoGerador) => {
    const lei = states_1.LEIS_ITCD[uf];
    const aplicada = (0, tabelas_1.tabelaNaData)(lei.tabelas, dataFatoGerador);
    const dividas = aplicada.dividas ?? lei.dividas;
    return {
        baseDeCalculo: 'QUINHAO',
        fonteBaseDeCalculo: lei.fonteQuinhao ? `${exports.CTN_35}; ${lei.fonteQuinhao}` : exports.CTN_35,
        abateDividas: dividas.abate,
        fonteAbateDividas: dividas.fonte,
        situacaoTabela: aplicada.emRevisao ? 'EM_REVISAO' : 'PESQUISADA',
        motivoRevisao: aplicada.emRevisao,
        fonteSituacao: (0, exports.descreverFonte)(aplicada),
        tabelaDoacao: aplicada.doacao === aplicada.causaMortis ? 'MESMA_DA_CAUSA_MORTIS' : 'PROPRIA',
        vigenciaDesde: lei.tabelas[0].desde,
        revogadaEm: lei.tabelas[lei.tabelas.length - 1].ate,
    };
};
/**
 * Perfil da UF na data do fato gerador (sem data, na da última leitura da lei). UF fora do registro
 * (dado antigo ou inválido) recebe um perfil conservador, que exige confirmação: nunca `undefined`,
 * para que nenhum consumidor trate "sem perfil" como "sem ressalva".
 */
const getPerfilItcdUf = (uf, dataFatoGerador) => states_1.LEIS_ITCD[uf] ? perfilDaLei(uf, dataFatoGerador) : {
    baseDeCalculo: 'QUINHAO',
    fonteBaseDeCalculo: exports.CTN_35,
    abateDividas: 'controvertido',
    fonteAbateDividas: 'UF sem lei registrada no PartilhaMais.',
    situacaoTabela: 'EM_REVISAO',
    motivoRevisao: `não há lei registrada para a UF "${uf}"`,
    fonteSituacao: `UF "${uf}" sem lei registrada`,
    tabelaDoacao: 'MESMA_DA_CAUSA_MORTIS',
    vigenciaDesde: '',
};
exports.getPerfilItcdUf = getPerfilItcdUf;
/** A base por quinhão desta UF se apoia só no CTN, sem norma estadual registrada? */
const baseSoPeloCtn = (uf) => (0, exports.getPerfilItcdUf)(uf).fonteBaseDeCalculo === exports.CTN_35;
exports.baseSoPeloCtn = baseSoPeloCtn;
/**
 * Situação da vigência das tabelas registradas em relação à data do fato gerador:
 * VIGENTE, ANTERIOR (antes da primeira tabela — nenhuma se aplica), POSTERIOR (depois do fim da
 * última — a seguinte não está aqui), SEM_DATA (a data não foi informada) ou SEM_REGISTRO (UF
 * sem lei registrada).
 */
const situacaoDaVigencia = (uf, dataFatoGerador) => {
    const { vigenciaDesde: desde, revogadaEm } = (0, exports.getPerfilItcdUf)(uf);
    if (!desde)
        return 'SEM_REGISTRO';
    if (!dataFatoGerador)
        return 'SEM_DATA';
    const data = dataFatoGerador.slice(0, 10);
    if (data < desde)
        return 'ANTERIOR';
    return revogadaEm && data >= revogadaEm ? 'POSTERIOR' : 'VIGENTE';
};
exports.situacaoDaVigencia = situacaoDaVigencia;
/** Nenhuma tabela registrada se aplica à data: o valor é só referência e o cálculo é indeterminado. */
const tabelaForaDaVigencia = (vigencia) => vigencia === 'ANTERIOR' || vigencia === 'POSTERIOR';
exports.tabelaForaDaVigencia = tabelaForaDaVigencia;
/** A minuta precisa de confirmação explícita do advogado para esta UF? (CALC-06) */
const exigeConfirmacaoNaMinuta = (uf, dataFatoGerador) => (0, exports.getPerfilItcdUf)(uf, dataFatoGerador).situacaoTabela === 'EM_REVISAO';
exports.exigeConfirmacaoNaMinuta = exigeConfirmacaoNaMinuta;

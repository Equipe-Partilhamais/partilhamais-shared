"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.estrategiaPorTabela = exports.calcularPelaTabela = exports.ressalvasDoCaso = exports.usaUnidadeFiscal = exports.descreverMetodo = exports.descreverIsencao = exports.descreverFaixas = exports.aliquotaUnica = exports.emFaixas = exports.tabelaNaData = exports.regraDaTabela = void 0;
const formatters_1 = require("../../utils/formatters");
const fiscalUnitsApi_1 = require("../fiscalUnitsApi");
const utils_1 = require("./utils");
const regraDaTabela = (tabela, taxType) => taxType === 'DOACAO' ? tabela.doacao : tabela.causaMortis;
exports.regraDaTabela = regraDaTabela;
/**
 * Data usada quando o caso não informa a do fato gerador: a da última leitura da lei. O motor não
 * consulta o relógio (o mesmo caso tem de dar o mesmo imposto em qualquer dia), e uma tabela já
 * publicada que só começa no futuro não pode ser aplicada a um óbito sem data.
 */
const dataDeReferencia = (tabelas) => tabelas[tabelas.length - 1].consultadaEm;
/**
 * Tabela da data do fato gerador. Data anterior à primeira tabela devolve a primeira;
 * `situacaoDaVigencia` é quem diz que ela não se aplica.
 */
const tabelaNaData = (tabelas, data) => {
    const dia = (data || dataDeReferencia(tabelas)).slice(0, 10);
    return [...tabelas].reverse().find(tabela => tabela.desde <= dia) ?? tabelas[0];
};
exports.tabelaNaData = tabelaNaData;
const percentual = (aliquota) => `${(aliquota * 100).toLocaleString('pt-BR', { maximumFractionDigits: 2 })}%`;
const centavos = (valor) => Math.round(valor * 100);
/** Pares [limite, alíquota], do menor para o maior; o último limite é `Infinity`. */
const emFaixas = (...pares) => pares.map(([ate, aliquota]) => ({ ate, aliquota }));
exports.emFaixas = emFaixas;
/** Alíquota única, sem faixas. */
const aliquotaUnica = (aliquota, artigos) => ({
    metodo: 'FAIXA_A_FAIXA',
    faixas: [{ ate: Infinity, aliquota }],
    artigos,
});
exports.aliquotaUnica = aliquotaUnica;
/** Texto do art. 156, § 2º, da LC 227/2026, que as leis de alíquota sobre o total ainda não seguem. */
const INICIO_LC_227 = '2026-01-14';
const RESSALVA_LC_227 = 'a Lei Complementar federal nº 227/2026, art. 156, § 2º, manda calcular faixa a faixa, e a lei do Estado aplica uma só ' +
    'alíquota sobre o valor inteiro. O cálculo segue a lei do Estado; faixa a faixa, o imposto seria menor.';
/** Quantidade na unidade fiscal da UF. Só o salário mínimo (MA) tem plural; as demais são siglas. */
const naUnidadeFiscal = (quantia, nomeDaUnidade = '') => `${quantia.toLocaleString('pt-BR')} ${nomeDaUnidade === 'salário mínimo' && quantia > 1 ? 'salários mínimos' : nomeDaUnidade}`.trim();
/** Faixas em uma frase, para o fundamento do relatório: "2% até X; 4% até Y; 8% acima". */
const descreverFaixas = (regra, nomeDaUnidade) => {
    const limite = (valor) => (regra.emUnidadeFiscal ? naUnidadeFiscal(valor, nomeDaUnidade) : (0, formatters_1.formatCurrency)(valor));
    if (regra.faixas.length === 1)
        return `Alíquota única de ${percentual(regra.faixas[0].aliquota)}`;
    return regra.faixas
        .map(faixa => {
        if (faixa.ate === Infinity)
            return `${percentual(faixa.aliquota)} acima`;
        const aliquota = faixa.aliquota === 0 ? 'Isento' : percentual(faixa.aliquota);
        return `${aliquota} ${faixa.limiteExclusivo ? 'abaixo de' : 'até'} ${limite(faixa.ate)}`;
    })
        .join('; ');
};
exports.descreverFaixas = descreverFaixas;
const descreverIsencao = (isencao, emUnidadeFiscal, nomeDaUnidade) => {
    const valor = (quantia) => (emUnidadeFiscal ? naUnidadeFiscal(quantia, nomeDaUnidade) : (0, formatters_1.formatCurrency)(quantia));
    const medida = isencao.medidaPor === 'TOTAL' ? 'total transmitido' : 'valor recebido por pessoa';
    if (isencao.efeito === 'SO_ATE_O_LIMITE') {
        return `Isento quando o ${medida} ${isencao.limiteExclusivo ? 'é menor que' : 'não passa de'} ${valor(isencao.limite)} (${isencao.artigo})`;
    }
    const teto = isencao.deduzAte === undefined ? '' : `, enquanto o ${medida} não passa de ${valor(isencao.deduzAte)}`;
    return `Dedução de ${valor(isencao.limite)} da base${teto} (${isencao.artigo})`;
};
exports.descreverIsencao = descreverIsencao;
const descreverMetodo = (regra) => {
    if (regra.faixas.length === 1)
        return '';
    const medida = regra.faixaPor === 'TOTAL' ? ', com a faixa medida pelo total transmitido' : '';
    return regra.metodo === 'FAIXA_A_FAIXA'
        ? `Cálculo faixa a faixa${medida}`
        : `Alíquota da faixa sobre o valor inteiro${medida}`;
};
exports.descreverMetodo = descreverMetodo;
const isencaoEmUnidadeFiscal = (regra) => regra.isencao?.emUnidadeFiscal ?? !!regra.emUnidadeFiscal;
const usaUnidadeFiscal = (regra) => !!regra.emUnidadeFiscal || isencaoEmUnidadeFiscal(regra);
exports.usaUnidadeFiscal = usaUnidadeFiscal;
const fundamentoDaRegra = (tabela, regra, unidade) => [
    `${tabela.norma}, ${regra.artigos}.`,
    `${(0, exports.descreverFaixas)(regra, unidade?.name)}.`,
    (0, exports.descreverMetodo)(regra) && `${(0, exports.descreverMetodo)(regra)}.`,
    regra.aliquotaColateral !== undefined && `Parente colateral: ${percentual(regra.aliquotaColateral)} sobre o valor inteiro.`,
    regra.regraDosMoveis && `Bens móveis: ${(0, exports.descreverFaixas)(regra.regraDosMoveis, unidade?.name).toLowerCase()} (${regra.regraDosMoveis.artigos}).`,
    regra.isencao && `${(0, exports.descreverIsencao)(regra.isencao, isencaoEmUnidadeFiscal(regra), unidade?.name)}.`,
    unidade && `${unidade.name} de R$ ${unidade.value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 5 })}.`,
].filter(Boolean).join(' ');
const PASSO_ABAIXO_DO_LIMITE = 1e-5;
/** Valor na medida das faixas. Quem está no limite exato fica nele: o ponto flutuante da conversão o jogaria na faixa de cima. */
const naMedidaDasFaixas = (valorEmReais, unidade, faixas) => {
    const valor = valorEmReais / unidade;
    return faixas.find(faixa => Math.abs(faixa.ate - valor) < 1e-6)?.ate ?? valor;
};
/** Imposto e memória, em reais, de um beneficiário. */
const aplicarRegra = (regra, base, total, unidade) => {
    const unitInfo = regra.emUnidadeFiscal ? unidade : undefined;
    const emReais = (valor) => valor * (isencaoEmUnidadeFiscal(regra) && unidade ? unidade.value : 1);
    const { isencao } = regra;
    let deducao = 0;
    if (isencao) {
        const medido = isencao.medidaPor === 'TOTAL' ? total : base;
        // Em centavos: a conversão em ponto flutuante tiraria a isenção de quem está no limite exato.
        const cabeEm = (limite) => centavos(medido) <= centavos(emReais(limite));
        const isento = isencao.limiteExclusivo ? centavos(medido) < centavos(emReais(isencao.limite)) : cabeEm(isencao.limite);
        if (isento) {
            return { imposto: 0, memoria: [{ rangeLabel: `Isento — ${isencao.artigo}`, base, rate: 0, tax: 0, isFiscalUnit: false }] };
        }
        if (isencao.efeito === 'DEDUZ_DA_BASE' && (isencao.deduzAte === undefined || cabeEm(isencao.deduzAte))) {
            // Isenção medida pelo total: cada beneficiário deduz a parte proporcional ao que recebe.
            deducao = emReais(isencao.limite) * (isencao.medidaPor === 'TOTAL' && total > 0 ? base / total : 1);
        }
    }
    const tributavel = Math.max(0, base - deducao);
    // Faixa pelo total: calcula-se sobre o total e cada um paga a sua proporção.
    const enquadrado = regra.faixaPor === 'TOTAL' ? Math.max(tributavel, total - (base > 0 ? deducao * (total / base) : 0)) : tributavel;
    const proporcao = enquadrado > 0 ? tributavel / enquadrado : 0;
    const calcular = regra.metodo === 'FAIXA_A_FAIXA' ? utils_1.calculateMarginalTax : utils_1.calculateSimpleProgressiveTax;
    const { totalTax, memory } = calcular(naMedidaDasFaixas(enquadrado, unitInfo?.value ?? 1, regra.faixas), regra.faixas.map(faixa => ({ limit: faixa.limiteExclusivo ? faixa.ate - PASSO_ABAIXO_DO_LIMITE : faixa.ate, rate: faixa.aliquota })), unitInfo);
    const linhas = proporcao === 1
        ? memory
        : memory.map(linha => ({
            ...linha,
            base: linha.base * proporcao,
            tax: linha.tax * proporcao,
            valueInUnits: linha.valueInUnits === undefined ? undefined : linha.valueInUnits * proporcao,
        }));
    const linhaDaDeducao = deducao > 0 && isencao
        ? [{ rangeLabel: `Dedução da isenção — ${isencao.artigo}`, base: Math.min(base, deducao), rate: 0, tax: 0, isFiscalUnit: false }]
        : [];
    return { imposto: totalTax * (unitInfo?.value ?? 1) * proporcao, memoria: [...linhaDaDeducao, ...linhas] };
};
/** Unidade fiscal da data do fato gerador; sem data, a da leitura da lei, marcada como não coberta. */
const unidadeDaRegra = (uf, tabelas, data) => {
    const unidade = fiscalUnitsApi_1.fiscalUnitsApi.getUnit(uf, data || dataDeReferencia(tabelas));
    return unidade && (data ? unidade : { ...unidade, outdated: true });
};
/** Pontos da lei que admitem outra leitura e mudam o imposto deste caso. */
const ressalvasDoCaso = (uf, tabelas, { baseValue, deathDate, taxType, totalTransmitido }, imposto) => {
    const regra = (0, exports.regraDaTabela)((0, exports.tabelaNaData)(tabelas, deathDate), taxType);
    const valorDaUnidade = regra.emUnidadeFiscal ? unidadeDaRegra(uf, tabelas, deathDate)?.value : 1;
    if (!valorDaUnidade || !baseValue)
        return [];
    const valor = centavos(baseValue);
    const total = Math.max(valor, centavos(totalTransmitido ?? baseValue));
    const emCentavos = (limite) => centavos(limite * valorDaUnidade);
    const dia = (deathDate || dataDeReferencia(tabelas)).slice(0, 10);
    const textos = (regra.ressalvas ?? [])
        .filter(({ antesDe }) => antesDe === undefined || dia < antesDe)
        .filter(ressalva => (ressalva.sobreValorIsento ? imposto === 0 : imposto > 0))
        .filter(ressalva => !ressalva.comVariosBeneficiarios || total > valor)
        .filter(({ acimaDe, ate, comVariosBeneficiarios }) => {
        const medido = comVariosBeneficiarios ? total : valor;
        return (acimaDe === undefined || medido > emCentavos(acimaDe)) && (ate === undefined || medido <= emCentavos(ate));
    })
        .map(ressalva => ressalva.texto);
    const ressalvaDoMetodo = regra.ressalvaDoMetodo ?? (dia >= INICIO_LC_227 ? RESSALVA_LC_227 : undefined);
    const passaDaPrimeiraFaixa = valor > emCentavos(regra.faixas[0].ate);
    if (regra.metodo === 'SOBRE_O_TOTAL' && imposto > 0 && passaDaPrimeiraFaixa && ressalvaDoMetodo)
        textos.push(ressalvaDoMetodo);
    return textos;
};
exports.ressalvasDoCaso = ressalvasDoCaso;
/**
 * O índice da data não está na série: ele ainda muda o resultado? Muda sempre que as faixas estão em
 * unidade fiscal; se só a isenção está, muda apenas perto do limite.
 */
const FOLGA_DO_LIMITE_DE_ISENCAO = 2;
const indiceMudaOResultado = (regra, base, total, valorDaUnidade) => {
    if (regra.emUnidadeFiscal || !regra.isencao)
        return true;
    const medido = regra.isencao.medidaPor === 'TOTAL' ? total : base;
    return medido <= regra.isencao.limite * valorDaUnidade * FOLGA_DO_LIMITE_DE_ISENCAO;
};
/** Calcula pela tabela vigente na data do fato gerador. */
const calcularPelaTabela = (uf, tabelas, { baseValue, deathDate, taxType, totalTransmitido, colateral, parcelaDeMoveis = 0 }) => {
    const base = Math.max(0, baseValue || 0);
    const total = Math.max(base, totalTransmitido ?? base);
    const tabela = (0, exports.tabelaNaData)(tabelas, deathDate);
    const regra = (0, exports.regraDaTabela)(tabela, taxType);
    const unidade = ((0, exports.usaUnidadeFiscal)(regra) && unidadeDaRegra(uf, tabelas, deathDate)) || undefined;
    if ((0, exports.usaUnidadeFiscal)(regra) && !unidade) {
        // Sem o valor da unidade não há como achar a faixa. Zero, marcado como indeterminado: qualquer
        // outro número pareceria imposto calculado.
        return {
            taxAmount: 0,
            effectiveRate: 0,
            legalText: fundamentoDaRegra(tabela, regra),
            originalTaxAmount: 0,
            discountValue: 0,
            calculationMemory: [],
            semUnidadeFiscal: true,
        };
    }
    const indiceImporta = !!unidade && (!unidade.outdated || indiceMudaOResultado(regra, base, total, unidade.value));
    const unitInfo = unidade && { name: unidade.name, value: unidade.value, vigenciaInicio: unidade.vigenciaInicio };
    const calcularParte = (regraDaParte, baseDaParte) => aplicarRegra(regraDaParte, baseDaParte, total, unitInfo);
    const baseDeMoveis = regra.regraDosMoveis ? base * Math.min(1, Math.max(0, parcelaDeMoveis)) : 0;
    const partes = baseDeMoveis > 0 && regra.regraDosMoveis
        ? [...(base > baseDeMoveis ? [calcularParte(regra, base - baseDeMoveis)] : []), calcularParte(regra.regraDosMoveis, baseDeMoveis)]
        : [calcularParte(colateral && regra.aliquotaColateral !== undefined ? regraDoColateral(regra, regra.aliquotaColateral) : regra, base)];
    const imposto = partes.reduce((soma, parte) => soma + parte.imposto, 0);
    const conversao = unitInfo && regra.emUnidadeFiscal
        ? [(0, utils_1.buildConversionStep)(`Conversão para ${unitInfo.name}`, base, base / unitInfo.value, unitInfo)]
        : [];
    return {
        taxAmount: imposto,
        effectiveRate: base > 0 ? imposto / base : 0,
        legalText: fundamentoDaRegra(tabela, regra, unidade),
        originalTaxAmount: imposto,
        discountValue: 0,
        calculationMemory: [...conversao, ...partes.flatMap(parte => parte.memoria)],
        ...(unidade && indiceImporta && {
            // Índice de outra competência é estimativa: o valor sai só como referência.
            semUnidadeFiscal: !!deathDate && unidade.outdated,
            fiscalUnitUsed: {
                name: unidade.name,
                value: unidade.value,
                vigenciaInicio: unidade.vigenciaInicio,
                source: unidade.source,
                outdated: unidade.outdated,
                conferida: unidade.conferida,
            },
        }),
    };
};
exports.calcularPelaTabela = calcularPelaTabela;
/** A isenção por valor vale também para o colateral; as faixas, não. */
const regraDoColateral = (regra, aliquota) => ({
    ...regra,
    metodo: 'SOBRE_O_TOTAL',
    faixaPor: 'QUINHAO',
    faixas: [{ ate: Infinity, aliquota }],
});
const estrategiaPorTabela = (uf, tabelas) => ({
    calculate: params => (0, exports.calcularPelaTabela)(uf, tabelas, params),
});
exports.estrategiaPorTabela = estrategiaPorTabela;

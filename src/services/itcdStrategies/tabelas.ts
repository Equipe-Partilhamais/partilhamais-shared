import { ItcdCalculationMemory, UF } from '../../types';
import { formatCurrency } from '../../utils/formatters';
import { FiscalUnit, fiscalUnitsApi } from '../fiscalUnitsApi';
import { ItcdResult, ItcdStrategy, ItcdStrategyParams, ItcdTaxType } from './types';
import { BracketUnitInfo, buildConversionStep, calculateMarginalTax, calculateSimpleProgressiveTax } from './utils';

// TABELAS DE ITCD COMO DADO.
//
// Cada UF era uma função com alíquotas escritas no meio do código, sem data: não havia como dizer
// "até 31/12/2026 vale esta lei, depois vale aquela", e a tela de referência tinha de adivinhar as
// faixas sondando o cálculo. Aqui a UF é uma lista de tabelas, cada uma com vigência, norma, artigo
// e endereço do texto lido; um único calculador aplica todas, e a tela mostra o mesmo dado.

/**
 * FAIXA_A_FAIXA: cada parcela do valor paga a alíquota da sua faixa.
 * SOBRE_O_TOTAL: a alíquota da faixa em que o valor cai incide sobre o valor inteiro.
 * Tabela de uma faixa só (alíquota única) dá o mesmo resultado nos dois métodos.
 */
export type MetodoItcd = 'FAIXA_A_FAIXA' | 'SOBRE_O_TOTAL';

/**
 * QUINHAO: o valor que o beneficiário recebe.
 * TOTAL: a soma do que é transmitido na UF — enquadra a faixa ou a isenção, e o imposto continua
 * sendo cobrado de cada beneficiário na proporção do que recebe.
 */
export type MedidaItcd = 'QUINHAO' | 'TOTAL';

export interface FaixaItcd {
    /** Limite superior da faixa, inclusive, em reais ou na unidade fiscal da UF. */
    ate: number;
    aliquota: number;
    /** O limite pertence à faixa seguinte ("inferior a X"). */
    limiteExclusivo?: boolean;
}

export interface IsencaoPorValorItcd {
    limite: number;
    /** Quem recebe exatamente o limite já paga ("inferior a X"). */
    limiteExclusivo?: boolean;
    /** O limite está em unidade fiscal. Padrão: a mesma medida das faixas da regra. */
    emUnidadeFiscal?: boolean;
    medidaPor: MedidaItcd;
    /**
     * SO_ATE_O_LIMITE: quem passa do limite paga sobre tudo.
     * DEDUZ_DA_BASE: o limite sai da base de todos.
     */
    efeito: 'SO_ATE_O_LIMITE' | 'DEDUZ_DA_BASE';
    /** Valor do quinhão acima do qual a dedução deixa de valer, na mesma unidade do limite. */
    deduzAte?: number;
    artigo: string;
}

export interface RegraItcd {
    metodo: MetodoItcd;
    faixas: FaixaItcd[];
    /** Os limites estão na unidade fiscal da UF (`fiscalUnitsApi`), e não em reais. */
    emUnidadeFiscal?: boolean;
    /** O que enquadra a faixa. Padrão: o quinhão. */
    faixaPor?: MedidaItcd;
    isencao?: IsencaoPorValorItcd;
    /** Alíquota única, sobre o valor inteiro, de quem é parente colateral. */
    aliquotaColateral?: number;
    /** Regra própria dos bens móveis, quando a lei os separa dos imóveis. */
    regraDosMoveis?: RegraItcd;
    /** Pontos em que a lei admite outra leitura e o valor mudaria. Avisa, sem travar. */
    ressalvas?: readonly RessalvaItcd[];
    /** Dúvida sobre faixa a faixa ou valor inteiro que já existia antes da LC 227/2026. */
    ressalvaDoMetodo?: string;
    /** Artigo(s) da tabela, do método e da isenção. */
    artigos: string;
}

/**
 * Ponto da lei a confirmar. Só avisa quando a dúvida muda o imposto do caso. Os limites estão na
 * medida das faixas e olham o valor recebido ou, com `comVariosBeneficiarios`, o total transmitido.
 */
export interface RessalvaItcd {
    texto: string;
    acimaDe?: number;
    ate?: number;
    /** Fim da dúvida (AAAA-MM-DD), exclusive: ela só existe para fatos geradores anteriores. */
    antesDe?: string;
    /** As leituras só divergem quando há mais de um beneficiário. */
    comVariosBeneficiarios?: boolean;
    /** A dúvida é sobre a própria isenção: vale quando o imposto deu zero, e não quando há imposto. */
    sobreValorIsento?: boolean;
}

export interface DividasItcd {
    /** A lei manda abater as dívidas da base (true), proíbe (false) ou não resolve ('controvertido'). */
    abate: true | false | 'controvertido';
    fonte: string;
}

export interface TabelaItcd {
    /** Início dos efeitos (AAAA-MM-DD), inclusive. */
    desde: string;
    /** Fim dos efeitos (AAAA-MM-DD), exclusive. Só na última tabela conhecida da UF, quando já se sabe que ela caducou. */
    ate?: string;
    /** Lei e redação aplicadas. */
    norma: string;
    /** Endereço do texto lido. */
    url: string;
    /** OFICIAL: site do Estado. SECUNDARIA: o texto oficial não abriu e a lei foi lida em repositório privado. */
    fonte: 'OFICIAL' | 'SECUNDARIA';
    /** Data da leitura (AAAA-MM-DD). */
    consultadaEm: string;
    causaMortis: RegraItcd;
    doacao: RegraItcd;
    /** Regra de dívidas deste período, quando difere da regra da UF. */
    dividas?: DividasItcd;
    /** Motivo que impede tratar o valor como o da lei neste período. Trava a minuta. */
    emRevisao?: string;
}

/** O que o PartilhaMais registra da lei de uma UF (`states/XX.ts`). */
export interface LeiItcdUf {
    /** Da mais antiga para a mais nova; cada uma vale até o início da seguinte. */
    tabelas: readonly TabelaItcd[];
    dividas: DividasItcd;
    /** Artigo estadual que cobra o imposto sobre o quinhão, quando a lei o diz (o CTN vale para todas). */
    fonteQuinhao?: string;
    /** O que a lei prevê e o cálculo não aplica, por depender de dado que o caso não tem. */
    naoAplicado?: readonly string[];
}

export const regraDaTabela = (tabela: TabelaItcd, taxType: ItcdTaxType): RegraItcd =>
    taxType === 'DOACAO' ? tabela.doacao : tabela.causaMortis;

/**
 * Data usada quando o caso não informa a do fato gerador: a da última leitura da lei. O motor não
 * consulta o relógio (o mesmo caso tem de dar o mesmo imposto em qualquer dia), e uma tabela já
 * publicada que só começa no futuro não pode ser aplicada a um óbito sem data.
 */
const dataDeReferencia = (tabelas: readonly TabelaItcd[]): string => tabelas[tabelas.length - 1].consultadaEm;

/**
 * Tabela da data do fato gerador. Data anterior à primeira tabela devolve a primeira;
 * `situacaoDaVigencia` é quem diz que ela não se aplica.
 */
export const tabelaNaData = (tabelas: readonly TabelaItcd[], data?: string): TabelaItcd => {
    const dia = (data || dataDeReferencia(tabelas)).slice(0, 10);
    return [...tabelas].reverse().find(tabela => tabela.desde <= dia) ?? tabelas[0];
};

const percentual = (aliquota: number): string =>
    `${(aliquota * 100).toLocaleString('pt-BR', { maximumFractionDigits: 2 })}%`;

const centavos = (valor: number): number => Math.round(valor * 100);

/** Pares [limite, alíquota], do menor para o maior; o último limite é `Infinity`. */
export const emFaixas = (...pares: ReadonlyArray<readonly [ate: number, aliquota: number]>): FaixaItcd[] =>
    pares.map(([ate, aliquota]) => ({ ate, aliquota }));

/** Alíquota única, sem faixas. */
export const aliquotaUnica = (aliquota: number, artigos: string): RegraItcd => ({
    metodo: 'FAIXA_A_FAIXA',
    faixas: [{ ate: Infinity, aliquota }],
    artigos,
});

/** Texto do art. 156, § 2º, da LC 227/2026, que as leis de alíquota sobre o total ainda não seguem. */
const INICIO_LC_227 = '2026-01-14';
const RESSALVA_LC_227 =
    'a Lei Complementar federal nº 227/2026, art. 156, § 2º, manda calcular faixa a faixa, e a lei do Estado aplica uma só ' +
    'alíquota sobre o valor inteiro. O cálculo segue a lei do Estado; faixa a faixa, o imposto seria menor.';

/** Quantidade na unidade fiscal da UF. Só o salário mínimo (MA) tem plural; as demais são siglas. */
const naUnidadeFiscal = (quantia: number, nomeDaUnidade = ''): string =>
    `${quantia.toLocaleString('pt-BR')} ${nomeDaUnidade === 'salário mínimo' && quantia > 1 ? 'salários mínimos' : nomeDaUnidade}`.trim();

/** Faixas em uma frase, para o fundamento do relatório: "2% até X; 4% até Y; 8% acima". */
export const descreverFaixas = (regra: RegraItcd, nomeDaUnidade?: string): string => {
    const limite = (valor: number) => (regra.emUnidadeFiscal ? naUnidadeFiscal(valor, nomeDaUnidade) : formatCurrency(valor));
    if (regra.faixas.length === 1) return `Alíquota única de ${percentual(regra.faixas[0].aliquota)}`;
    return regra.faixas
        .map(faixa => {
            if (faixa.ate === Infinity) return `${percentual(faixa.aliquota)} acima`;
            const aliquota = faixa.aliquota === 0 ? 'Isento' : percentual(faixa.aliquota);
            return `${aliquota} ${faixa.limiteExclusivo ? 'abaixo de' : 'até'} ${limite(faixa.ate)}`;
        })
        .join('; ');
};

export const descreverIsencao = (isencao: IsencaoPorValorItcd, emUnidadeFiscal: boolean, nomeDaUnidade?: string): string => {
    const valor = (quantia: number) => (emUnidadeFiscal ? naUnidadeFiscal(quantia, nomeDaUnidade) : formatCurrency(quantia));
    const medida = isencao.medidaPor === 'TOTAL' ? 'total transmitido' : 'valor recebido por pessoa';
    if (isencao.efeito === 'SO_ATE_O_LIMITE') {
        return `Isento quando o ${medida} ${isencao.limiteExclusivo ? 'é menor que' : 'não passa de'} ${valor(isencao.limite)} (${isencao.artigo})`;
    }
    const teto = isencao.deduzAte === undefined ? '' : `, enquanto o ${medida} não passa de ${valor(isencao.deduzAte)}`;
    return `Dedução de ${valor(isencao.limite)} da base${teto} (${isencao.artigo})`;
};

export const descreverMetodo = (regra: RegraItcd): string => {
    if (regra.faixas.length === 1) return '';
    const medida = regra.faixaPor === 'TOTAL' ? ', com a faixa medida pelo total transmitido' : '';
    return regra.metodo === 'FAIXA_A_FAIXA'
        ? `Cálculo faixa a faixa${medida}`
        : `Alíquota da faixa sobre o valor inteiro${medida}`;
};

const isencaoEmUnidadeFiscal = (regra: RegraItcd): boolean => regra.isencao?.emUnidadeFiscal ?? !!regra.emUnidadeFiscal;

export const usaUnidadeFiscal = (regra: RegraItcd): boolean => !!regra.emUnidadeFiscal || isencaoEmUnidadeFiscal(regra);

const fundamentoDaRegra = (tabela: TabelaItcd, regra: RegraItcd, unidade?: FiscalUnit): string =>
    [
        `${tabela.norma}, ${regra.artigos}.`,
        `${descreverFaixas(regra, unidade?.name)}.`,
        descreverMetodo(regra) && `${descreverMetodo(regra)}.`,
        regra.aliquotaColateral !== undefined && `Parente colateral: ${percentual(regra.aliquotaColateral)} sobre o valor inteiro.`,
        regra.regraDosMoveis && `Bens móveis: ${descreverFaixas(regra.regraDosMoveis, unidade?.name).toLowerCase()} (${regra.regraDosMoveis.artigos}).`,
        regra.isencao && `${descreverIsencao(regra.isencao, isencaoEmUnidadeFiscal(regra), unidade?.name)}.`,
        unidade && `${unidade.name} de R$ ${unidade.value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 5 })}.`,
    ].filter(Boolean).join(' ');

const PASSO_ABAIXO_DO_LIMITE = 1e-5;

/** Valor na medida das faixas. Quem está no limite exato fica nele: o ponto flutuante da conversão o jogaria na faixa de cima. */
const naMedidaDasFaixas = (valorEmReais: number, unidade: number, faixas: readonly FaixaItcd[]): number => {
    const valor = valorEmReais / unidade;
    return faixas.find(faixa => Math.abs(faixa.ate - valor) < 1e-6)?.ate ?? valor;
};

/** Imposto e memória, em reais, de um beneficiário. */
const aplicarRegra = (
    regra: RegraItcd,
    base: number,
    total: number,
    unidade?: BracketUnitInfo
): { imposto: number; memoria: ItcdCalculationMemory[] } => {
    const unitInfo = regra.emUnidadeFiscal ? unidade : undefined;
    const emReais = (valor: number) => valor * (isencaoEmUnidadeFiscal(regra) && unidade ? unidade.value : 1);
    const { isencao } = regra;
    let deducao = 0;

    if (isencao) {
        const medido = isencao.medidaPor === 'TOTAL' ? total : base;
        // Em centavos: a conversão em ponto flutuante tiraria a isenção de quem está no limite exato.
        const cabeEm = (limite: number) => centavos(medido) <= centavos(emReais(limite));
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

    const calcular = regra.metodo === 'FAIXA_A_FAIXA' ? calculateMarginalTax : calculateSimpleProgressiveTax;
    const { totalTax, memory } = calcular(
        naMedidaDasFaixas(enquadrado, unitInfo?.value ?? 1, regra.faixas),
        regra.faixas.map(faixa => ({ limit: faixa.limiteExclusivo ? faixa.ate - PASSO_ABAIXO_DO_LIMITE : faixa.ate, rate: faixa.aliquota })),
        unitInfo
    );

    const linhas = proporcao === 1
        ? memory
        : memory.map(linha => ({
              ...linha,
              base: linha.base * proporcao,
              tax: linha.tax * proporcao,
              valueInUnits: linha.valueInUnits === undefined ? undefined : linha.valueInUnits * proporcao,
          }));
    const linhaDaDeducao: ItcdCalculationMemory[] = deducao > 0 && isencao
        ? [{ rangeLabel: `Dedução da isenção — ${isencao.artigo}`, base: Math.min(base, deducao), rate: 0, tax: 0, isFiscalUnit: false }]
        : [];

    return { imposto: totalTax * (unitInfo?.value ?? 1) * proporcao, memoria: [...linhaDaDeducao, ...linhas] };
};

/** Unidade fiscal da data do fato gerador; sem data, a da leitura da lei, marcada como não coberta. */
const unidadeDaRegra = (uf: UF, tabelas: readonly TabelaItcd[], data?: string): FiscalUnit | null => {
    const unidade = fiscalUnitsApi.getUnit(uf, data || dataDeReferencia(tabelas));
    return unidade && (data ? unidade : { ...unidade, outdated: true });
};

/** Pontos da lei que admitem outra leitura e mudam o imposto deste caso. */
export const ressalvasDoCaso = (
    uf: UF,
    tabelas: readonly TabelaItcd[],
    { baseValue, deathDate, taxType, totalTransmitido }: ItcdStrategyParams,
    imposto: number
): string[] => {
    const regra = regraDaTabela(tabelaNaData(tabelas, deathDate), taxType);
    const valorDaUnidade = regra.emUnidadeFiscal ? unidadeDaRegra(uf, tabelas, deathDate)?.value : 1;
    if (!valorDaUnidade || !baseValue) return [];

    const valor = centavos(baseValue);
    const total = Math.max(valor, centavos(totalTransmitido ?? baseValue));
    const emCentavos = (limite: number) => centavos(limite * valorDaUnidade);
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
    if (regra.metodo === 'SOBRE_O_TOTAL' && imposto > 0 && passaDaPrimeiraFaixa && ressalvaDoMetodo) textos.push(ressalvaDoMetodo);
    return textos;
};

/**
 * O índice da data não está na série: ele ainda muda o resultado? Muda sempre que as faixas estão em
 * unidade fiscal; se só a isenção está, muda apenas perto do limite.
 */
const FOLGA_DO_LIMITE_DE_ISENCAO = 2;
const indiceMudaOResultado = (regra: RegraItcd, base: number, total: number, valorDaUnidade: number): boolean => {
    if (regra.emUnidadeFiscal || !regra.isencao) return true;
    const medido = regra.isencao.medidaPor === 'TOTAL' ? total : base;
    return medido <= regra.isencao.limite * valorDaUnidade * FOLGA_DO_LIMITE_DE_ISENCAO;
};

/** Calcula pela tabela vigente na data do fato gerador. */
export const calcularPelaTabela = (
    uf: UF,
    tabelas: readonly TabelaItcd[],
    { baseValue, deathDate, taxType, totalTransmitido, colateral, parcelaDeMoveis = 0 }: ItcdStrategyParams
): ItcdResult => {
    const base = Math.max(0, baseValue || 0);
    const total = Math.max(base, totalTransmitido ?? base);
    const tabela = tabelaNaData(tabelas, deathDate);
    const regra = regraDaTabela(tabela, taxType);

    const unidade = (usaUnidadeFiscal(regra) && unidadeDaRegra(uf, tabelas, deathDate)) || undefined;
    if (usaUnidadeFiscal(regra) && !unidade) {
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

    const calcularParte = (regraDaParte: RegraItcd, baseDaParte: number) => aplicarRegra(regraDaParte, baseDaParte, total, unitInfo);
    const baseDeMoveis = regra.regraDosMoveis ? base * Math.min(1, Math.max(0, parcelaDeMoveis)) : 0;
    const partes = baseDeMoveis > 0 && regra.regraDosMoveis
        ? [...(base > baseDeMoveis ? [calcularParte(regra, base - baseDeMoveis)] : []), calcularParte(regra.regraDosMoveis, baseDeMoveis)]
        : [calcularParte(colateral && regra.aliquotaColateral !== undefined ? regraDoColateral(regra, regra.aliquotaColateral) : regra, base)];

    const imposto = partes.reduce((soma, parte) => soma + parte.imposto, 0);
    const conversao = unitInfo && regra.emUnidadeFiscal
        ? [buildConversionStep(`Conversão para ${unitInfo.name}`, base, base / unitInfo.value, unitInfo)]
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

/** A isenção por valor vale também para o colateral; as faixas, não. */
const regraDoColateral = (regra: RegraItcd, aliquota: number): RegraItcd => ({
    ...regra,
    metodo: 'SOBRE_O_TOTAL',
    faixaPor: 'QUINHAO',
    faixas: [{ ate: Infinity, aliquota }],
});

export const estrategiaPorTabela = (uf: UF, tabelas: readonly TabelaItcd[]): ItcdStrategy => ({
    calculate: params => calcularPelaTabela(uf, tabelas, params),
});

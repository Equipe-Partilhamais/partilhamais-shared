import { ItcdCalculationMemory } from '../../../types';
import { formatCurrency } from '../../../utils/formatters';
import { fiscalUnitsApi } from '../../fiscalUnitsApi';
import { aliquotaUnica, calcularPelaTabela, DividasItcd, emFaixas, LeiItcdUf, RegraItcd } from '../tabelas';
import { ItcdResult, ItcdStrategyParams } from '../types';
import { buildConversionStep } from '../utils';
import { avisoDescontoSemDataDoObito } from '../warnings';

const LEI_12426 = {
    norma: 'Lei/MG nº 12.426/1996',
    url: 'https://www.fazenda.mg.gov.br/empresas/legislacao_tributaria/leis/l12426_1996.html',
    fonte: 'OFICIAL',
    consultadaEm: '2026-12-31',
} as const;

const LEI_14941 = {
    url: 'https://www.fazenda.mg.gov.br/empresas/legislacao_tributaria/leis/l14941_2003.html',
    fonte: 'OFICIAL',
    consultadaEm: '2026-12-30',
} as const;

const DIVIDAS_ATE_2003: DividasItcd = {
    abate: 'controvertido',
    fonte: 'A Lei/MG nº 12.426/1996 e o Decreto/MG nº 38.639/1997 não tratam das dívidas do falecido',
};

const DIVIDAS_DE_2004_A_2007: DividasItcd = {
    abate: 'controvertido',
    fonte:
        'A Lei/MG nº 14.941/2003 não trata das dívidas; desde 04/03/2005, o Decreto/MG nº 43.981/2005, art. 11, § 4º, redação original, ' +
        'só tirava da base as "declaradas habilitadas pelo juiz"',
};

const heranca2004: RegraItcd = {
    metodo: 'SOBRE_O_TOTAL',
    emUnidadeFiscal: true,
    faixas: emFaixas([90_000, 0.03], [450_000, 0.04], [900_000, 0.05], [Infinity, 0.06]),
    // A SEF/MG confirma: "o valor total dos bens, independentemente da quantidade de herdeiros" (Orientação DOLT/SUTRI nº 002/2006, questão 35).
    faixaPor: 'TOTAL',
    ressalvas: [
        {
            ate: 900_000,
            texto:
                'até 27/03/2008 a faixa considerava todos os bens transmitidos, inclusive os isentos e os situados em outros Estados. ' +
                'O cálculo mede só o que é tributado em MG; havendo outros bens, a alíquota pode ser maior.',
        },
    ],
    artigos: 'art. 10, I',
};

const doacao2006: RegraItcd = {
    metodo: 'SOBRE_O_TOTAL',
    emUnidadeFiscal: true,
    faixas: emFaixas([90_000, 0.02], [Infinity, 0.04]),
    isencao: { limite: 10_000, medidaPor: 'QUINHAO', efeito: 'SO_ATE_O_LIMITE', artigo: 'art. 3º, II, "a"' },
    artigos: 'art. 10, II',
};

/** Até 2005 o limite valia "independentemente da quantidade de donatários" (Decreto nº 43.981/2005, art. 6º, II, "a", redação original). */
const doacao2004: RegraItcd = {
    ...doacao2006,
    isencao: { limite: 10_000, medidaPor: 'TOTAL', efeito: 'SO_ATE_O_LIMITE', artigo: 'art. 3º, II, "a"' },
};

export const MG: LeiItcdUf = {
    tabelas: [
        {
            ...LEI_12426,
            // Publicada em 28/12/1996: o aumento só alcança o exercício seguinte.
            desde: '1997-01-01',
            causaMortis: {
                metodo: 'FAIXA_A_FAIXA',
                emUnidadeFiscal: true,
                faixas: emFaixas(
                    [20_000, 0.01], [40_000, 0.015], [80_000, 0.02], [160_000, 0.03],
                    [350_000, 0.04], [650_000, 0.05], [1_000_000, 0.06], [Infinity, 0.07]
                ),
                isencao: { limite: 25_000, medidaPor: 'TOTAL', efeito: 'SO_ATE_O_LIMITE', artigo: 'art. 3º, V' },
                ressalvas: [
                    {
                        comVariosBeneficiarios: true,
                        acimaDe: 20_000,
                        texto:
                            'o art. 5º manda decompor em faixas "o valor total dos bens", e a Tabela A diz que o imposto é "incidente nos quinhões". ' +
                            'O cálculo mede as faixas pelo quinhão; medidas pelo total da herança, o imposto seria maior.',
                    },
                    {
                        sobreValorIsento: true,
                        texto:
                            'a isenção do art. 3º, V, fala em bens "de herança ou do monte-mor" de até 25.000 UFIR. O cálculo mede só a herança; ' +
                            'se a meação entrar na conta, o limite pode ser ultrapassado.',
                    },
                ],
                artigos: 'art. 5º e Tabela A',
            },
            doacao: {
                metodo: 'FAIXA_A_FAIXA',
                emUnidadeFiscal: true,
                faixas: emFaixas([10_000, 0.015], [20_000, 0.02], [40_000, 0.03], [100_000, 0.04], [Infinity, 0.05]),
                isencao: { limite: 10_000, medidaPor: 'QUINHAO', efeito: 'SO_ATE_O_LIMITE', artigo: 'art. 3º, IV' },
                artigos: 'art. 6º e Tabela B',
            },
            dividas: DIVIDAS_ATE_2003,
        },
        {
            ...LEI_14941,
            desde: '2004-01-01',
            norma: 'Lei/MG nº 14.941/2003, redação original',
            causaMortis: heranca2004,
            doacao: doacao2004,
            dividas: DIVIDAS_DE_2004_A_2007,
        },
        {
            ...LEI_14941,
            desde: '2006-01-01',
            norma: 'Lei/MG nº 14.941/2003, redação da Lei nº 15.958/2005',
            causaMortis: heranca2004,
            doacao: doacao2006,
            dividas: DIVIDAS_DE_2004_A_2007,
        },
        {
            // A base mudou já na publicação da Lei nº 17.272; a alíquota, noventa dias depois.
            ...LEI_14941,
            desde: '2007-12-29',
            norma: 'Lei/MG nº 14.941/2003, redação da Lei nº 17.272/2007, com as alíquotas anteriores',
            causaMortis: heranca2004,
            doacao: doacao2006,
        },
        {
            ...LEI_14941,
            desde: '2008-03-28',
            norma: 'Lei/MG nº 14.941/2003, redação da Lei nº 17.272/2007',
            causaMortis: aliquotaUnica(0.05, 'art. 10'),
            doacao: {
                ...aliquotaUnica(0.05, 'art. 10'),
                isencao: { limite: 10_000, emUnidadeFiscal: true, medidaPor: 'QUINHAO', efeito: 'SO_ATE_O_LIMITE', artigo: 'art. 3º, II, "a"' },
            },
        },
    ],
    dividas: { abate: true, fonte: 'Decreto/MG nº 43.981/2005, art. 11, § 4º' },
    fonteQuinhao: 'Lei/MG nº 14.941/2003, art. 4º, § 4º, I',
    naoAplicado: [
        'Desconto de 15% na herança, no pagamento e na declaração em até 90 dias do óbito: sai como projeção (Decreto nº 43.981/2005, art. 23).',
        'Isenção do único imóvel residencial de até 40.000 UFEMG (art. 3º, I, "a" e "b").',
        'Soma das doações ao mesmo donatário em três anos civis (art. 11).',
        'Até 28/12/2007, isenções do imóvel com outros limites (Lei nº 12.426/1996, art. 3º, I, II e § 1º; Lei nº 14.941/2003, art. 3º, I, redação original).',
    ],
};

/** Doação até este valor, em UFEMG, tem metade do imposto. */
const LIMITE_DESCONTO_DOACAO = 90_000;
const DESCONTO_DOACAO = 0.5;
/** Início do art. 23-A do RITCD: antes disso não havia desconto na doação. */
const INICIO_DESCONTO_DOACAO = '2008-03-28';

interface DescontoPorPrazo {
    dias: number;
    desconto: number;
}

/** Descontos da herança conforme a data do óbito, cada período até o início do seguinte. */
const DESCONTOS_DA_HERANCA: ReadonlyArray<{ desde: string; exigeDeclaracao?: boolean; prazos: readonly DescontoPorPrazo[] }> = [
    {
        // Lei nº 12.426/1996, art. 5º, § 2º: coeficientes de 0,75 a 0,90 sobre as alíquotas.
        desde: '1997-01-01',
        prazos: [{ dias: 90, desconto: 0.25 }, { dias: 120, desconto: 0.2 }, { dias: 150, desconto: 0.15 }, { dias: 180, desconto: 0.1 }],
    },
    // A Lei nº 14.941/2003 só autorizou o desconto, e o regulamento (art. 45) o deu aos óbitos posteriores à sua publicação.
    { desde: '2004-01-01', prazos: [] },
    {
        // Decreto nº 43.981/2005, art. 23, redação original.
        desde: '2005-03-04',
        exigeDeclaracao: true,
        prazos: [{ dias: 30, desconto: 0.2 }, { dias: 60, desconto: 0.15 }, { dias: 90, desconto: 0.1 }],
    },
    // Decreto nº 43.981/2005, art. 23, redação do Decreto nº 45.115/2009.
    { desde: '2009-06-18', exigeDeclaracao: true, prazos: [{ dias: 90, desconto: 0.15 }] },
];
const PRAZO_DA_DECLARACAO_DIAS = 90;
const MS_POR_DIA = 24 * 60 * 60 * 1000;

// Datas do caso são lidas em UTC puro e nunca comparadas com o relógio: o mesmo inventário
// tem de dar o mesmo imposto no navegador (BRT) e no servidor (UTC). Com `new Date(y, m-1, d)`
// mais `new Date()` o desconto de 15% mudava conforme o fuso e a hora da consulta.
const parseDataDoCaso = (isoDate: string): Date | null => {
    const partes = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoDate);
    if (!partes) return null;

    const [, ano, mes, dia] = partes;
    const data = new Date(Date.UTC(Number(ano), Number(mes) - 1, Number(dia)));
    // O construtor normaliza data inexistente (31/02 vira 03/03) em silêncio.
    return data.getUTCMonth() === Number(mes) - 1 && data.getUTCDate() === Number(dia) ? data : null;
};

const somaDias = (data: Date, dias: number): Date => new Date(data.getTime() + dias * MS_POR_DIA);

// Formatação própria em vez de toLocaleDateString('pt-BR'): o Node pode rodar sem o locale
// pt-BR e imprimir a data no formato americano no documento entregue ao cliente.
const formataDataBR = (data: Date): string =>
    `${String(data.getUTCDate()).padStart(2, '0')}/${String(data.getUTCMonth() + 1).padStart(2, '0')}/${data.getUTCFullYear()}`;

const comDescontoDaDoacao = (resultado: ItcdResult, base: number, dataDoacao?: string): ItcdResult => {
    const ufemg = fiscalUnitsApi.getUnit('MG', dataDoacao || MG.tabelas[MG.tabelas.length - 1].consultadaEm)!;
    const baseEmUfemg = base / ufemg.value;
    const imposto = resultado.taxAmount;
    const temDesconto = imposto > 0 && baseEmUfemg <= LIMITE_DESCONTO_DOACAO;
    const desconto = temDesconto ? imposto * DESCONTO_DOACAO : 0;

    // A conversão não gera imposto: o valor em UFEMG vai em `valueInUnits`, senão a soma da memória
    // não fecha com o total devido.
    const memoria: ItcdCalculationMemory[] = [
        buildConversionStep(`Valor em ${ufemg.name} (limite do desconto: 90.000)`, base, baseEmUfemg, ufemg),
        ...(resultado.calculationMemory ?? []),
    ];
    if (temDesconto) {
        memoria.push({ rangeLabel: 'Desconto de 50%', base: imposto, rate: DESCONTO_DOACAO, tax: -desconto, isFiscalUnit: false });
    }

    return {
        ...resultado,
        taxAmount: imposto - desconto,
        effectiveRate: base > 0 ? (imposto - desconto) / base : 0,
        discountValue: desconto,
        discountApplied: temDesconto ? 'Desconto de 50% na doação de até 90.000 UFEMG paga antes da ação fiscal (Decreto/MG nº 43.981/2005, art. 23-A)' : '',
        calculationMemory: memoria,
        fiscalUnitUsed: {
            name: ufemg.name,
            value: ufemg.value,
            vigenciaInicio: ufemg.vigenciaInicio,
            source: ufemg.source,
            outdated: dataDoacao ? ufemg.outdated : true,
            conferida: ufemg.conferida,
        },
    };
};

/**
 * O desconto da herança depende da data de RECOLHIMENTO, que o inventário não guarda. O imposto sai
 * cheio e o benefício vai como projeção: aplicá-lo seria supor um pagamento que ninguém declarou.
 */
const projecaoDoDescontoPorPrazo = (imposto: number, dataObito?: string): string | undefined => {
    const obito = dataObito ? parseDataDoCaso(dataObito) : null;
    if (!dataObito || !obito) return avisoDescontoSemDataDoObito();

    const regra = [...DESCONTOS_DA_HERANCA].reverse().find(({ desde }) => desde <= dataObito.slice(0, 10));
    if (!regra || regra.prazos.length === 0) return undefined;

    const comDesconto = (desconto: number) => formatCurrency(imposto - imposto * desconto);
    // "Desconto não calculado" é o marcador que classifica a ressalva como PRAZO em warnings.ts.
    if (regra.prazos.length === 1) {
        const [{ dias, desconto }] = regra.prazos;
        return (
            `Desconto não calculado: os ${desconto * 100}% por pagamento e entrega da declaração em até ${dias} dias ` +
            `do óbito dependem de datas que não constam do caso. Se os dois ocorrerem até ` +
            `${formataDataBR(somaDias(obito, dias))}, o imposto cai de ${formatCurrency(imposto)} para ` +
            `${comDesconto(desconto)} (economia de ${formatCurrency(imposto * desconto)}).`
        );
    }
    const opcoes = regra.prazos.map(
        ({ dias, desconto }) => `até ${formataDataBR(somaDias(obito, dias))}, ${comDesconto(desconto)} (${Math.round(desconto * 100)}%)`
    );
    const declaracao = regra.exigeDeclaracao
        ? ` A declaração de bens tem de ser entregue até ${formataDataBR(somaDias(obito, PRAZO_DA_DECLARACAO_DIAS))}.`
        : '';
    return (
        `Desconto não calculado: depende da data do pagamento integral, que não consta do caso. O imposto de ${formatCurrency(imposto)} ` +
        `cai conforme o pagamento: ${opcoes.join('; ')}.${declaracao}`
    );
};

export const calcularMG = (parametros: ItcdStrategyParams): ItcdResult => {
    const resultado = calcularPelaTabela('MG', MG.tabelas, parametros);
    const { taxType, deathDate, baseValue, settings } = parametros;
    if (taxType === 'DOACAO') {
        const descontoEmVigor = !deathDate || deathDate.slice(0, 10) >= INICIO_DESCONTO_DOACAO;
        return descontoEmVigor ? comDescontoDaDoacao(resultado, Math.max(0, baseValue || 0), deathDate) : resultado;
    }
    if (!settings?.applyInventoryDiscount) return resultado;
    return { ...resultado, warningMessage: projecaoDoDescontoPorPrazo(resultado.taxAmount, deathDate) };
};

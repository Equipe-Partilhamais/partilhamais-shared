import { ItcdCalculationMemory } from '../../../types';
import { formatCurrency } from '../../../utils/formatters';
import { fiscalUnitsApi } from '../../fiscalUnitsApi';
import { aliquotaUnica, calcularPelaTabela, LeiItcdUf } from '../tabelas';
import { ItcdResult, ItcdStrategyParams } from '../types';
import { buildConversionStep } from '../utils';
import { avisoDescontoSemDataDoObito } from '../warnings';

export const MG: LeiItcdUf = {
    tabelas: [
        {
            desde: '2008-03-28',
            norma: 'Lei/MG nº 14.941/2003, redação da Lei nº 17.272/2007',
            url: 'https://www.fazenda.mg.gov.br/empresas/legislacao_tributaria/leis/l14941_2003.html',
            fonte: 'OFICIAL',
            consultadaEm: '2026-12-30',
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
    ],
};

/** Doação até este valor, em UFEMG, tem metade do imposto. */
const LIMITE_DESCONTO_DOACAO = 90_000;
const DESCONTO_DOACAO = 0.5;
const PRAZO_DESCONTO_DIAS = 90;
const ALIQUOTA_DESCONTO = 0.15;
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
const projecaoDoDescontoPorPrazo = (imposto: number, dataObito?: string): string => {
    const obito = dataObito ? parseDataDoCaso(dataObito) : null;
    if (!obito) return avisoDescontoSemDataDoObito();
    const economia = imposto * ALIQUOTA_DESCONTO;
    // "Desconto não calculado" é o marcador que classifica a ressalva como PRAZO em warnings.ts.
    return (
        `Desconto não calculado: os ${ALIQUOTA_DESCONTO * 100}% por pagamento e entrega da declaração em até ${PRAZO_DESCONTO_DIAS} dias ` +
        `do óbito dependem de datas que não constam do caso. Se os dois ocorrerem até ` +
        `${formataDataBR(somaDias(obito, PRAZO_DESCONTO_DIAS))}, o imposto cai de ${formatCurrency(imposto)} para ` +
        `${formatCurrency(imposto - economia)} (economia de ${formatCurrency(economia)}).`
    );
};

export const calcularMG = (parametros: ItcdStrategyParams): ItcdResult => {
    const resultado = calcularPelaTabela('MG', MG.tabelas, parametros);
    if (parametros.taxType === 'DOACAO') {
        return comDescontoDaDoacao(resultado, Math.max(0, parametros.baseValue || 0), parametros.deathDate);
    }
    if (!parametros.settings?.applyInventoryDiscount) return resultado;
    return { ...resultado, warningMessage: projecaoDoDescontoPorPrazo(resultado.taxAmount, parametros.deathDate) };
};

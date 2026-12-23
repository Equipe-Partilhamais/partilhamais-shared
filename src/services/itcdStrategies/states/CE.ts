import { ItcdStrategy, ItcdStrategyParams, ItcdResult } from '../types';
import { calculateMarginalTax, buildConversionStep } from '../utils';
import { avisoIsencaoComDuasLeituras } from '../warnings';
import { fiscalUnitsApi } from '../../fiscalUnitsApi';

// Lei/CE nº 15.812, de 20/07/2015 (em vigor desde 01/01/2016), arts. 8º, I, "a", 16 e 17, e
// Decreto/CE nº 32.082/2016, arts. 15, 27 e 28. Textos conferidos em 23/12/2026 no LegisWeb
// (https://www.legisweb.com.br/legislacao/?id=287406 e ?id=331598); as faixas, também nas
// perguntas frequentes da SEFAZ-CE
// (https://servicos.sefaz.ce.gov.br/internet/ITCD/gerados/perguntas_mais_frequentes.asp).
//
// O código citava a Lei nº 12.670/1996, que é a do ICMS cearense, com faixas de 2.500, 5.000 e
// 10.000 UFIRCE e a alíquota final sobre o TOTAL. Dois quinhões de R$ 150.000 pagavam
// R$ 24.000,00 contra R$ 10.441,54 da lei.
//
// O método é MARGINAL por determinação expressa do art. 17: "decomposição em faixas", com a
// respectiva alíquota em cada uma. A base é o quinhão: a SEFAZ-CE exige uma guia por herdeiro,
// com o quinhão ideal de cada um.
//
// ISENÇÃO — decisão registrada: o quinhão de até 7.000 UFIRCE não paga; acima disso as faixas
// incidem sobre o quinhão inteiro. O art. 8º, § 1º, manda deduzir da base "o valor alcançado
// pela isenção", e há quem leia aí uma dedução de 7.000 UFIRCE em TODO quinhão. Seguimos o
// exemplo do material de educação fiscal do governo do Ceará (15.000 UFIRCE: 2% sobre 10.000 e
// 4% sobre 5.000, sem dedução), e o resultado avisa que a outra leitura existe.
const LIMITE_DE_ISENCAO = 7_000; // UFIRCE por quinhão ou legado — art. 8º, I, "a"

const FAIXAS_CAUSA_MORTIS = [
    { limit: 10_000, rate: 0.02 },   // art. 16, I, "a"
    { limit: 20_000, rate: 0.04 },   // "b"
    { limit: 40_000, rate: 0.06 },   // "c"
    { limit: Infinity, rate: 0.08 }, // "d"
];

// A isenção por valor é só da causa mortis. Na lei, os algarismos (150.000) divergem do extenso
// ("cem mil"/"cinquenta mil"); o Decreto nº 32.082/2016, art. 27, II, confirma os algarismos.
const FAIXAS_DOACAO = [
    { limit: 25_000, rate: 0.02 },   // art. 16, II, "a"
    { limit: 150_000, rate: 0.04 },  // "b"
    { limit: 250_000, rate: 0.06 },  // "c"
    { limit: Infinity, rate: 0.08 }, // "d"
];

const centavos = (valor: number): number => Math.round(valor * 100);

export const CEStrategy: ItcdStrategy = {
    calculate({ baseValue, deathDate, taxType }: ItcdStrategyParams): ItcdResult {
        const safeBaseValue = baseValue || 0;
        const doacao = taxType === 'DOACAO';

        const unit = fiscalUnitsApi.requireUnit('CE', { id: 'UFIRCE', name: 'UFIRCE', value: 5.95 }, deathDate);
        const unitInfo = { name: unit.name, value: unit.value, vigenciaInicio: unit.vigenciaInicio };
        const valueInUnit = safeBaseValue / unit.value;

        // Em centavos: a divisão em ponto flutuante tiraria a isenção de quem está no limite exato.
        const isento = !doacao && centavos(safeBaseValue) <= centavos(LIMITE_DE_ISENCAO * unit.value);

        const { totalTax: taxInUnit, memory } = isento
            ? calculateMarginalTax(valueInUnit, [{ limit: LIMITE_DE_ISENCAO, rate: 0 }], unitInfo)
            : calculateMarginalTax(valueInUnit, doacao ? FAIXAS_DOACAO : FAIXAS_CAUSA_MORTIS, unitInfo);

        const totalTaxReais = taxInUnit * unit.value;
        const conversionStep = buildConversionStep(`Conversão Base (${unit.name})`, safeBaseValue, valueInUnit, unitInfo);
        const baseEmUnidade = `Base em ${unit.name} (R$ ${unit.value.toFixed(5).replace('.', ',')}).`;

        return {
            taxAmount: totalTaxReais,
            effectiveRate: safeBaseValue > 0 ? totalTaxReais / safeBaseValue : 0,
            legalText: doacao
                ? `Lei/CE nº 15.812/2015, arts. 16, II, e 17. Decomposição em faixas: 2% até 25.000 UFIRCE; 4% até 150.000; 6% até 250.000; 8% acima. ${baseEmUnidade}`
                : `Lei/CE nº 15.812/2015, arts. 8º, I, "a", 16, I, e 17. Quinhão de até 7.000 UFIRCE isento; acima, decomposição em faixas: 2% até 10.000 UFIRCE; 4% até 20.000; 6% até 40.000; 8% acima. ${baseEmUnidade}`,
            // Sai também no quinhão isento: ressalvas iguais entre herdeiros viram uma só no relatório.
            warningMessage: doacao ? undefined : avisoIsencaoComDuasLeituras('CE', `7.000 ${unit.name}`, 'Lei/CE nº 15.812/2015, art. 8º, § 1º'),
            originalTaxAmount: totalTaxReais,
            discountValue: 0,
            calculationMemory: [conversionStep, ...memory],
            fiscalUnitUsed: {
                name: unit.name,
                value: unit.value,
                vigenciaInicio: unit.vigenciaInicio,
                source: unit.source,
                outdated: unit.outdated,
                conferida: unit.conferida,
            },
        };
    }
};

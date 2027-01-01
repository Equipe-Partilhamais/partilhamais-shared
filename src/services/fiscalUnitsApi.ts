import { UNIDADES_HISTORICAS } from './unidadesHistoricas';


// Unidades fiscais estaduais usadas nas tabelas e nas isenções do ITCD.
// O ITCD é regido pela norma vigente na data do fato gerador (óbito ou doação), portanto o
// valor da unidade NÃO pode ser "o mais recente": tem de ser o que vigorava naquela competência.
// Por isso cada UF guarda uma SÉRIE `{ vigenciaInicio, value }` resolvida por data, e não um escalar.

/**
 * Ritmo de publicação da unidade. MENSAL não é detalhe de cadastro: na UPF/MT e na UFR-PB o
 * índice muda TODO mês, e usar o ponto de outro mês é usar competência errada. Por isso a série
 * mensal só considera coberto o mês que tem vigência própria — ver `resolveVigencia`.
 */
export type FiscalUnitPeriodicidade = 'ANUAL' | 'MENSAL';

export interface FiscalUnitVigencia {
    /** Início da vigência do valor, em AAAA-MM-DD. */
    vigenciaInicio: string;
    /**
     * Último dia em que o valor vale (AAAA-MM-DD, inclusive). Obrigatório nos pontos anteriores a
     * 2025: é o que impede um ano ou mês que não foi achado de sair com o valor do vizinho.
     */
    vigenciaFim?: string;
    /** Nome da unidade neste período, quando a lei da época usava outra (ex.: UFIR). */
    unidade?: string;
    value: number;
    source: string;
    /**
     * O valor foi conferido na SEFAZ estadual por um responsável identificado?
     * Levantar a norma em fonte oficial NÃO é conferir: a conferência exige assinatura humana
     * de um advogado do escritório. Enquanto for `false`, o cálculo sai com ressalva.
     */
    conferida: boolean;
}

export interface FiscalUnit {
    id: string;
    name: string;
    value: number;
    vigenciaInicio: string;
    source: string;
    description: string;
    periodicidade: FiscalUnitPeriodicidade;
    /**
     * true quando a série não cobre a data consultada e o valor devolvido é apenas o último
     * conhecido. Quem exibe o cálculo precisa ressalvar — o número está desatualizado.
     */
    outdated: boolean;
    /**
     * true quando a série é mensal e o mês do fato gerador não tem vigência publicada. O valor
     * vem do mês anterior, o que muda a faixa do imposto; nunca pode passar em silêncio.
     */
    lacunaNaSerie: boolean;
    /** false enquanto ninguém conferiu o índice na SEFAZ estadual. Independe de `outdated`. */
    conferida: boolean;
}

interface FiscalUnitSeries {
    id: string;
    name: string;
    description: string;
    periodicidade: FiscalUnitPeriodicidade;
    /** Ordenada por vigenciaInicio crescente. */
    vigencias: FiscalUnitVigencia[];
}

// Nenhum ponto da série foi conferido: `pesquisa` marca a origem da norma, não a homologação.
// A assinatura humana (advogado do escritório) continua pendente em TODAS as UFs.
const pesquisa = (vigenciaInicio: string, value: number, source: string): FiscalUnitVigencia => ({
    vigenciaInicio,
    value,
    source,
    conferida: false,
});

// A tabela oficial da UFR-PB é publicada como série mensal única (mês a mês, sem citar a portaria
// de cada mês), então a fonte é a mesma para todos os pontos.
const FONTE_UFR_PB = 'Tabela oficial da UFR-PB — Secretaria de Estado da Fazenda da Paraíba (sefaz.pb.gov.br/info/indices-e-tabelas/ufr-pb)';
const ufrPb = (vigenciaInicio: string, value: number): FiscalUnitVigencia =>
    pesquisa(vigenciaInicio, value, FONTE_UFR_PB);

// A SEFAZ-AP publica a UPF/AP numa tabela única, mês a mês, sem citar o ato de cada mês.
const FONTE_UPF_AP =
    'Demonstrativo de consolidação das UPF/AP, SEFAZ-AP (COARE), emitido em 07/12/2026 (sigdoc.ap.gov.br, pasta "Tabela de Atualização (UPF)")';
const upfAp = (vigenciaInicio: string, value: number): FiscalUnitVigencia => pesquisa(vigenciaInicio, value, FONTE_UPF_AP);

const upfMt = (vigenciaInicio: string, value: number, portaria: string, diario: string): FiscalUnitVigencia =>
    pesquisa(vigenciaInicio, value, `Portaria SEFAZ-MT nº ${portaria}, DOE-MT de ${diario}`);

const ufpSe = (vigenciaInicio: string, value: number, portaria: string, diario: string): FiscalUnitVigencia =>
    pesquisa(vigenciaInicio, value, `Portaria SEFAZ/SE nº ${portaria}, DOE/SE de ${diario}`);

// Séries levantadas em lei/portaria estadual e reconferidas em fonte oficial em 30/12/2026.
// Nenhuma foi homologada: `conferida` continua `false` em todos os pontos.
const SERIES_ATUAIS: Record<string, FiscalUnitSeries> = {
    MT: {
        id: 'UPF_MT',
        name: 'UPF/MT',
        description: 'Unidade Padrão Fiscal de Mato Grosso',
        // Mensal por força do § 3º do art. 47-B da Lei nº 7.098/1998 (correção pelo IPCA).
        periodicidade: 'MENSAL',
        vigencias: [
            upfMt('2025-01-01', 243.49, '229/2024', '19/12/2024'),
            upfMt('2025-02-01', 244.76, '014/2025', '30/01/2025'),
            upfMt('2025-03-01', 245.15, '038/2025', '27/02/2025'),
            upfMt('2025-04-01', 248.36, '046/2025', '25/03/2025'),
            upfMt('2025-05-01', 249.75, '062/2025', '30/04/2025'),
            upfMt('2025-06-01', 250.83, '074/2025', '26/05/2025'),
            upfMt('2025-07-01', 251.48, '097/2025', '25/06/2025'),
            upfMt('2025-08-01', 252.08, '112/2025', '29/07/2025'),
            upfMt('2025-09-01', 252.74, '129/2025', '22/08/2025'),
            upfMt('2025-10-01', 252.46, '140/2025', '15/09/2025'),
            upfMt('2025-11-01', 253.67, '154/2025', '22/10/2025'),
            upfMt('2025-12-01', 253.90, '172/2025', '26/11/2025'),
            upfMt('2026-01-01', 254.36, '186/2025', '19/12/2025'),
            upfMt('2026-02-01', 255.20, '003/2026', '15/01/2026'),
            upfMt('2026-03-01', 256.04, '023/2026', '24/02/2026'),
            upfMt('2026-04-01', 257.83, '040/2026', '20/03/2026'),
            upfMt('2026-05-01', 260.10, '054/2026', '16/04/2026'),
            upfMt('2026-06-01', 261.84, '070/2026', '21/05/2026'),
            upfMt('2026-07-01', 263.36, '084/2026', '22/06/2026'),
            upfMt('2026-08-01', 263.78, '108/2026', '22/07/2026'),
            upfMt('2026-09-01', 263.97, '120/2026', '24/08/2026'),
            upfMt('2026-10-01', 263.12, '215/2026', '29/09/2026'),
            upfMt('2026-11-01', 265.28, '223/2026', '19/10/2026'),
            upfMt('2026-12-01', 265.65, '234/2026', '26/11/2026'),
            upfMt('2027-01-01', 266.61, '244/2026', '16/12/2026'),
        ],
    },
    RS: {
        id: 'UPF_RS',
        name: 'UPF/RS',
        description: 'Unidade Padrão Fiscal do Rio Grande do Sul',
        periodicidade: 'ANUAL',
        vigencias: [
            pesquisa('2025-01-01', 27.13, 'IN RE nº 131/2024 (RS) — tabela oficial da UPF-RS no Portal de Serviços da Receita Estadual (atendimento.receita.rs.gov.br/upf-rs)'),
            pesquisa('2026-01-01', 28.3264, 'IN RE nº 111/2025, de 23/12/2025 (RS) — mesma tabela oficial da Receita Estadual'),
            pesquisa('2027-01-01', 29.7654, 'IN RE nº 106/2026 (RS), de 23/12/2026, DOE de 24/12/2026 — Apêndice XXIV da IN DRP nº 45/98'),
        ],
    },
    CE: {
        id: 'UFIRCE',
        name: 'UFIRCE',
        description: 'Unidade Fiscal de Referência do Ceará',
        periodicidade: 'ANUAL',
        vigencias: [
            pesquisa('2025-01-01', 6.02969, 'Instrução Normativa SEFAZ-CE nº 155, de 10/12/2024, efeitos a partir de 1º/01/2025'),
            pesquisa('2026-01-01', 6.29872, 'Instrução Normativa SEFAZ-CE nº 152, de 12/12/2025, DOE de 16/12/2025, efeitos a partir de 1º/01/2026'),
            pesquisa('2027-01-01', 6.60208, 'Instrução Normativa SEFAZ-CE nº 125, de 16/12/2026, DOE de 17/12/2026, efeitos a partir de 1º/01/2027; valor lido em repositório e na imprensa, não no DOE'),
        ],
    },
    RJ: {
        id: 'UFIR_RJ',
        name: 'UFIR-RJ',
        description: 'Unidade Fiscal de Referência do Rio de Janeiro',
        periodicidade: 'ANUAL',
        vigencias: [
            pesquisa('2025-01-01', 4.7508, 'Resolução SEFAZ-RJ nº 746, de 27/12/2024, art. 1º, efeitos a partir de 1º/01/2025'),
            pesquisa('2026-01-01', 4.9604, 'Resolução SEFAZ-RJ nº 849, de 23/12/2025, art. 1º, efeitos a partir de 1º/01/2026'),
            pesquisa('2027-01-01', 5.2122, 'Resolução SEFAZ-RJ nº 935, de 23/12/2026, DOE de 28/12/2026'),
        ],
    },
    SP: {
        id: 'UFESP',
        name: 'UFESP',
        description: 'Unidade Fiscal do Estado de São Paulo',
        periodicidade: 'ANUAL',
        vigencias: [
            pesquisa('2025-01-01', 37.02, 'Comunicado DICAR nº 88, de 17/12/2024, DOE-SP de 18/12/2024 (1º/01 a 31/12/2025)'),
            pesquisa('2026-01-01', 38.42, 'Comunicado DICAR nº 88, de 17/12/2025, DOE-SP de 18/12/2025 (1º/01 a 31/12/2026)'),
            pesquisa('2027-01-01', 40.07, 'Comunicado DICAR nº 89, de 17/12/2026'),
        ],
    },
    PB: {
        id: 'UFR_PB',
        name: 'UFR-PB',
        description: 'Unidade Fiscal de Referência da Paraíba',
        // Reajustada mensalmente pelo IPCA, por portaria própria da SEFAZ-PB.
        periodicidade: 'MENSAL',
        vigencias: [
            ufrPb('2025-01-01', 68.38),
            ufrPb('2025-02-01', 68.74),
            ufrPb('2025-03-01', 68.85),
            ufrPb('2025-04-01', 69.75),
            ufrPb('2025-05-01', 70.14),
            ufrPb('2025-06-01', 70.44),
            ufrPb('2025-07-01', 70.63),
            ufrPb('2025-08-01', 70.80),
            ufrPb('2025-09-01', 70.98),
            ufrPb('2025-10-01', 70.98),
            ufrPb('2025-11-01', 71.24),
            ufrPb('2025-12-01', 71.31),
            ufrPb('2026-01-01', 71.44),
            ufrPb('2026-02-01', 71.67),
            ufrPb('2026-03-01', 71.91),
            ufrPb('2026-04-01', 72.41),
            ufrPb('2026-05-01', 73.05),
            ufrPb('2026-06-01', 73.54),
            ufrPb('2026-07-01', 73.96),
            ufrPb('2026-08-01', 74.08),
            ufrPb('2026-09-01', 74.13),
            ufrPb('2026-10-01', 74.13),
            ufrPb('2026-11-01', 74.50),
            ufrPb('2026-12-01', 74.61),
            ufrPb('2027-01-01', 74.88),
        ],
    },
    MG: {
        id: 'UFEMG',
        name: 'UFEMG',
        description: 'Unidade Fiscal do Estado de Minas Gerais',
        periodicidade: 'ANUAL',
        vigencias: [
            pesquisa('2025-01-01', 5.5310, 'Resolução SEF/MG nº 5.850, de 28/11/2024, art. 1º (exercício de 2025)'),
            pesquisa('2026-01-01', 5.7899, 'Resolução SEF/MG nº 5.969, de 28/11/2025, art. 1º, publicada em 29/11/2025 (exercício de 2026)'),
            pesquisa('2027-01-01', 6.0580, 'Resolução SEF/MG nº 6.093, de 01/12/2026 (exercício de 2027)'),
        ],
    },
    SE: {
        id: 'UFP_SE',
        name: 'UFP/SE',
        description: 'Unidade Fiscal Padrão do Estado de Sergipe',
        // Fixada por portaria mensal da SEFAZ/SE. As de jun/2025 e set/2025 não foram localizadas no
        // Diário Oficial: esses meses saem como lacuna, nunca com o valor do mês vizinho.
        periodicidade: 'MENSAL',
        vigencias: [
            ufpSe('2025-01-01', 69.12, '0364/2024', '17/12/2024'),
            ufpSe('2025-02-01', 69.76, '0004/2025', '20/01/2025'),
            ufpSe('2025-03-01', 70.46, '0055/2025', '20/02/2025'),
            ufpSe('2025-04-01', 71.16, '0074/2025', '14/03/2025'),
            ufpSe('2025-05-01', 71.84, '0104/2025', '23/04/2025'),
            ufpSe('2025-06-01', 72.61, '131/2025', '15/05/2025'),
            ufpSe('2025-07-01', 73.43, '0171/2025', '18/06/2025'),
            ufpSe('2025-08-01', 74.24, '0200/2025', '21/07/2025'),
            ufpSe('2025-09-01', 75.19, '220/2025', '26/08/2025'),
            ufpSe('2025-10-01', 76.06, '0248/2025', '16/09/2025'),
            ufpSe('2025-11-01', 76.99, '0284/2025', '20/10/2025'),
            ufpSe('2025-12-01', 77.98, '0322/2025', '19/11/2025'),
            ufpSe('2026-01-01', 78.80, '0352/2025', '18/12/2025'),
            ufpSe('2026-02-01', 79.90, '0038/2026', '30/01/2026'),
            ufpSe('2026-03-01', 80.69, '0061/2026', '26/02/2026'),
            ufpSe('2026-04-01', 81.49, '086/2026', '24/03/2026'),
            ufpSe('2026-05-01', 82.48, '0127/2026', '30/04/2026'),
            ufpSe('2026-06-01', 83.38, '0162/2026', '20/05/2026'),
            ufpSe('2026-07-01', 84.27, '0227/2026', '26/06/2026'),
            ufpSe('2026-08-01', 85.21, '0263/2026', '29/07/2026'),
            ufpSe('2026-09-01', 86.25, '0296/2026', '01/09/2026'),
            ufpSe('2026-10-01', 87.19, '0311/2026', '21/09/2026'),
            ufpSe('2026-11-01', 88.13, '0361/2026', '21/10/2026'),
            ufpSe('2026-12-01', 89.07, '0390/2026', '30/11/2026'),
            ufpSe('2027-01-01', 89.93, '414/2026', '30/12/2026'),
        ],
    },
    RO: {
        id: 'UPF_RO',
        name: 'UPF/RO',
        description: 'Unidade Padrão Fiscal do Estado de Rondônia',
        periodicidade: 'ANUAL',
        vigencias: [
            pesquisa('2025-01-01', 119.14, 'Resolução nº 4/2024/GAB/CRE (RO), de 11/12/2024, art. 1º, efeitos a partir de 1º/01/2025'),
            pesquisa('2026-01-01', 124.46, 'Resolução nº 3/2025/GAB/CRE (RO), de 12/12/2025, art. 1º, efeitos a partir de 1º/01/2026 — sefin.ro.gov.br'),
            pesquisa('2027-01-01', 130.46, 'Resolução nº 3/2026/GAB/CRE (RO), DOE de 14/12/2026'),
        ],
    },
    AL: {
        id: 'UPFAL',
        name: 'UPFAL',
        description: 'Unidade Padrão Fiscal do Estado de Alagoas',
        periodicidade: 'ANUAL',
        vigencias: [
            pesquisa('2025-01-01', 36.03, 'Portaria SEF/AL nº 2.075/2024, DOE de 30/12/2024'),
            pesquisa('2026-01-01', 37.62, 'Portaria SEF/AL nº 2.452/2025, DOE de 30/12/2025'),
            pesquisa('2027-01-01', 39.53, 'Instrução Normativa SEF/AL nº 97/2026, art. 1º, DOE de 29/12/2026'),
        ],
    },
    ES: {
        id: 'VRTE',
        name: 'VRTE',
        description: 'Valor de Referência do Tesouro Estadual do Espírito Santo',
        periodicidade: 'ANUAL',
        vigencias: [
            pesquisa('2025-01-01', 4.7175, 'Consulta oficial do VRTE, SEFAZ-ES; decreto não localizado'),
            pesquisa('2026-01-01', 4.9383, 'Decreto/ES nº 6.265-R, de 11/12/2025, e consulta oficial do VRTE, SEFAZ-ES'),
            pesquisa('2027-01-01', 5.1669, 'Decreto/ES nº 6.546-R, de 16/12/2026, DOE de 17/12/2026'),
        ],
    },
    // As isenções do ITCD do Maranhão são medidas em salários mínimos (Lei/MA nº 7.799/2002, art. 107-A).
    MA: {
        id: 'SALARIO_MINIMO',
        name: 'salário mínimo',
        description: 'Salário mínimo nacional',
        periodicidade: 'ANUAL',
        vigencias: [
            pesquisa('2025-01-01', 1518, 'Decreto federal nº 12.342/2024'),
            pesquisa('2026-01-01', 1621, 'Decreto federal nº 12.797/2025'),
            pesquisa('2027-01-01', 1743, 'Decreto federal nº 13.219, de 23/12/2026'),
        ],
    },
    PA: {
        id: 'UPF_PA',
        name: 'UPF-PA',
        description: 'Unidade Padrão Fiscal do Estado do Pará',
        periodicidade: 'ANUAL',
        vigencias: [
            pesquisa('2024-01-01', 4.5782, 'Valor citado em ato da SEMAS, DOE/PA de 18/12/2024; portaria da SEFA não localizada'),
            pesquisa('2025-01-01', 4.8013, 'Portaria SEFA/PA nº 708, de 18/12/2024, citada no DOE/PA de 08/01/2025'),
            pesquisa('2026-01-01', 5.0155, 'Portaria SEFA/PA nº 640, de 15/12/2025, citada no DOE/PA de 16/01/2026'),
            pesquisa('2027-01-01', 5.2571, 'Portaria SEFA/PA nº 878, de 15/12/2026, DOE/PA de 16/12/2026'),
        ],
    },
    PI: {
        id: 'UFR_PI',
        name: 'UFR-PI',
        description: 'Unidade Fiscal de Referência do Estado do Piauí',
        periodicidade: 'ANUAL',
        vigencias: [
            pesquisa('2025-01-01', 4.74, 'Decreto/PI nº 23.474/2024'),
            pesquisa('2026-01-01', 4.95, 'Decreto/PI nº 24.258/2025'),
            pesquisa('2027-01-01', 5.19, 'Decreto/PI nº 24.879/2026'),
        ],
    },
    RR: {
        id: 'UFERR',
        name: 'UFERR',
        description: 'Unidade Fiscal do Estado de Roraima',
        periodicidade: 'ANUAL',
        vigencias: [
            pesquisa('2025-01-01', 517.49, 'Portaria SEFAZ/RR nº 1179, de 16/12/2024, DOE de 18/12/2024'),
            pesquisa('2026-01-01', 540.57, 'Portaria SEFAZ/RR nº 1224, de 17/12/2025, DOE de 18/12/2025'),
            pesquisa('2027-01-01', 566.63, 'Portaria SEFAZ/RR nº 1270, de 11/12/2026, DOE de 16/12/2026'),
        ],
    },
    AP: {
        id: 'UPF_AP',
        name: 'UPF/AP',
        description: 'Unidade Padrão Fiscal do Estado do Amapá',
        periodicidade: 'MENSAL',
        vigencias: [
            upfAp('2025-01-01', 4.5751),
            upfAp('2025-02-01', 4.615),
            upfAp('2025-03-01', 4.62),
            upfAp('2025-04-01', 4.6662),
            upfAp('2025-05-01', 4.6662),
            upfAp('2025-06-01', 4.6802),
            upfAp('2025-07-01', 4.6802),
            upfAp('2025-08-01', 4.6802),
            upfAp('2025-09-01', 4.6802),
            upfAp('2025-10-01', 4.6896),
            upfAp('2025-11-01', 4.7065),
            upfAp('2025-12-01', 4.7065),
            upfAp('2026-01-01', 4.7069),
            upfAp('2026-02-01', 4.7116),
            upfAp('2026-03-01', 4.7211),
            upfAp('2026-04-01', 4.7211),
            upfAp('2026-05-01', 4.7749),
            upfAp('2026-06-01', 4.89),
            upfAp('2026-07-01', 4.9325),
            upfAp('2026-08-01', 4.9325),
            upfAp('2026-09-01', 4.9325),
            upfAp('2026-10-01', 4.9355),
            upfAp('2026-11-01', 5.0095),
            upfAp('2026-12-01', 5.0671),
        ],
    },
};

/**
 * UF que só usou unidade fiscal no passado: a série existe para o cálculo dos óbitos antigos, mas
 * não entra na lista de índices em uso nem na de índices pendentes.
 */
const serieSoHistorica = (uf: string, vigencias: FiscalUnitVigencia[]): FiscalUnitSeries => {
    const nome = vigencias[vigencias.length - 1].unidade ?? uf;
    return { id: `HISTORICA_${uf}`, name: nome, description: nome, periodicidade: 'ANUAL', vigencias };
};

const SERIES: Record<string, FiscalUnitSeries> = { ...SERIES_ATUAIS };
Object.entries(UNIDADES_HISTORICAS).forEach(([uf, antigas]) => {
    if (antigas.length === 0) return;
    const atual = SERIES_ATUAIS[uf];
    SERIES[uf] = atual ? { ...atual, vigencias: [...antigas, ...atual.vigencias] } : serieSoHistorica(uf, antigas);
});

const parseDate = (value?: string): Date | null => {
    if (!value) return null;
    const [y, m, d] = value.split('-').map(Number);
    if (!y || !m || !d) return null;
    const parsed = new Date(y, m - 1, d);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const competencia = (data: Date): string =>
    `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, '0')}`;

const rotuloMes = (competenciaAlvo: string): string => {
    const [ano, mes] = competenciaAlvo.split('-');
    return `${mes}/${ano}`;
};

interface VigenciaResolvida {
    entry: FiscalUnitVigencia;
    outdated: boolean;
    /** Só em série mensal: o mês do fato gerador não tem vigência própria. */
    lacuna: boolean;
    /** Mês do fato gerador, para a ressalva. Vazio quando não houve data. */
    competenciaAlvo: string;
}

const resolveVigencia = (series: FiscalUnitSeries, referenceDate?: string): VigenciaResolvida => {
    const ordered = series.vigencias;
    const target = parseDate(referenceDate);

    if (!target) {
        const last = ordered[ordered.length - 1];
        // Sem data do fato gerador não há como afirmar que o valor é o correto para a competência.
        return { entry: last, outdated: true, lacuna: false, competenciaAlvo: '' };
    }

    const competenciaAlvo = competencia(target);

    let chosen = ordered[0];
    let found = false;
    for (const entry of ordered) {
        const start = parseDate(entry.vigenciaInicio);
        if (start && start.getTime() <= target.getTime()) {
            chosen = entry;
            found = true;
        }
    }

    // Antes do primeiro ponto da série: não há valor para a competência, nem anterior a copiar.
    if (!found) {
        return { entry: chosen, outdated: true, lacuna: false, competenciaAlvo };
    }

    if (chosen.vigenciaFim) {
        const fim = parseDate(chosen.vigenciaFim);
        return { entry: chosen, outdated: !fim || target.getTime() > fim.getTime(), lacuna: false, competenciaAlvo };
    }

    if (series.periodicidade === 'MENSAL') {
        // Numa série mensal, "o ponto anterior" é índice de OUTRO mês. Ele é devolvido para o
        // cálculo não parar, mas sempre marcado — antes disso o buraco era preenchido em silêncio.
        const lacuna = chosen.vigenciaInicio.slice(0, 7) !== competenciaAlvo;
        return { entry: chosen, outdated: lacuna, lacuna, competenciaAlvo };
    }

    // Série anual: fora da cobertura quando o fato gerador é de ano posterior ao último ponto.
    const chosenYear = Number(chosen.vigenciaInicio.slice(0, 4));
    const isLast = chosen === ordered[ordered.length - 1];
    return {
        entry: chosen,
        outdated: isLast && target.getFullYear() > chosenYear,
        lacuna: false,
        competenciaAlvo,
    };
};

export const fiscalUnitsApi = {
    /**
     * Valor da unidade fiscal da UF vigente na data informada (data do óbito/doação).
     * Sem `referenceDate` devolve o último ponto conhecido, já marcado como `outdated`.
     * Devolve `null` para UF sem série.
     */
    getUnit: (uf: string, referenceDate?: string): FiscalUnit | null => {
        const series = SERIES[uf];
        if (!series) return null;

        const { entry, outdated, lacuna, competenciaAlvo } = resolveVigencia(series, referenceDate);

        return {
            id: series.id,
            name: entry.unidade ?? series.name,
            description: series.description,
            periodicidade: series.periodicidade,
            value: entry.value,
            vigenciaInicio: entry.vigenciaInicio,
            // A ressalva entra na própria `source` porque é o campo que o motor propaga até a tela
            // e o documento entregue ao cliente.
            source: lacuna
                ? `${entry.source} — SÉRIE MENSAL SEM VALOR PARA ${rotuloMes(competenciaAlvo)}: aplicado o último mês publicado (${entry.vigenciaInicio})`
                : entry.source,
            outdated,
            lacunaNaSerie: lacuna,
            conferida: entry.conferida,
        };
    },

    getAllUnits: (referenceDate?: string): FiscalUnit[] =>
        Object.keys(SERIES_ATUAIS)
            .map(uf => fiscalUnitsApi.getUnit(uf, referenceDate))
            .filter((unit): unit is FiscalUnit => unit !== null),

    /** Séries cuja última vigência conhecida é anterior ao ano informado — insumo externo pendente. */
    listSeriesPendentes: (year: number): { uf: string; name: string; ultimaVigencia: string }[] =>
        Object.entries(SERIES_ATUAIS)
            .map(([uf, series]) => ({
                uf,
                name: series.name,
                ultimaVigencia: series.vigencias[series.vigencias.length - 1].vigenciaInicio,
            }))
            .filter(item => Number(item.ultimaVigencia.slice(0, 4)) < year),

    /**
     * Meses do ano informado sem vigência própria numa série mensal (retorna vazio para série
     * anual). É o que permite à tela avisar de antemão qual competência vai sair com ressalva.
     */
    listLacunasMensais: (uf: string, year: number): string[] => {
        const series = SERIES_ATUAIS[uf];
        if (!series || series.periodicidade !== 'MENSAL') return [];

        const publicados = new Set(series.vigencias.map(v => v.vigenciaInicio.slice(0, 7)));
        const lacunas: string[] = [];
        for (let mes = 1; mes <= 12; mes++) {
            const competenciaAlvo = `${year}-${String(mes).padStart(2, '0')}`;
            if (!publicados.has(competenciaAlvo)) lacunas.push(competenciaAlvo);
        }
        return lacunas;
    },
};

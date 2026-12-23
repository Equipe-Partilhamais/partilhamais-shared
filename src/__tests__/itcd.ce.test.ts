import { describe, expect, it } from 'vitest';
import { calculateItcdForState, classifyItcdWarning } from '../services/itcdStrategies';
import { calculatePartition } from '../services/partilha/motor';
import { ItcdTaxType } from '../services/itcdStrategies/types';
import { bem, caso, filho } from './caracterizacao/cenarios';

// Lei/CE nº 15.812/2015, arts. 8º, 16 e 17. Os esperados estão em UFIRCE e foram calculados à mão
// a partir do texto da lei — nunca copiados da saída do código.
const UFIRCE_2026 = 6.29872;
const OBITO = '2026-03-12';

const itcd = (base: number, tipo: ItcdTaxType = 'CAUSA_MORTIS', data: string | undefined = OBITO) =>
    calculateItcdForState('CE', base, { applyInventoryDiscount: false }, data, tipo);
const emUfirce = (ufirces: number, tipo?: ItcdTaxType) => itcd(ufirces * UFIRCE_2026, tipo).taxAmount / UFIRCE_2026;

describe('CE — causa mortis (art. 16, I) por decomposição em faixas (art. 17)', () => {
    it.each([
        [10_000, 200],      // 10.000 x 2%
        [15_000, 400],      // 200 + 5.000 x 4% (exemplo do material de educação fiscal do CE)
        [20_000, 600],      // 200 + 10.000 x 4%
        [40_000, 1_800],    // 600 + 20.000 x 6%
        [50_000, 2_600],    // 1.800 + 10.000 x 8%
    ])('%d UFIRCE pagam %d UFIRCE', (base, esperado) => {
        expect(emUfirce(base)).toBeCloseTo(esperado, 4);
    });

    it('art. 8º, I, "a": isento até 7.000 UFIRCE, inclusive no limite exato; um centavo acima já paga', () => {
        const limite = 44_091.04; // 7.000 x 6,29872
        expect(itcd(limite).taxAmount).toBe(0);
        expect(itcd(limite - 0.01).taxAmount).toBe(0);
        expect(itcd(limite + 0.01).taxAmount).toBeCloseTo(881.82, 2); // 2% do quinhão inteiro
    });

    it('avisa que a isenção tem duas leituras, com o mesmo texto no quinhão isento e no tributado', () => {
        const [isento, tributado] = [itcd(40_000), itcd(150_000)];
        expect(isento.warningMessage).toBe(tributado.warningMessage);
        expect(tributado.warningMessage).toContain('duas leituras');
        expect(classifyItcdWarning(tributado.warningMessage)).toContain('BASE_CALCULO');
    });

    it('cita a lei do ITCD, e não a do ICMS (Lei nº 12.670/1996)', () => {
        expect(itcd(150_000).legalText).toContain('15.812/2015');
        expect(itcd(150_000).legalText).not.toContain('12.670');
    });
});

describe('CE — doação (art. 16, II)', () => {
    it.each([
        [5_000, 100],       // sem isenção por valor: 5.000 x 2%
        [25_000, 500],      // 25.000 x 2%
        [150_000, 5_500],   // 500 + 125.000 x 4%
        [250_000, 11_500],  // 5.500 + 100.000 x 6%
        [300_000, 15_500],  // 11.500 + 50.000 x 8%
    ])('%d UFIRCE pagam %d UFIRCE', (base, esperado) => {
        expect(emUfirce(base, 'DOACAO')).toBeCloseTo(esperado, 4);
    });
});

describe('CE — partilha e vigência', () => {
    const partilha = (deathDate: string) => {
        const entrada = caso({ heirs: [filho('f1'), filho('f2')], assets: [bem('casa', 300_000, { state: 'CE' })] });
        const r = calculatePartition({ ...entrada, deceased: { ...entrada.deceased, deathDate } });
        return { r, ce: r.itcdBreakdown.find(i => i.state === 'CE')! };
    };

    it('imóvel de R$ 300.000 para dois filhos: R$ 10.441,54, e não os R$ 24.000,00 de antes', () => {
        // 150.000 / 6,29872 = 23.814,3623 UFIRCE: 200 + 400 + 3.814,3623 x 6% = 828,8617 UFIRCE = R$ 5.220,77
        const { ce } = partilha(OBITO);
        expect(ce.taxAmount).toBeCloseTo(10_441.54, 2);
        expect(ce.beneficiarios.map(b => b.taxAmount)).toEqual([5_220.77, 5_220.77]);
        expect(ce.calculoIndeterminado).toBe(false);
        expect(ce.tabelaRevogadaEm).toBeUndefined();
    });

    it('óbito na véspera da revogação usa a tabela; no dia dela ou depois, o cálculo é indeterminado', () => {
        expect(partilha('2026-12-20').ce.calculoIndeterminado).toBe(false);
        for (const data of ['2026-12-21', '2027-02-01']) {
            const { r, ce } = partilha(data);
            expect(ce.calculoIndeterminado).toBe(true);
            expect(ce.tabelaRevogadaEm).toBe('2026-12-21');
            const aviso = r.avisos.find(a => a.codigo === 'TABELA_FORA_DA_VIGENCIA')!;
            expect(aviso.gravidade).toBe('EXIGE_CONFIRMACAO');
            expect(aviso.mensagem).toContain('Lei nº 20.075');
            expect(classifyItcdWarning(aviso.mensagem)).toContain('TABELA_NAO_HOMOLOGADA');
        }
    });

    it('óbito anterior a 2016 continua indeterminado, pela lei anterior', () => {
        const { r, ce } = partilha('2015-12-31');
        expect(ce.calculoIndeterminado).toBe(true);
        expect(ce.tabelaRevogadaEm).toBeUndefined();
        expect(r.avisos.find(a => a.codigo === 'TABELA_FORA_DA_VIGENCIA')!.mensagem).toContain('anterior ao início de vigência');
    });
});

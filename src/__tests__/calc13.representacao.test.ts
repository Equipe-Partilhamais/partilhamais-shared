import { describe, expect, it } from 'vitest';
import { calculatePartition } from '../services/partilha/motor';
import { bem, caso } from './caracterizacao/cenarios';

// Auditoria de 31/12/2026: representação, sucessão por cabeça, colação do pré-morto e cadastro
// incompleto que tirava alguém da herança sem aviso.

const pessoa = (id: string, type: string, subtype: string, extra: Record<string, unknown> = {}) => ({ id, name: id, type, subtype, ...extra });
const filho = (id: string, extra = {}) => pessoa(id, 'DESCENDENTE', 'FILHO', extra);
const neto = (id: string, parentId?: string, extra = {}) => pessoa(id, 'DESCENDENTE', 'NETO', { parentId, ...extra });
const irmao = (id: string, extra = {}) => pessoa(id, 'COLATERAL', 'IRMAO', extra);
const sobrinho = (id: string, parentId?: string) => pessoa(id, 'COLATERAL', 'SOBRINHO', { parentId });
const conjuge = { id: 'c', name: 'c', type: 'CONJUGE', isSpouse: true };
const morto = { isPreDeceased: true };

const partilhar = (monte: number, heirs: unknown[], extra: Record<string, unknown> = {}, adiantamentos: unknown[] = []) =>
    calculatePartition(caso({ heirs, assets: [bem('casa', monte), ...adiantamentos], ...extra }));
const quinhoes = (resultado: ReturnType<typeof partilhar>) =>
    Object.fromEntries(resultado.targets.filter(t => t.inheritanceValue > 0).map(t => [t.personId, t.inheritanceValue]));
const travas = (resultado: ReturnType<typeof partilhar>) => resultado.minuta.motivos.map(m => m.codigo);
const adiantamento = (beneficiaryId: string, valor: number) => ({ ...bem(`doacao-${beneficiaryId}`, valor), type: 'ADIANTAMENTO', beneficiaryId });

describe('descendentes do mesmo grau sucedem por cabeça (CC, art. 1.835)', () => {
    it('só netos, de dois filhos pré-mortos: quinhões iguais', () => {
        const resultado = partilhar(1_200_000, [filho('a', morto), filho('b', morto), neto('a1', 'a'), neto('b1', 'b'), neto('b2', 'b'), neto('b3', 'b')]);
        expect(quinhoes(resultado)).toEqual({ a1: 300_000, b1: 300_000, b2: 300_000, b3: 300_000 });
    });

    it('com um filho vivo, os netos continuam por estirpe (art. 1.855)', () => {
        const resultado = partilhar(1_200_000, [filho('a'), filho('b', morto), neto('b1', 'b'), neto('b2', 'b'), neto('b3', 'b')]);
        expect(quinhoes(resultado)).toEqual({ a: 600_000, b1: 200_000, b2: 200_000, b3: 200_000 });
    });

    it('netos por cabeça e bisnetos representando o neto pré-morto', () => {
        const resultado = partilhar(900_000, [
            filho('a', morto), filho('b', morto), neto('a1', 'a'), neto('b1', 'b'), neto('b2', 'b', morto), neto('x', 'b2'), neto('y', 'b2'),
        ]);
        expect(quinhoes(resultado)).toEqual({ a1: 300_000, b1: 300_000, x: 150_000, y: 150_000 });
    });

    it('o cônjuge concorre com os netos, contados por cabeça, com a reserva de 1/4 (art. 1.832)', () => {
        const resultado = partilhar(
            1_600_000,
            [conjuge, filho('a', morto), filho('b', morto), neto('a1', 'a'), neto('b1', 'b'), neto('b2', 'b'), neto('b3', 'b')],
            { deceased: { maritalRegime: 'SEPARACAO_TOTAL', spouseName: 'c' } }
        );
        expect(quinhoes(resultado)).toEqual({ c: 400_000, a1: 300_000, b1: 300_000, b2: 300_000, b3: 300_000 });
    });
});

describe('reserva de 1/4 do cônjuge olha só os herdeiros com quem ele concorre (art. 1.832)', () => {
    const separacao = { deceased: { maritalRegime: 'SEPARACAO_TOTAL', spouseName: 'c' } };
    const comuns = ['f1', 'f2', 'f3', 'f4'].map(id => filho(id));
    const deOutroCasamento = (extra = {}) => pessoa('u', 'DESCENDENTE', 'FILHO_UNILATERAL', extra);

    it('o único filho de outra relação renunciou: a reserva vale', () => {
        expect(quinhoes(partilhar(1_600_000, [conjuge, ...comuns, deOutroCasamento({ successionExclusion: 'RENUNCIA' })], separacao)).c).toBe(400_000);
    });

    it('ele é representado por um neto: não há reserva', () => {
        expect(quinhoes(partilhar(1_800_000, [conjuge, ...comuns, deOutroCasamento(morto), neto('n', 'u')], separacao)).c).toBe(300_000);
    });
});

describe('colação do adiantamento do filho pré-morto (art. 2.009)', () => {
    it('quem o representa confere a doação que ele recebeu', () => {
        const resultado = partilhar(900_000, [filho('a'), filho('b', morto), neto('b1', 'b'), neto('b2', 'b')], {}, [adiantamento('b', 300_000)]);
        expect(quinhoes(resultado)).toEqual({ a: 600_000, b1: 150_000, b2: 150_000 });
        expect(resultado.targets.find(t => t.personId === 'b1')?.advancementValue).toBe(150_000);
    });

    it('sem representação (netos por cabeça) ninguém confere por ele', () => {
        const resultado = partilhar(900_000, [filho('a', morto), filho('b', morto), neto('a1', 'a'), neto('b1', 'b'), neto('b2', 'b')], {}, [adiantamento('b', 300_000)]);
        expect(quinhoes(resultado)).toEqual({ a1: 300_000, b1: 300_000, b2: 300_000 });
    });

    it('adiantamento de pessoa que não está mais no cadastro não aumenta o monte e trava a minuta', () => {
        const resultado = partilhar(900_000, [filho('a'), filho('b')], {}, [adiantamento('apagado', 300_000)]);
        expect(quinhoes(resultado)).toEqual({ a: 450_000, b: 450_000 });
        expect(travas(resultado)).toContain('ADIANTAMENTO_SEM_DONATARIO');
    });
});

describe('cadastro incompleto trava a minuta em vez de excluir em silêncio', () => {
    it('sobrinho sem o irmão que ele representa, havendo irmão vivo', () => {
        const resultado = partilhar(900_000, [irmao('i'), sobrinho('s')]);
        expect(resultado.avisos.find(a => a.codigo === 'PARENTESCO_SEM_VINCULO')?.pessoas).toEqual(['s']);
        expect(travas(resultado)).toContain('PARENTESCO_SEM_VINCULO');
    });

    it('com o vínculo, o sobrinho recebe a quota do irmão pré-morto', () => {
        const resultado = partilhar(900_000, [irmao('i'), irmao('j', morto), sobrinho('s', 'j')]);
        expect(quinhoes(resultado)).toEqual({ i: 450_000, s: 450_000 });
        expect(travas(resultado)).not.toContain('PARENTESCO_SEM_VINCULO');
    });

    it('só sobrinhos: herdam por cabeça, sem exigir o vínculo (art. 1.843, § 1º)', () => {
        const resultado = partilhar(900_000, [sobrinho('s1'), sobrinho('s2'), sobrinho('s3')]);
        expect(quinhoes(resultado)).toEqual({ s1: 300_000, s2: 300_000, s3: 300_000 });
        expect(travas(resultado)).not.toContain('PARENTESCO_SEM_VINCULO');
    });

    it.each([undefined, 'apagado'])('neto sem o filho que ele representa (vínculo %s)', parentId => {
        expect(travas(partilhar(900_000, [filho('a'), neto('n', parentId)]))).toContain('PARENTESCO_SEM_VINCULO');
    });

    it('neto de filho vivo não herda, e a tela diz o motivo sem travar', () => {
        const resultado = partilhar(900_000, [filho('a'), neto('n', 'a')]);
        expect(quinhoes(resultado)).toEqual({ a: 900_000 });
        expect(resultado.avisos.find(a => a.codigo === 'DESCENDENTE_DE_HERDEIRO_VIVO')?.gravidade).toBe('ATENCAO');
        expect(travas(resultado)).toEqual([]);
    });

    it('pessoa sem parentesco definido, como a criada pela leitura de documento', () => {
        const resultado = partilhar(1_200_000, [filho('a'), filho('b'), pessoa('lida', 'OUTROS', 'OUTRO')]);
        expect(resultado.avisos.find(a => a.codigo === 'PARENTESCO_NAO_DEFINIDO')?.pessoas).toEqual(['lida']);
        expect(travas(resultado)).toContain('PARENTESCO_NAO_DEFINIDO');
    });
});

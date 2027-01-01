"use strict";
// Avisos sobre o cadastro de herdeiros. Parentesco ou vínculo faltando tira alguém da herança, e o
// resultado continua fechando a soma: sem aviso, o erro só aparece para quem conhece a família.
Object.defineProperty(exports, "__esModule", { value: true });
exports.avisosDoCadastroDeHerdeiros = void 0;
const successionCore_1 = require("../successionCore");
const nomes = (pessoas) => pessoas.map(p => p.name).join(', ');
const avisosDoCadastroDeHerdeiros = (herdeiros, vocacao) => {
    const avisos = [];
    const ascendenteDe = (h) => herdeiros.find(outro => outro.id === h.parentId);
    const herdaria = herdeiros.filter(successionCore_1.inheritsInOwnRight);
    const descendentes = herdeiros.filter(h => h.type === 'DESCENDENTE');
    const netosSemVinculo = herdaria.filter(h => h.type === 'DESCENDENTE' && h.subtype === 'NETO' && !ascendenteDe(h));
    // Cadastrados só os netos, todos estão no mesmo grau e sucedem por cabeça: o vínculo não muda nada.
    const soHaNetosSemPais = descendentes.every(h => h.subtype === 'NETO' && !h.parentId);
    const irmaos = herdeiros.filter(h => h.type === 'COLATERAL' && (0, successionCore_1.collateralDegree)(h) === 2);
    const vinculoDoSobrinhoDecide = irmaos.some(successionCore_1.inheritsInOwnRight) || irmaos.some(h => h.siblingBond === 'UNILATERAL');
    const sobrinhosSemVinculo = herdaria.filter(h => h.type === 'COLATERAL' && (0, successionCore_1.collateralDegree)(h) === 3 && !ascendenteDe(h) && !vocacao.colateraisChamados.includes(h.id));
    const semVinculo = [
        ...(soHaNetosSemPais ? [] : netosSemVinculo),
        ...(vocacao.colateraisSaoChamados && vinculoDoSobrinhoDecide ? sobrinhosSemVinculo : []),
    ];
    if (semVinculo.length > 0) {
        avisos.push({
            codigo: 'PARENTESCO_SEM_VINCULO',
            categoria: 'VOCACAO_HEREDITARIA',
            gravidade: 'EXIGE_CONFIRMACAO',
            mensagem: `Falta indicar de quem ${nomes(semVinculo)} é filho(a). Neto e sobrinho herdam no lugar do pai ou da mãe já ` +
                'falecidos, e sem esse vínculo a partilha sai errada. Cadastre o filho ou irmão falecido como pré-morto e faça o vínculo.',
            fundamento: 'CC, arts. 1.840, 1.851 e 1.853',
            pessoas: semVinculo.map(h => h.id),
        });
    }
    const chamados = [...vocacao.descendentesChamados, ...vocacao.colateraisChamados];
    const filhosDeHerdeiroVivo = herdaria.filter(h => {
        const ascendente = ascendenteDe(h);
        return !!ascendente && (0, successionCore_1.inheritsInOwnRight)(ascendente) && chamados.includes(ascendente.id);
    });
    if (filhosDeHerdeiroVivo.length > 0) {
        avisos.push({
            codigo: 'DESCENDENTE_DE_HERDEIRO_VIVO',
            categoria: 'VOCACAO_HEREDITARIA',
            gravidade: 'ATENCAO',
            mensagem: `${nomes(filhosDeHerdeiroVivo)} não herda(m), porque o pai ou a mãe está vivo(a) e herda. Se ele(a) já faleceu, ` +
                'marque-o(a) como pré-morto no cadastro.',
            fundamento: 'CC, arts. 1.833, 1.840 e 1.851',
            pessoas: filhosDeHerdeiroVivo.map(h => h.id),
        });
    }
    const semParentesco = herdaria.filter(h => h.type === 'OUTROS' && !vocacao.contemplados.includes(h.id));
    if (semParentesco.length > 0) {
        avisos.push({
            codigo: 'PARENTESCO_NAO_DEFINIDO',
            categoria: 'VOCACAO_HEREDITARIA',
            gravidade: 'EXIGE_CONFIRMACAO',
            mensagem: `${nomes(semParentesco)} está no cadastro sem parentesco com o falecido e por isso não recebe nada. Defina o ` +
                'parentesco, ou retire a pessoa se ela não for herdeira.',
            fundamento: 'CC, art. 1.829',
            pessoas: semParentesco.map(h => h.id),
        });
    }
    return avisos;
};
exports.avisosDoCadastroDeHerdeiros = avisosDoCadastroDeHerdeiros;

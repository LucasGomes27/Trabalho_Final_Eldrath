// Testes do domínio: mini executor e os cenários do roadmap.
import assert from 'node:assert/strict';
import type { ClasseHeroi } from '../src/game/balanceamento.js';
import { BatalhaInvalidaError, HabilidadeEmRecargaError, JogadorDerrotadoError, JogadorDuplicadoError, JogadorNaoEncontradoError } from '../src/game/excecoes.js';
import { Atordoamento, Sangramento, Veneno } from '../src/game/efeitos.js';
import { type Personagem, type Jogador, GuardiaoCaido } from '../src/game/personagens.js';
import { ArenaNeutra, CovilDeBrasas, CriptaSombria } from '../src/game/cenarios.js';
import { RegistroDeCombate, Duelo, Masmorra, Raid } from '../src/game/batalha.js';
import { FabricaDePersonagens, RepositorioEmMemoria, Jogo } from '../src/game/jogo.js';

// Mini executor de testes, sem framework: cada cenário é uma função com `assert` do Node.

interface Cenario {
    nome:string;
    executar:() => void;
}

const cenarios:Cenario[] = [];

// Registra um cenário de teste.
export function cenario(nome:string, executar:() => void):void {
    cenarios.push({ nome, executar });
}

// Executa todos os cenários registrados e devolve quantos falharam.
export function executarTodos():number {
    let falhas = 0;
    for (const { nome, executar } of cenarios) {
        try {
            executar();
            console.log(`OK      ${nome}`);
        } catch (erro) {
            falhas += 1;
            console.log(`FALHOU  ${nome}\n        ${(erro as Error).message}`);
        }
    }
    console.log(`\n${cenarios.length - falhas} de ${cenarios.length} cenários passaram.`);
    return falhas;
}

// Cria um herói avulso para testes.
export function heroi(classe:ClasseHeroi, nivel = 2, lado = 'A'):Personagem {
    return FabricaDePersonagens.criar(classe, `${lado}:${classe}`, classe, nivel);
}

// Duelo já iniciado, com os dois lados controlados pelo jogador.
export function dueloIniciado(a:Personagem, b:Personagem):Duelo {
    const duelo = new Duelo(a, b, new RegistroDeCombate());
    duelo.iniciar();
    return duelo;
}

// Raid já iniciada, com os heróis controlados pelo jogador.
export function raidIniciada(herois:Personagem[]):Raid {
    const raid = new Raid(herois, new RegistroDeCombate(), () => {});
    raid.iniciar();
    return raid;
}

// Masmorra já iniciada, com os heróis controlados pelo jogador.
export function masmorraIniciada(herois:Personagem[]):Masmorra {
    const masmorra = new Masmorra(herois, new RegistroDeCombate(), () => {});
    masmorra.iniciar();
    return masmorra;
}

// Cenários 1 a 5: as cinco exceções do jogo.

cenario('1. Conta ou classe duplicada lança JogadorDuplicadoError e não duplica', () => {
    const jogo = new Jogo(new RepositorioEmMemoria());
    jogo.criarConta('1');
    assert.throws(() => jogo.criarConta('1'), JogadorDuplicadoError);
    jogo.cadastrarPersonagem('1', 'Guerreiro', 'Bruno');
    assert.throws(() => jogo.cadastrarPersonagem('1', 'Guerreiro', 'Outro'), JogadorDuplicadoError);
    assert.equal(jogo.abrirConta('1').personagens.length, 1);
});

cenario('2. ID inexistente lança JogadorNaoEncontradoError', () => {
    const jogo = new Jogo(new RepositorioEmMemoria());
    assert.throws(() => jogo.abrirConta('nao-existe'), JogadorNaoEncontradoError);
});

cenario('3. Personagem derrotado que tenta atacar lança JogadorDerrotadoError e o alvo não perde vida', () => {
    const mago = heroi('Mago');
    const barbaro = heroi('Barbaro', 2, 'B');
    const duelo = dueloIniciado(mago, barbaro);
    barbaro.receberDano(999, null, duelo.motor, 'continuo');
    const vidaAntes = mago.vida;
    assert.throws(() => barbaro.atacar(mago, 20, duelo.motor), JogadorDerrotadoError);
    assert.equal(mago.vida, vidaAntes);
});

cenario('4. Martelo do Julgamento em recarga lança HabilidadeEmRecargaError e volta após a recarga', () => {
    const paladino = heroi('Paladino');
    const guerreiro = heroi('Guerreiro', 2, 'B');
    const duelo = dueloIniciado(paladino, guerreiro);
    const martelo = paladino.habilidades.find((h) => h.nome === 'Martelo do Julgamento')!;
    martelo.executar(paladino, guerreiro, duelo.motor);
    assert.throws(
        () => martelo.executar(paladino, guerreiro, duelo.motor),
        (erro:unknown) => erro instanceof HabilidadeEmRecargaError && erro.turnosRestantes === 4,
    );
    for (let turno = 0; turno < 4; turno++) paladino.reduzirRecargas();
    assert.doesNotThrow(() => martelo.executar(paladino, guerreiro, duelo.motor));
});

cenario('5. Raid com menos de 4 heróis ou duelo do personagem contra si lança BatalhaInvalidaError', () => {
    assert.throws(() => raidIniciada([heroi('Guerreiro'), heroi('Curandeiro'), heroi('Mago')]), BatalhaInvalidaError);
    const jogo = new Jogo(new RepositorioEmMemoria());
    jogo.criarConta('1');
    jogo.cadastrarPersonagem('1', 'Mago', 'Merlin');
    const mesmo = { idConta: '1', classe: 'Mago' as const };
    assert.throws(() => jogo.iniciarDuelo(mesmo, mesmo, 'jogador'), BatalhaInvalidaError);
});

// Cenários 6, 7 e extras: habilidades, passivas e status.

cenario('6. Grito de Guerra provoca os inimigos por 2 turnos e fica 6 turnos em recarga', () => {
    const guerreiro = heroi('Guerreiro', 1);
    const raid = raidIniciada([guerreiro, heroi('Curandeiro', 1), heroi('Mago', 1), heroi('Assassino', 1)]);
    const chefe = raid.motor.equipes[1].membros[0];
    const grito = guerreiro.habilidades.find((h) => h.nome === 'Grito de Guerra')!;
    grito.executar(guerreiro, null, raid.motor);
    const provocacao = chefe.efeitos.buscar('Provocado');
    assert.ok(provocacao, 'o chefe deveria estar provocado');
    assert.equal(provocacao.aplicador, guerreiro);
    assert.equal(provocacao.duracao, 2);
    assert.equal(grito.recargaAtual, 6);
});

cenario('7. Cura em aliado quase cheio para no máximo de vida', () => {
    const curandeiro = heroi('Curandeiro');
    const guerreiro = heroi('Guerreiro', 2, 'B');
    const duelo = dueloIniciado(curandeiro, guerreiro);
    curandeiro.receberDano(5, null, duelo.motor, 'continuo');
    curandeiro.habilidades.find((h) => h.nome === 'Cura')!.executar(curandeiro, curandeiro, duelo.motor);
    assert.equal(curandeiro.vida, curandeiro.vidaMaxima);
});

cenario('Extra: Purificar remove Veneno e Sangramento, mas não o Stun', () => {
    const curandeiro = heroi('Curandeiro');
    const assassino = heroi('Assassino', 2, 'B');
    const duelo = dueloIniciado(curandeiro, assassino);
    for (const efeito of [new Veneno(assassino), new Sangramento(assassino), new Atordoamento(assassino)]) {
        curandeiro.efeitos.aplicar(efeito, duelo.motor);
    }
    curandeiro.habilidades.find((h) => h.nome === 'Purificar')!.executar(curandeiro, curandeiro, duelo.motor);
    assert.equal(curandeiro.efeitos.possui('Veneno'), false);
    assert.equal(curandeiro.efeitos.possui('Sangramento'), false);
    assert.equal(curandeiro.efeitos.possui('Atordoado'), true);
});

cenario('Extra: Esperança dá 50% a mais de cura em aliado abaixo de 30% de vida', () => {
    const curandeiro = heroi('Curandeiro');
    const guerreiro = heroi('Guerreiro', 2, 'B');
    const duelo = dueloIniciado(curandeiro, guerreiro);
    curandeiro.receberDano(80, null, duelo.motor, 'continuo');
    const vidaAntes = curandeiro.vida;
    curandeiro.habilidades.find((h) => h.nome === 'Cura')!.executar(curandeiro, curandeiro, duelo.motor);
    assert.equal(curandeiro.vida - vidaAntes, Math.ceil(25 * 1.5));
});

cenario('Extra: Assassino abre a rodada 1 pela Emboscada', () => {
    const duelo = dueloIniciado(heroi('Mago'), heroi('Assassino', 2, 'B'));
    assert.equal(duelo.motor.combatenteDaVez?.tipo, 'Assassino');
});

// Cenários 8 a 10 e extras: modos, progressão e ambientes.

cenario('8. Raid sem tanque ou sem Curandeiro lança BatalhaInvalidaError dizendo o que falta', () => {
    assert.throws(
        () => raidIniciada([heroi('Mago'), heroi('Curandeiro'), heroi('Barbaro'), heroi('Assassino')]),
        (erro:unknown) => erro instanceof BatalhaInvalidaError && erro.message.includes('tanque'),
    );
    assert.throws(
        () => raidIniciada([heroi('Guerreiro'), heroi('Paladino'), heroi('Mago'), heroi('Assassino')]),
        (erro:unknown) => erro instanceof BatalhaInvalidaError && erro.message.includes('Curandeiro'),
    );
});

cenario('9. Concluir a Masmorra dá 5 XP, sobe ao nível 2 e o nível continua salvo ao recarregar', () => {
    const repositorio = new RepositorioEmMemoria();
    const jogo = new Jogo(repositorio);
    jogo.criarConta('1');
    jogo.cadastrarPersonagem('1', 'Guerreiro', 'Bruno');
    jogo.cadastrarPersonagem('1', 'Curandeiro', 'Clara');
    jogo.iniciarMasmorra('1', ['Guerreiro', 'Curandeiro'], 'ia-atenta');
    const estado = jogo.avancarAteVezDoJogador();
    assert.equal(estado.resultado?.motivo, 'Masmorra concluída!');
    const recarregado = new Jogo(repositorio).abrirConta('1');
    for (const personagem of recarregado.personagens) {
        assert.equal(personagem.xp, 5);
        assert.equal(personagem.nivel, 2);
    }
});

cenario('10. Sangramento dura 4 turnos na Cripta Sombria e 3 no Duelo', () => {
    const masmorra = masmorraIniciada([heroi('Guerreiro'), heroi('Curandeiro')]);
    const naCripta = masmorra.motor.equipes[0].membros[0];
    naCripta.efeitos.aplicar(new Sangramento(null), masmorra.motor);
    assert.equal(naCripta.efeitos.buscar('Sangramento')?.duracao, 4);

    const duelo = dueloIniciado(heroi('Mago'), heroi('Barbaro', 2, 'B'));
    const naArena = duelo.motor.equipes[0].membros[0];
    naArena.efeitos.aplicar(new Sangramento(null), duelo.motor);
    assert.equal(naArena.efeitos.buscar('Sangramento')?.duracao, 3);
});

cenario('Extra: Stun no chefe adia o golpe anunciado em 1 turno', () => {
    const guerreiro = heroi('Guerreiro', 1);
    const raid = raidIniciada([guerreiro, heroi('Curandeiro', 1), heroi('Mago', 1), heroi('Assassino', 1)]);
    const motor = raid.motor;
    const chefe = motor.equipes[1].membros[0];
    const esmagador = chefe.habilidades.find((h) => h.nome === 'Golpe Esmagador')!;
    let atordoou = false;
    while (!raid.terminou && !atordoou) {
        if (!motor.aguardandoJogador) {
            motor.avancarTurnoIA();
            continue;
        }
        const ator = motor.combatenteDaVez!;
        const golpeAtordoante = guerreiro.habilidades.find((h) => h.nome === 'Golpe Atordoante')!;
        if (ator === guerreiro && chefe.golpeAnunciado && golpeAtordoante.disponivel) {
            motor.executarAcao({ habilidade: golpeAtordoante, alvo: chefe });
            atordoou = true;
        } else {
            motor.executarAcao({ habilidade: ator.ataqueBasico, alvo: chefe });
        }
    }
    while (motor.combatenteDaVez !== chefe) {
        if (motor.aguardandoJogador) motor.executarAcao({ habilidade: motor.combatenteDaVez!.ataqueBasico, alvo: chefe });
        else motor.avancarTurnoIA();
    }
    const adiado = raid.registro.eventos.some((evento) => evento.mensagem.includes('adiado em 1 turno pelo Stun'));
    assert.ok(adiado, 'o registro deveria mostrar o golpe adiado pelo Stun');
    assert.equal(chefe.golpeAnunciado?.habilidade, esmagador, 'o golpe anunciado deveria continuar ativo para este turno');
    assert.equal(esmagador.recargaAtual, 0);

    motor.avancarTurnoIA();
    assert.equal(chefe.golpeAnunciado, null, 'o golpe anunciado deveria ter sido disparado no turno seguinte');
    assert.equal(esmagador.recargaAtual, esmagador.recarga);
});

// Cenários dos ambientes: eventos de rodada, iniciativa e bônus de classe.

// Avança a luta com ataques básicos no alvo até a rodada pedida começar.
function avancarAteRodada(modo:Raid | Masmorra, rodada:number, alvo:Jogador):void {
    const motor = modo.motor;
    while (!modo.terminou && motor.rodada < rodada) {
        if (motor.aguardandoJogador) motor.executarAcao({ habilidade: motor.combatenteDaVez!.ataqueBasico, alvo });
        else motor.avancarTurnoIA();
    }
}

cenario('11. Covil de Brasas: erupção avisada na rodada 3 fere todos os vivos na rodada 4', () => {
    const raid = raidIniciada([heroi('Guerreiro', 1), heroi('Curandeiro', 1), heroi('Mago', 1), heroi('Assassino', 1)]);
    const chefe = raid.motor.equipes[1].membros[0];
    avancarAteRodada(raid, 4, chefe);
    const eventos = raid.registro.eventos;
    const erupcoes = eventos.filter((evento) => evento.mensagem.startsWith('Erupção!'));
    assert.equal(erupcoes.length, 1, 'deveria haver exatamente uma erupção até a rodada 4');
    assert.equal(erupcoes[0].rodada, 4);
    assert.ok(eventos.some((evento) => evento.rodada === 3 && evento.mensagem.includes('erupção vem na próxima rodada')));
    const inicio = eventos.indexOf(erupcoes[0]) + 1;
    const vivos = raid.motor.equipes[0].vivos.length + raid.motor.equipes[1].vivos.length;
    const danos = eventos.slice(inicio, inicio + vivos);
    assert.ok(danos.every((evento) => evento.tipo === 'dano'), 'cada vivo deveria sofrer o dano da erupção');
});

cenario('12. Cripta Sombria: na rodada 3 a ordem se inverte e o chefe não é afetado', () => {
    const masmorra = masmorraIniciada([heroi('Guerreiro', 1), heroi('Curandeiro', 1)]);
    const [esqueleto, aranha] = masmorra.motor.equipes[1].membros;
    assert.equal(masmorra.motor.filaDaRodada[0], aranha, 'na rodada 1 a Aranha (iniciativa 8) age primeiro');
    avancarAteRodada(masmorra, 3, esqueleto);
    const fila = masmorra.motor.filaDaRodada;
    assert.equal(fila[fila.length - 1], aranha, 'na escuridão a Aranha, a mais rápida, age por último');

    const cripta = masmorra.cenario;
    const guardiao = new GuardiaoCaido('guardiao-teste');
    assert.equal(cripta.ajustarIniciativa(guardiao, 10, 3), 10);
    assert.equal(cripta.ajustarIniciativa(aranha, 8, 2), 8);
});

cenario('13. Ambiente dá +10% de dano só à classe favorecida e nada no Duelo', () => {
    const mago = heroi('Mago');
    const assassino = heroi('Assassino');
    const covil = new CovilDeBrasas();
    const cripta = new CriptaSombria();
    assert.ok(Math.abs(covil.ajustarDano(mago, 20) - 22) < 1e-9);
    assert.equal(covil.ajustarDano(assassino, 20), 20);
    assert.ok(Math.abs(cripta.ajustarDano(assassino, 20) - 22) < 1e-9);
    assert.equal(cripta.ajustarDano(mago, 20), 20);
    assert.equal(new ArenaNeutra().ajustarDano(mago, 20), 20);
});

cenario('14. A faixa de aviso da tela mostra a erupção da próxima rodada', () => {
    const jogo = new Jogo(new RepositorioEmMemoria());
    jogo.criarConta('1');
    for (const classe of ['Guerreiro', 'Curandeiro', 'Mago', 'Assassino'] as ClasseHeroi[]) jogo.cadastrarPersonagem('1', classe, classe);
    let estado = jogo.iniciarRaid('1', ['Guerreiro', 'Curandeiro', 'Mago', 'Assassino'], 'ia-atenta');
    while (!estado.resultado && estado.rodada < 3) estado = jogo.avancarTurnoIA();
    assert.ok(estado.avisos.some((aviso) => aviso.startsWith('Erupção na próxima rodada')), `avisos: ${estado.avisos.join(' | ')}`);
});

// Executa todos os cenários e sai com erro se algum falhar.
process.exitCode = executarTodos() > 0 ? 1 : 0;

(function () {
  "use strict";
  const factories = {
    'game/balanceamento.js': function (module, exports, require) {
"use strict";
// Todos os números do jogo, tirados da planilha. Valores ainda abertos têm "A CALIBRAR".
Object.defineProperty(exports, "__esModule", { value: true });
exports.MASMORRA = exports.PROGRESSAO = exports.AMBIENTES = exports.AMEACA = exports.CHEFES = exports.INIMIGOS = exports.HABILIDADES = exports.EFEITOS = exports.PASSIVAS = exports.REGRAS = exports.CLASSES = void 0;
// Atributos e papel de cada classe de herói (aba Classes).
exports.CLASSES = {
    Guerreiro: { nomeExibicao: 'Guerreiro', papel: 'tanque', vida: 110, ataque: 16, defesa: 6, velocidade: 5 },
    Paladino: { nomeExibicao: 'Paladino', papel: 'tanque', vida: 115, ataque: 17, defesa: 7, velocidade: 3 },
    Curandeiro: { nomeExibicao: 'Curandeiro', papel: 'suporte', vida: 95, ataque: 12, defesa: 4, velocidade: 5 },
    Mago: { nomeExibicao: 'Mago', papel: 'dano', vida: 85, ataque: 12, defesa: 3, velocidade: 6 },
    Barbaro: { nomeExibicao: 'Bárbaro', papel: 'dano', vida: 95, ataque: 16, defesa: 4, velocidade: 5 },
    Assassino: { nomeExibicao: 'Assassino', papel: 'dano', vida: 90, ataque: 19, defesa: 3, velocidade: 9 },
};
// Regras gerais (aba Regras).
exports.REGRAS = {
    // Dano líquido nunca fica abaixo deste valor depois da defesa.
    danoMinimo: 1,
    // Rodadas máximas por luta (Duelo e Raid) ou por estágio (Masmorra).
    limiteDeRodadas: 30,
};
// Passivas das classes.
exports.PASSIVAS = {
    // Guerreiro: fração do Ataque do agressor devolvida enquanto provoca.
    contraAtaque: 0.3,
    // Paladino: redução de dano concedida aos aliados vivos.
    baluarte: 0.1,
    // Curandeiro: limite de vida (fração) para a Esperança agir.
    esperancaLimiteVida: 0.3,
    // Curandeiro: multiplicador da cura pela Esperança.
    esperancaMultiplicador: 1.5,
    // Mago: bônus sobre o dano restante da Queimadura detonada pelo Raio Arcano.
    pavioCurtoBonus: 0.25,
    // Bárbaro: carga máxima do Dor é Poder.
    dorEPoderCargaMaxima: 15,
    // Bárbaro: bônus máximo com a carga cheia. A CALIBRAR.
    dorEPoderBonusMaximo: 0.15,
    // Assassino: iniciativa extra na rodada 1 (Emboscada).
    emboscada: 3,
    // Assassino: multiplicador do Golpe pelas Costas em alvo atordoado ou focado em outro herói.
    pelasCostas: 1.5,
};
// Efeitos de status (aba Regras).
exports.EFEITOS = {
    veneno: { danoPorCarga: 5, duracao: 3, cargasMaximas: 3 },
    queimadura: { dano: 8, duracao: 2, duracaoMaxima: 4 },
    sangramento: { dano: 6, duracao: 3, modificadorDeCura: 0.5 },
    atordoamento: { duracao: 1, imunidadeDoChefe: 2 },
    provocacao: { duracao: 2 },
    intocavel: { duracao: 1 },
    frenesi: { duracao: 2, bonusDeAtaque: 0.3, custoDeVida: 10 },
    reducaoGritoDeGuerra: { percentual: 0.15, duracao: 2 },
    reducaoChamadoSagrado: { percentual: 0.3, duracao: 2 },
    esquiva: { duracao: 1 },
    // A CALIBRAR: o amigo sugeriu 25 (a planilha dizia 40).
    marcaDaCinza: { duracao: 2, dano: 25 },
};
// Habilidades de heróis e inimigos (aba Habilidades e aba Inimigos).
exports.HABILIDADES = {
    gritoDeGuerra: { nome: 'Grito de Guerra', descricao: 'Provoca todos os inimigos por 2 turnos e reduz o dano recebido em 15%.', recarga: 6, valor: 0, nivel: 1 },
    golpeAtordoante: { nome: 'Golpe Atordoante', descricao: 'Causa 20 de dano e atordoa o alvo por 1 turno.', recarga: 5, valor: 20, nivel: 1 },
    golpeDilacerante: { nome: 'Golpe Dilacerante', descricao: 'Causa 14 de dano e aplica Sangramento por 3 turnos.', recarga: 3, valor: 14, nivel: 2 },
    chamadoSagrado: { nome: 'Chamado Sagrado', descricao: 'Provoca um inimigo por 2 turnos e reduz o dano recebido em 30%.', recarga: 5, valor: 0, nivel: 1 },
    marteloDoJulgamento: { nome: 'Martelo do Julgamento', descricao: 'Causa 24 de dano ignorando a defesa.', recarga: 4, valor: 24, nivel: 1 },
    intocavel: { nome: 'Intocável', descricao: 'Fica imune a dano até o fim do próximo turno.', recarga: 7, valor: 0, nivel: 2 },
    bolaDeFogo: { nome: 'Bola de Fogo', descricao: 'Causa 32 de dano e aplica Queimadura por 2 turnos.', recarga: 3, valor: 32, nivel: 1 },
    raioArcano: { nome: 'Raio Arcano', descricao: 'Causa 22 de dano. Em alvo queimado, detona a Queimadura.', recarga: 2, valor: 22, nivel: 1 },
    chuvaDeMeteoros: { nome: 'Chuva de Meteoros', descricao: 'Causa 15 de dano em todos os inimigos.', recarga: 5, valor: 15, nivel: 2 },
    cura: { nome: 'Cura', descricao: 'Cura 25 de vida de um aliado ou de si mesmo.', recarga: 3, valor: 25, nivel: 1 },
    purificar: { nome: 'Purificar', descricao: 'Remove Veneno, Queimadura, Sangramento e a Marca da Cinza.', recarga: 3, valor: 0, nivel: 1 },
    curaEmGrupo: { nome: 'Cura em Grupo', descricao: 'Cura 12 de vida de todos os aliados.', recarga: 5, valor: 12, nivel: 2 },
    golpeBrutal: { nome: 'Golpe Brutal', descricao: 'Causa 28 de dano.', recarga: 2, valor: 28, nivel: 1 },
    frenesi: { nome: 'Frenesi', descricao: 'Custa 10 de vida e aumenta o ataque em 30% por 2 turnos.', recarga: 5, valor: 0, nivel: 1 },
    redemoinho: { nome: 'Redemoinho', descricao: 'Causa 16 de dano em todos os inimigos.', recarga: 4, valor: 16, nivel: 2 },
    golpePelasCostas: { nome: 'Golpe pelas Costas', descricao: 'Causa 34 de dano, ×1,5 se o alvo estiver atordoado ou focado em outro herói.', recarga: 2, valor: 34, nivel: 1 },
    laminaEnvenenada: { nome: 'Lâmina Envenenada', descricao: 'Causa 16 de dano e aplica uma carga de Veneno.', recarga: 3, valor: 16, nivel: 1 },
    passoSombrio: { nome: 'Passo Sombrio', descricao: 'Desvia do próximo ataque direto recebido.', recarga: 5, valor: 0, nivel: 2 },
    laminaEnferrujada: { nome: 'Lâmina Enferrujada', descricao: 'Ataque que causa Sangramento por 3 turnos.', recarga: 3, valor: 13, nivel: 1 },
    picada: { nome: 'Picada', descricao: 'Ataque que aplica Veneno.', recarga: 3, valor: 11, nivel: 1 },
    pancadaSismica: { nome: 'Pancada Sísmica', descricao: 'Causa 10 de dano em todos os heróis.', recarga: 4, valor: 10, nivel: 1 },
    golpeDevastador: { nome: 'Golpe Devastador', descricao: 'Golpe telegrafado de 40 de dano em um alvo.', recarga: 3, valor: 40, nivel: 1 },
    soproFlamejante: { nome: 'Sopro Flamejante', descricao: 'Causa 18 de dano em área e aplica Queimadura, que dura mais a cada uso.', recarga: 3, valor: 18, nivel: 1 },
    golpeEsmagador: { nome: 'Golpe Esmagador', descricao: 'Golpe telegrafado de 50 de dano em um alvo.', recarga: 4, valor: 50, nivel: 1 },
    marcaDaCinza: { nome: 'Marca da Cinza', descricao: 'Marca um herói; em 2 turnos explode em todos se não for purificada.', recarga: 6, valor: 0, nivel: 1 },
};
// Atributos dos inimigos (aba Inimigos).
exports.INIMIGOS = {
    esqueleto: { nome: 'Esqueleto', vida: 60, ataque: 13, defesa: 4, velocidade: 5, iniciativa: 5, vidaAoReagrupar: 0.3 },
    aranhaVenenosa: { nome: 'Aranha Venenosa', vida: 45, ataque: 11, defesa: 2, velocidade: 8, iniciativa: 8 },
    golemDePedra: { nome: 'Golem de Pedra', vida: 100, ataque: 14, defesa: 8, velocidade: 2, iniciativa: 2 },
    guardiaoCaido: { nome: 'Guardião Caído', vida: 220, ataque: 18, defesa: 6, velocidade: 4, iniciativa: 10 },
    // A CALIBRAR: vida 400 (planilha) contra cerca de 500 (PDF).
    chefeDaRaid: { nome: 'Chefe da Raid', vida: 400, ataque: 20, defesa: 7, velocidade: 10, iniciativa: 10 },
};
// Regras exclusivas dos chefes.
exports.CHEFES = {
    // Fase de Ira: abaixo desta fração de vida o chefe causa mais dano.
    faseDeIraLimiteVida: 0.5,
    faseDeIraBonus: 0.2,
};
// Pontos de ameaça por dano e por cura. A CALIBRAR.
exports.AMEACA = {
    porPontoDeDano: 1,
    porPontoDeCura: 2,
};
// Ambientes de cada modo (aba Ambientes).
exports.AMBIENTES = {
    arenaNeutra: { nome: 'Arena de Areia Negra', descricao: 'Arena neutra: nada muda.' },
    criptaSombria: {
        nome: 'Cripta Sombria',
        descricao: 'Sangramento dura 1 turno a mais e o Assassino causa 10% a mais de dano. A cada 3 rodadas, a escuridão faz os mais lentos agirem primeiro.',
        turnosExtrasDeSangramento: 1,
        bonusAssassino: 0.1,
        // Rodadas entre uma escuridão e outra (ordem dos turnos invertida). A CALIBRAR.
        intervaloDaEscuridao: 3,
    },
    covilDeBrasas: {
        nome: 'Covil de Brasas',
        descricao: 'Queimadura dura 1 turno a mais e o Mago causa 10% a mais de dano. A cada 4 rodadas, uma erupção causa 8 de dano em todos.',
        turnosExtrasDeQueimadura: 1,
        bonusMago: 0.1,
        // Dano em área de cada erupção. A CALIBRAR.
        danoDaErupcao: 8,
        // Rodadas entre uma erupção e outra. A CALIBRAR.
        intervaloDaErupcao: 4,
    },
};
// Progressão por XP (aba Progressão).
exports.PROGRESSAO = {
    // XP acumulado mínimo de cada nível; o índice 0 é o nível 1.
    xpPorNivel: [0, 5, 10],
    // Nível usado no Duelo (todos entram no máximo jogável).
    nivelDoDuelo: 2,
    xpPorEstagioDaMasmorra: [1, 2, 2],
    xpPorRaidVencida: 5,
};
// Regras da Masmorra.
exports.MASMORRA = {
    // Vida recuperada (fração da máxima) ao vencer um estágio.
    recuperacaoAoVencerEstagio: 0.15,
    // Vida com que o herói caído volta no próximo estágio. A CALIBRAR.
    vidaAoReviver: 0.25,
};

    },
    'game/batalha.js': function (module, exports, require) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Raid = exports.Masmorra = exports.Encontro = exports.REGRAS_DE_COMPOSICAO = exports.Duelo = exports.ModoBatalha = exports.BatalhaAutomatica = exports.RegistroDeCombate = exports.MotorDeTurnos = exports.Equipe = void 0;
exports.validarComposicaoDeClasses = validarComposicaoDeClasses;
// Batalha: turnos, equipes, log e modos de jogo.
const balanceamento_js_1 = require("./balanceamento.js");
const excecoes_js_1 = require("./excecoes.js");
const personagens_js_1 = require("./personagens.js");
const cenarios_js_1 = require("./cenarios.js");
// Um lado da batalha: seus membros e quem os controla.
class Equipe {
    // Cria a equipe.
    constructor(nome, membros, estrategia = null) {
        this._nome = nome;
        this._membros = [...membros];
        this._estrategia = estrategia;
    }
    // Nome exibido do lado.
    get nome() {
        return this._nome;
    }
    // Todos os membros, vivos ou não, na ordem de cadastro.
    get membros() {
        return this._membros;
    }
    // Membros ainda de pé.
    get vivos() {
        return this._membros.filter((membro) => membro.estaVivo());
    }
    // Se todos caíram.
    get foiDerrotada() {
        return this.vivos.length === 0;
    }
    // Se o combatente pertence a esta equipe.
    contem(combatente) {
        return this._membros.includes(combatente);
    }
    // Posição de cadastro do membro, usada no desempate da iniciativa.
    posicaoDe(combatente) {
        return this._membros.indexOf(combatente);
    }
    // Estratégia que decide pelo membro, ou null se o jogador controla.
    estrategiaDe(combatente) {
        return this._estrategia ?? combatente.estrategiaPropria();
    }
}
exports.Equipe = Equipe;
// Controla os turnos de uma luta, passo a passo, como no PDF de ciclo de turno.
class MotorDeTurnos {
    // Cria o motor de uma luta.
    constructor(equipeA, equipeB, cenario, registro, regras, aoTerminar) {
        this._rodada = 0;
        this._filaDaRodada = [];
        this._indiceNaFila = -1;
        this._combatenteDaVez = null;
        this._resultado = null;
        this._ultimaAcao = null;
        this._equipeA = equipeA;
        this._equipeB = equipeB;
        this._cenario = cenario;
        this._registro = registro;
        this._regras = regras;
        this._aoTerminar = aoTerminar;
    }
    // Ambiente da luta.
    get cenario() {
        return this._cenario;
    }
    // Registro de combate.
    get registro() {
        return this._registro;
    }
    // Rodada atual.
    get rodada() {
        return this._rodada;
    }
    // Quem age agora, ou null se a luta acabou.
    get combatenteDaVez() {
        return this._combatenteDaVez;
    }
    // Os dois lados, A primeiro.
    get equipes() {
        return [this._equipeA, this._equipeB];
    }
    // Ordem da rodada atual (inclui quem já caiu, para a fila de turnos).
    get filaDaRodada() {
        return this._filaDaRodada;
    }
    // Resultado, quando a luta termina.
    get resultado() {
        return this._resultado;
    }
    // Última ação executada nesta luta.
    get ultimaAcao() {
        return this._ultimaAcao ? { ...this._ultimaAcao, alvosIds: [...this._ultimaAcao.alvosIds] } : null;
    }
    // Se o combatente da vez espera uma decisão do jogador.
    get aguardandoJogador() {
        return this._combatenteDaVez !== null && this.estrategiaDaVez() === null;
    }
    // Começa a luta: monta a rodada 1 e prepara o primeiro turno.
    iniciar() {
        this.iniciarRodada();
        this.prepararProximoTurno();
    }
    // Aliados vivos, incluindo o próprio combatente.
    aliadosDe(combatente) {
        return this.equipeDe(combatente).vivos;
    }
    // Inimigos vivos.
    inimigosDe(combatente) {
        return this.equipeAdversaria(combatente).vivos;
    }
    // Repassa a cura aos adversários do curador, que ganham ameaça.
    notificarCura(curador, quantidade) {
        this.inimigosDe(curador).forEach((inimigo) => inimigo.perceberCura(curador, quantidade));
    }
    // Passo 5: executa a ação do combatente da vez e avança para o próximo turno.
    executarAcao(acao) {
        const ator = this._combatenteDaVez;
        if (!ator || this._resultado)
            throw new excecoes_js_1.AcaoInvalidaError('a luta já terminou.');
        const alvosIds = this.capturarAlvosDaAcao(ator, acao);
        this._ultimaAcao = {
            atorId: ator.id,
            habilidadeNome: acao.habilidade.nome,
            tipoAlvo: acao.habilidade.tipoAlvo,
            alvoId: acao.alvo?.id ?? null,
            alvosIds,
        };
        acao.habilidade.executar(ator, acao.alvo, this);
        this.finalizarTurno(ator);
        this.prepararProximoTurno();
    }
    capturarAlvosDaAcao(ator, acao) {
        switch (acao.habilidade.tipoAlvo) {
            case 'todosInimigos':
                return this.inimigosDe(ator).map((inimigo) => inimigo.id);
            case 'todosAliados':
                return this.aliadosDe(ator).map((aliado) => aliado.id);
            case 'proprio':
                return [ator.id];
            case 'inimigo':
            case 'aliado':
                return acao.alvo ? [acao.alvo.id] : [];
        }
    }
    // Pede à IA a ação do combatente da vez e a executa.
    avancarTurnoIA() {
        const ator = this._combatenteDaVez;
        const estrategia = this.estrategiaDaVez();
        if (!ator || !estrategia)
            throw new excecoes_js_1.AcaoInvalidaError('é a vez do jogador, não da máquina.');
        this.executarAcao(estrategia.decidir(ator, this));
    }
    // Equipe a que o combatente pertence.
    equipeDe(combatente) {
        return this._equipeA.contem(combatente) ? this._equipeA : this._equipeB;
    }
    // Estratégia de quem está na vez.
    estrategiaDaVez() {
        if (!this._combatenteDaVez)
            return null;
        return this.equipeDe(this._combatenteDaVez).estrategiaDe(this._combatenteDaVez);
    }
    // Lado adversário do combatente.
    equipeAdversaria(combatente) {
        return this._equipeA.contem(combatente) ? this._equipeB : this._equipeA;
    }
    // Começa uma rodada, dispara o evento do ambiente e ordena os vivos pela iniciativa.
    iniciarRodada() {
        this._rodada += 1;
        this._registro.definirRodada(this._rodada);
        if (this._rodada > this._regras.limiteDeRodadas) {
            this.encerrar(this._regras.resultadoNoLimite(this._equipeA, this._equipeB));
            return;
        }
        this._registro.registrar('rodada', `Rodada ${this._rodada}.`);
        this._indiceNaFila = -1;
        this._cenario.aoIniciarRodada([...this._equipeA.vivos, ...this._equipeB.vivos], this);
        this.verificarFim();
        if (this._resultado)
            return;
        const vivos = [...this._equipeA.vivos, ...this._equipeB.vivos];
        this._filaDaRodada = vivos.sort((a, b) => this.compararIniciativa(a, b));
    }
    // Iniciativa do combatente nesta rodada, já ajustada pelo ambiente.
    iniciativaNaRodada(combatente) {
        return this._cenario.ajustarIniciativa(combatente, combatente.iniciativa(this._rodada), this._rodada);
    }
    // Comparação da ordem: maior iniciativa, depois lado A, depois ordem de cadastro.
    compararIniciativa(a, b) {
        const porIniciativa = this.iniciativaNaRodada(b) - this.iniciativaNaRodada(a);
        if (porIniciativa !== 0)
            return porIniciativa;
        const ladoA = Number(this._equipeA.contem(b)) - Number(this._equipeA.contem(a));
        if (ladoA !== 0)
            return ladoA;
        return this.equipeDe(a).posicaoDe(a) - this.equipeDe(b).posicaoDe(b);
    }
    // Avança pela fila até achar alguém que precise decidir uma ação.
    prepararProximoTurno() {
        this._combatenteDaVez = null;
        while (!this._resultado) {
            this._indiceNaFila += 1;
            if (this._indiceNaFila >= this._filaDaRodada.length) {
                this.iniciarRodada();
                continue;
            }
            const ator = this._filaDaRodada[this._indiceNaFila];
            if (!ator.estaVivo())
                continue;
            this._combatenteDaVez = ator;
            this._registro.registrar('turno', `Vez de ${ator.nome}.`);
            ator.reduzirRecargas();
            ator.efeitos.aoIniciarTurno(this);
            if (!ator.estaVivo()) {
                this.verificarFim();
                continue;
            }
            this.verificarFim();
            if (this._resultado)
                return;
            if (ator.efeitos.possui('Atordoado')) {
                ator.efeitos.remover('Atordoado');
                this._registro.registrar('efeito', `${ator.nome} está atordoado e perde a vez.`);
                ator.aoPerderTurnoPorAtordoamento(this);
                this.finalizarTurno(ator);
                continue;
            }
            return;
        }
        this._combatenteDaVez = null;
    }
    // Passo 6: durações −1, ganchos de fim de turno e checagem de vitória.
    finalizarTurno(ator) {
        ator.efeitos.aoFinalizarTurno(this);
        ator.aoFimDoTurno(this);
        this.verificarFim();
    }
    // Pergunta ao modo se alguém venceu.
    verificarFim() {
        if (this._resultado)
            return;
        const resultado = this._regras.avaliarVitoria(this._equipeA, this._equipeB);
        if (resultado)
            this.encerrar(resultado);
    }
    // Fecha a luta e avisa o modo.
    encerrar(resultado) {
        this._resultado = resultado;
        this._combatenteDaVez = null;
        this._registro.registrar('resultado', resultado.motivo);
        this._aoTerminar(resultado);
    }
}
exports.MotorDeTurnos = MotorDeTurnos;
// Log da batalha: guarda os eventos e avisa quem estiver ouvindo.
class RegistroDeCombate {
    constructor() {
        this._eventos = [];
        this._ouvintes = [];
        this._rodada = 0;
    }
    // Todos os eventos registrados até agora, do mais antigo ao mais novo.
    get eventos() {
        return this._eventos;
    }
    // Atualiza a rodada carimbada nos próximos eventos.
    definirRodada(rodada) {
        this._rodada = rodada;
    }
    // Registra um evento e repassa para todos os ouvintes.
    registrar(tipo, mensagem) {
        const evento = { tipo, mensagem, rodada: this._rodada };
        this._eventos.push(evento);
        this._ouvintes.forEach((ouvinte) => ouvinte(evento));
    }
    // Passa a ouvir os eventos novos.
    assinar(ouvinte) {
        this._ouvintes.push(ouvinte);
        return () => {
            const indice = this._ouvintes.indexOf(ouvinte);
            if (indice >= 0)
                this._ouvintes.splice(indice, 1);
        };
    }
}
exports.RegistroDeCombate = RegistroDeCombate;
// Batalha automática: o sistema decide as ações de todos os combatentes.
class BatalhaAutomatica {
    // Recebe a função que monta cada partida.
    constructor(criarModo) {
        this._criarModo = criarModo;
    }
    // Avança todos os turnos de um modo já iniciado até a partida acabar.
    static executarAteOFim(modo) {
        while (!modo.terminou)
            modo.motor.avancarTurnoIA();
    }
    // Executa uma partida completa e devolve o modo, para consultar resultado e registro.
    executar() {
        const modo = this._criarModo();
        modo.iniciar();
        BatalhaAutomatica.executarAteOFim(modo);
        return modo;
    }
    // Executa várias partidas e resume os resultados.
    simular(partidas) {
        const relatorio = { partidas, vitoriasDoLadoA: 0, vitoriasDoLadoB: 0, empates: 0, mediaDeRodadas: 0 };
        let somaDeRodadas = 0;
        for (let i = 0; i < partidas; i++) {
            const modo = this.executar();
            const resultado = modo.resultadoFinal;
            const [ladoA] = modo.motor.equipes;
            if (!resultado?.vencedora)
                relatorio.empates += 1;
            else if (resultado.vencedora === ladoA)
                relatorio.vitoriasDoLadoA += 1;
            else
                relatorio.vitoriasDoLadoB += 1;
            somaDeRodadas += modo.motor.rodada;
        }
        relatorio.mediaDeRodadas = somaDeRodadas / partidas;
        return relatorio;
    }
}
exports.BatalhaAutomatica = BatalhaAutomatica;
// Base abstrata dos modos de batalha.
class ModoBatalha {
    // Cria o modo com ambiente e registro.
    constructor(cenario, registro) {
        this._motor = null;
        this._resultadoFinal = null;
        this._cenario = cenario;
        this._registro = registro;
    }
    // Ambiente do modo.
    get cenario() {
        return this._cenario;
    }
    // Registro de combate da partida.
    get registro() {
        return this._registro;
    }
    // Motor da luta em andamento.
    get motor() {
        if (!this._motor)
            throw new excecoes_js_1.AcaoInvalidaError('a batalha ainda não começou.');
        return this._motor;
    }
    // Resultado da partida inteira, quando ela acaba.
    get resultadoFinal() {
        return this._resultadoFinal;
    }
    // Se a partida acabou.
    get terminou() {
        return this._resultadoFinal !== null;
    }
    // Valida os participantes e começa a primeira luta.
    iniciar() {
        this.validarParticipantes();
        this._registro.registrar('aviso', `${this.nome} em ${this._cenario.nome}: ${this._cenario.descricao}`);
        this.iniciarLuta(...this.montarPrimeiraLuta());
    }
    // Regra de vitória padrão: vence quem ainda tem alguém de pé; se os dois lados caem juntos, é empate.
    condicaoDeVitoria(equipeA, equipeB) {
        if (equipeA.foiDerrotada && equipeB.foiDerrotada)
            return { vencedora: null, motivo: 'Empate: os dois lados caíram.' };
        if (equipeB.foiDerrotada)
            return { vencedora: equipeA, motivo: `${equipeA.nome} venceu!` };
        if (equipeA.foiDerrotada)
            return { vencedora: equipeB, motivo: `${equipeB.nome} venceu!` };
        return null;
    }
    // O que fazer quando uma luta termina.
    aoTerminarLuta(resultado) {
        this.encerrar(resultado);
    }
    // Cria o motor de uma luta e a inicia.
    iniciarLuta(equipeA, equipeB) {
        this._motor = new MotorDeTurnos(equipeA, equipeB, this._cenario, this._registro, {
            limiteDeRodadas: balanceamento_js_1.REGRAS.limiteDeRodadas,
            avaliarVitoria: (a, b) => this.condicaoDeVitoria(a, b),
            resultadoNoLimite: (a, b) => this.resultadoNoLimiteDeRodadas(a, b),
        }, (resultado) => this.aoTerminarLuta(resultado));
        this._motor.iniciar();
    }
    // Fecha a partida com o resultado final.
    encerrar(resultado) {
        this._resultadoFinal = resultado;
    }
}
exports.ModoBatalha = ModoBatalha;
// Duelo: dois heróis, um contra o outro, na Arena de Areia Negra.
class Duelo extends ModoBatalha {
    // Cria o duelo entre dois heróis.
    constructor(desafiante, desafiado, registro, iaDesafiado = null, iaDesafiante = null) {
        super(new cenarios_js_1.ArenaNeutra(), registro);
        this._desafiante = desafiante;
        this._desafiado = desafiado;
        this._iaDesafiado = iaDesafiado;
        this._iaDesafiante = iaDesafiante;
    }
    // Nome do modo.
    get nome() {
        return 'Duelo';
    }
    // O mesmo personagem não pode estar nos dois lados.
    validarParticipantes() {
        if (this._desafiante.id === this._desafiado.id || this._desafiante === this._desafiado) {
            throw new excecoes_js_1.BatalhaInvalidaError('o mesmo personagem não pode lutar dos dois lados do duelo.');
        }
    }
    // Um herói de cada lado.
    montarPrimeiraLuta() {
        return [
            new Equipe(this._desafiante.nome, [this._desafiante], this._iaDesafiante),
            new Equipe(this._desafiado.nome, [this._desafiado], this._iaDesafiado),
        ];
    }
    // No Duelo, o limite de rodadas dá empate.
    resultadoNoLimiteDeRodadas() {
        return { vencedora: null, motivo: 'Empate: limite de rodadas atingido.' };
    }
}
exports.Duelo = Duelo;
// Fonte única das regras de composição, usada pelo motor e pela tela de seleção.
exports.REGRAS_DE_COMPOSICAO = {
    duelo: { quantidade: 2, papeis: {}, classesObrigatorias: [], classesDistintas: false },
    raid: { quantidade: 4, papeis: { tanque: 1, dano: 2 }, classesObrigatorias: ['Curandeiro'], classesDistintas: true },
    masmorra: { quantidade: 2, papeis: {}, classesObrigatorias: [], classesDistintas: true },
};
const NOME_MODO = {
    duelo: 'Duelo',
    raid: 'Raid',
    masmorra: 'Masmorra',
};
function nomeDoPapel(papel) {
    return { tanque: 'tanque', suporte: 'suporte', dano: 'dano' }[papel];
}
function avaliarComposicao(nome, classes, regras) {
    if (classes.length !== regras.quantidade) {
        return { valid: false, message: `${nome} precisa de ${regras.quantidade} heróis (você escolheu ${classes.length}).` };
    }
    if (regras.classesDistintas && new Set(classes).size !== classes.length) {
        return { valid: false, message: `${nome} não aceita classes repetidas.` };
    }
    const faltando = [];
    for (const [papel, minimo] of Object.entries(regras.papeis)) {
        const quantos = classes.filter((classe) => balanceamento_js_1.CLASSES[classe].papel === papel).length;
        if (quantos < minimo)
            faltando.push(`${minimo} de ${nomeDoPapel(papel)}`);
    }
    for (const classe of regras.classesObrigatorias) {
        if (!classes.includes(classe))
            faltando.push(`um ${balanceamento_js_1.CLASSES[classe].nomeExibicao}`);
    }
    if (faltando.length > 0)
        return { valid: false, message: `falta ${faltando.join(', ')} na equipe.` };
    return { valid: true, message: nome === 'Raid' ? 'Composição válida para a Raid.' : 'Equipe válida para este modo.' };
}
function validarComposicaoDeClasses(modo, classes) {
    return avaliarComposicao(NOME_MODO[modo], classes, exports.REGRAS_DE_COMPOSICAO[modo]);
}
// Base abstrata dos modos de heróis contra inimigos (Raid e Masmorra).
class Encontro extends ModoBatalha {
    // Cria o encontro com os heróis do jogador.
    constructor(herois, cenario, registro, aoConcluir, iaDosHerois) {
        super(cenario, registro);
        this._concluido = false;
        this._xpGanhoConcedido = 0;
        this._herois = [...herois];
        this._aoConcluir = aoConcluir;
        this._iaDosHerois = iaDosHerois;
    }
    // Heróis do encontro.
    get herois() {
        return this._herois;
    }
    // XP por herói creditado ao encerrar o encontro.
    get xpGanhoConcedido() {
        return this._xpGanhoConcedido;
    }
    // Se o encontro já entregou a recompensa final.
    get recompensaCreditada() {
        return this._concluido && this._xpGanhoConcedido > 0;
    }
    // Confere quantidade, classes repetidas, papéis e classes obrigatórias.
    validarParticipantes() {
        const classes = this._herois.map((heroi) => heroi.classe);
        const resultado = avaliarComposicao(this.nome, classes, this.regrasDeComposicao);
        if (!resultado.valid)
            throw new excecoes_js_1.BatalhaInvalidaError(resultado.message);
    }
    // Equipe dos heróis para uma luta.
    criarEquipeDosHerois() {
        return new Equipe('Heróis', this._herois, this._iaDosHerois);
    }
    // Equipe de inimigos para uma luta.
    criarEquipeDeInimigos(nome, inimigos) {
        return new Equipe(nome, inimigos);
    }
    // Passar do limite de rodadas é derrota dos heróis.
    resultadoNoLimiteDeRodadas(_herois, inimigos) {
        return { vencedora: inimigos, motivo: 'Derrota: os heróis não venceram dentro do limite de rodadas.' };
    }
    // Encerra a partida e entrega o XP uma única vez.
    concluir(resultado, xpGanho) {
        if (this._concluido)
            return;
        this._concluido = true;
        this._xpGanhoConcedido = xpGanho;
        this.encerrar(resultado);
        if (xpGanho > 0)
            this.registro.registrar('aviso', `Cada herói ganhou ${xpGanho} de XP.`);
        this._aoConcluir(xpGanho, this._herois);
    }
    // Se a equipe vencedora é a dos heróis.
    heroisVenceram(resultado) {
        return resultado.vencedora !== null && resultado.vencedora.membros.some((membro) => this._herois.includes(membro));
    }
}
exports.Encontro = Encontro;
// Masmorra: 2 heróis enfrentam 3 estágios seguidos, o último com o chefe.
class Masmorra extends Encontro {
    // Cria a Masmorra.
    constructor(herois, registro, aoConcluir, iaDosHerois = null, estagioInicial = 1, xpAcumulado = 0, pausarEntreEstagios = false) {
        super(herois, new cenarios_js_1.CriptaSombria(), registro, aoConcluir, iaDosHerois);
        this._estagioPendente = null;
        if (!Number.isInteger(estagioInicial) || estagioInicial < 1 || estagioInicial > Masmorra.ESTAGIOS.length) {
            throw new excecoes_js_1.BatalhaInvalidaError('O estágio salvo da Masmorra é inválido.');
        }
        if (!Number.isFinite(xpAcumulado) || xpAcumulado < 0)
            throw new excecoes_js_1.BatalhaInvalidaError('O XP salvo da Masmorra é inválido.');
        this._indiceDoEstagio = estagioInicial - 1;
        this._xpAcumulado = xpAcumulado;
        this._pausarEntreEstagios = pausarEntreEstagios;
    }
    // Nome do modo.
    get nome() {
        return 'Masmorra';
    }
    // Estágio atual, começando em 1.
    get estagioAtual() {
        return this._indiceDoEstagio + 1;
    }
    // Total de estágios.
    get totalDeEstagios() {
        return Masmorra.ESTAGIOS.length;
    }
    // XP acumulado até o momento nesta incursão da Masmorra.
    get xpAcumulado() {
        return this._xpAcumulado;
    }
    // Resultado do estágio recém-concluído aguardando o jogador avançar.
    get estagioPendente() {
        return this._estagioPendente ? { ...this._estagioPendente } : null;
    }
    // Avança ao próximo estágio após a pausa de vitória intermediária.
    avancarParaProximoEstagio() {
        if (!this._estagioPendente || this.terminou) {
            throw new excecoes_js_1.AcaoInvalidaError('não há próximo estágio aguardando avanço.');
        }
        this._estagioPendente = null;
        this._indiceDoEstagio += 1;
        this.recuperarHerois();
        this.iniciarLuta(...this.montarEstagio());
    }
    // Dois heróis de classes distintas, sem papel ou classe obrigatórios.
    get regrasDeComposicao() {
        return exports.REGRAS_DE_COMPOSICAO.masmorra;
    }
    // Heróis contra o primeiro estágio.
    montarPrimeiraLuta() {
        return this.montarEstagio();
    }
    // Vitória avança de estágio; derrota ou último estágio encerram e entregam o XP.
    aoTerminarLuta(resultado) {
        if (!this.heroisVenceram(resultado)) {
            this._estagioPendente = null;
            this.concluir({ vencedora: resultado.vencedora, motivo: `Derrota na Masmorra: ${resultado.motivo}` }, this._xpAcumulado);
            return;
        }
        const xpDoEstagio = balanceamento_js_1.PROGRESSAO.xpPorEstagioDaMasmorra[this._indiceDoEstagio];
        this._xpAcumulado += xpDoEstagio;
        if (this._indiceDoEstagio === Masmorra.ESTAGIOS.length - 1) {
            this._estagioPendente = null;
            this.concluir({ vencedora: resultado.vencedora, motivo: 'Masmorra concluída!' }, this._xpAcumulado);
            return;
        }
        if (this._pausarEntreEstagios) {
            const estagioConcluido = this._indiceDoEstagio + 1;
            this._estagioPendente = {
                estagioConcluido,
                proximoEstagio: estagioConcluido + 1,
                xpDoEstagio,
                xpAcumulado: this._xpAcumulado,
                motivo: `Estágio 1-${estagioConcluido} concluído!`,
            };
            return;
        }
        this._indiceDoEstagio += 1;
        this.recuperarHerois();
        this.iniciarLuta(...this.montarEstagio());
    }
    // Equipes do estágio atual.
    montarEstagio() {
        const estagio = Masmorra.ESTAGIOS[this._indiceDoEstagio];
        this.registro.registrar('aviso', `${estagio.nome} começa.`);
        return [this.criarEquipeDosHerois(), this.criarEquipeDeInimigos(estagio.nome, estagio.criarInimigos())];
    }
    // Recuperação entre estágios: vivos ganham 15%; caídos voltam com 25%.
    recuperarHerois() {
        for (const heroi of this.herois) {
            const fracao = heroi.estaVivo() ? balanceamento_js_1.MASMORRA.recuperacaoAoVencerEstagio : balanceamento_js_1.MASMORRA.vidaAoReviver;
            heroi.recuperarFracaoDaVida(fracao);
            heroi.prepararNovaLuta();
        }
        this.registro.registrar('cura', 'Os heróis se recuperam antes do próximo estágio.');
    }
}
exports.Masmorra = Masmorra;
// Inimigos de cada estágio. A CALIBRAR.
Masmorra.ESTAGIOS = [
    { nome: 'Estágio 1-1', criarInimigos: () => [new personagens_js_1.Esqueleto('esqueleto-1'), new personagens_js_1.AranhaVenenosa('aranha-1')] },
    { nome: 'Estágio 1-2', criarInimigos: () => [new personagens_js_1.Esqueleto('esqueleto-2'), new personagens_js_1.GolemDePedra('golem-1')] },
    { nome: 'Estágio 1-3 (chefe)', criarInimigos: () => [new personagens_js_1.GuardiaoCaido('guardiao')] },
];
// Raid: 4 heróis contra o Chefe da Raid.
class Raid extends Encontro {
    // Cria a Raid.
    constructor(herois, registro, aoConcluir, iaDosHerois = null) {
        super(herois, new cenarios_js_1.CovilDeBrasas(), registro, aoConcluir, iaDosHerois);
    }
    // Nome do modo.
    get nome() {
        return 'Raid';
    }
    // 4 heróis: 1 tanque, 1 Curandeiro e 2 de dano.
    get regrasDeComposicao() {
        return exports.REGRAS_DE_COMPOSICAO.raid;
    }
    // Heróis contra o chefe.
    montarPrimeiraLuta() {
        return [this.criarEquipeDosHerois(), this.criarEquipeDeInimigos('Covil de Brasas', [new personagens_js_1.ChefeDaRaid('chefe-raid')])];
    }
    // Vitória dá XP; derrota não.
    aoTerminarLuta(resultado) {
        this.concluir(resultado, this.heroisVenceram(resultado) ? balanceamento_js_1.PROGRESSAO.xpPorRaidVencida : 0);
    }
}
exports.Raid = Raid;

    },
    'game/cenarios.js': function (module, exports, require) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CriptaSombria = exports.CovilDeBrasas = exports.ArenaNeutra = exports.CenarioTematico = exports.Cenario = void 0;
// Ambientes de batalha: a base Cenario, seus ganchos e cada ambiente do jogo.
const balanceamento_js_1 = require("./balanceamento.js");
const personagens_js_1 = require("./personagens.js");
// Ambiente de um modo de batalha: cada gancho tem um padrão neutro e cada ambiente sobrescreve só o que muda.
class Cenario {
    // Cria o ambiente com nome e descrição.
    constructor(nome, descricao) {
        this._nome = nome;
        this._descricao = descricao;
    }
    // Nome exibido na tela.
    get nome() {
        return this._nome;
    }
    // Regra do ambiente em uma linha.
    get descricao() {
        return this._descricao;
    }
    // Ajusta a duração de um efeito antes de ele ser guardado no alvo.
    ajustarDuracao(_efeito, turnos) {
        return turnos;
    }
    // Ajusta o dano do atacante depois do `calcularDano()` da classe.
    ajustarDano(_atacante, dano) {
        return dano;
    }
    // Ajusta a iniciativa usada para ordenar a rodada.
    ajustarIniciativa(_combatente, iniciativa, _rodada) {
        return iniciativa;
    }
    // Evento do ambiente no começo da rodada, antes do primeiro turno.
    aoIniciarRodada(_combatentes, _contexto) { }
    // Aviso do ambiente para a faixa da tela, ou null se não há nada a avisar.
    avisoAtual(_rodada) {
        return null;
    }
    // Se a rodada é múltipla do intervalo (rodadas de evento do ambiente).
    static ehRodadaDeEvento(rodada, intervalo) {
        return rodada > 0 && rodada % intervalo === 0;
    }
}
exports.Cenario = Cenario;
// Ambiente temático: um efeito dura mais e uma classe causa mais dano.
class CenarioTematico extends Cenario {
    // Cria o ambiente com o efeito prolongado e a classe favorecida.
    constructor(nome, descricao, efeitoProlongado, turnosExtras, classeFavorecida, bonusDeDano) {
        super(nome, descricao);
        this._efeitoProlongado = efeitoProlongado;
        this._turnosExtras = turnosExtras;
        this._classeFavorecida = classeFavorecida;
        this._bonusDeDano = bonusDeDano;
    }
    // O efeito do ambiente ganha turnos extras; os outros não mudam.
    ajustarDuracao(efeito, turnos) {
        return efeito === this._efeitoProlongado ? turnos + this._turnosExtras : turnos;
    }
    // A classe favorecida causa dano extra.
    ajustarDano(atacante, dano) {
        return this.ehFavorecido(atacante) ? dano * (1 + this._bonusDeDano) : dano;
    }
    // Se o atacante é um herói da classe favorecida.
    ehFavorecido(atacante) {
        return atacante instanceof personagens_js_1.Personagem && atacante.classe === this._classeFavorecida;
    }
}
exports.CenarioTematico = CenarioTematico;
// Ambiente do Duelo: nada muda.
class ArenaNeutra extends Cenario {
    // Cria a Arena de Areia Negra.
    constructor() {
        super(balanceamento_js_1.AMBIENTES.arenaNeutra.nome, balanceamento_js_1.AMBIENTES.arenaNeutra.descricao);
    }
}
exports.ArenaNeutra = ArenaNeutra;
// Ambiente da Raid: erupções periódicas ferem todos; Queimadura dura mais e o Mago causa mais dano.
class CovilDeBrasas extends CenarioTematico {
    // Cria o Covil de Brasas.
    constructor() {
        const dados = balanceamento_js_1.AMBIENTES.covilDeBrasas;
        super(dados.nome, dados.descricao, 'Queimadura', dados.turnosExtrasDeQueimadura, 'Mago', dados.bonusMago);
    }
    // Anuncia a erupção uma rodada antes e a dispara na rodada certa.
    aoIniciarRodada(combatentes, contexto) {
        if (CovilDeBrasas.haveraErupcao(contexto.rodada + 1)) {
            contexto.registro.registrar('aviso', 'O chão do Covil treme: uma erupção vem na próxima rodada!');
        }
        if (CovilDeBrasas.haveraErupcao(contexto.rodada))
            this.entrarEmErupcao(combatentes, contexto);
    }
    // Faixa de aviso: erupção agora ou na próxima rodada.
    avisoAtual(rodada) {
        const dano = balanceamento_js_1.AMBIENTES.covilDeBrasas.danoDaErupcao;
        if (CovilDeBrasas.haveraErupcao(rodada))
            return `Erupção nesta rodada: ${dano} de dano em todos.`;
        if (CovilDeBrasas.haveraErupcao(rodada + 1))
            return `Erupção na próxima rodada: ${dano} de dano em todos.`;
        return null;
    }
    // Se há erupção na rodada.
    static haveraErupcao(rodada) {
        return Cenario.ehRodadaDeEvento(rodada, balanceamento_js_1.AMBIENTES.covilDeBrasas.intervaloDaErupcao);
    }
    // Causa o dano em área da erupção em todos os combatentes vivos.
    entrarEmErupcao(combatentes, contexto) {
        contexto.registro.registrar('aviso', 'Erupção! Brasas jorram do chão do Covil.');
        for (let combatente of combatentes) {
            if (combatente.estaVivo())
                combatente.receberDano(balanceamento_js_1.AMBIENTES.covilDeBrasas.danoDaErupcao, null, contexto, 'area');
        }
    }
}
exports.CovilDeBrasas = CovilDeBrasas;
// Ambiente da Masmorra: nas rodadas de escuridão a ordem se inverte; Sangramento dura mais e o Assassino causa mais dano.
class CriptaSombria extends CenarioTematico {
    // Cria a Cripta Sombria.
    constructor() {
        const dados = balanceamento_js_1.AMBIENTES.criptaSombria;
        super(dados.nome, dados.descricao, 'Sangramento', dados.turnosExtrasDeSangramento, 'Assassino', dados.bonusAssassino);
    }
    // Na escuridão a iniciativa se inverte (os mais lentos agem primeiro); o chefe, senhor da cripta, não é afetado.
    ajustarIniciativa(combatente, iniciativa, rodada) {
        if (!CriptaSombria.estaEscuro(rodada) || combatente instanceof personagens_js_1.Chefe)
            return iniciativa;
        return -iniciativa;
    }
    // Avisa no log quando a escuridão cai.
    aoIniciarRodada(_combatentes, contexto) {
        if (CriptaSombria.estaEscuro(contexto.rodada)) {
            contexto.registro.registrar('aviso', 'As tochas se apagam: na escuridão, os mais lentos agem primeiro (o chefe enxerga no escuro).');
        }
    }
    // Faixa de aviso: escuridão agora ou na próxima rodada.
    avisoAtual(rodada) {
        if (CriptaSombria.estaEscuro(rodada))
            return 'Escuridão: os mais lentos agem primeiro nesta rodada (o chefe enxerga no escuro).';
        if (CriptaSombria.estaEscuro(rodada + 1))
            return 'Escuridão na próxima rodada: a ordem dos turnos vai se inverter.';
        return null;
    }
    // Se a rodada é de escuridão.
    static estaEscuro(rodada) {
        return Cenario.ehRodadaDeEvento(rodada, balanceamento_js_1.AMBIENTES.criptaSombria.intervaloDaEscuridao);
    }
}
exports.CriptaSombria = CriptaSombria;

    },
    'game/efeitos.js': function (module, exports, require) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Veneno = exports.Sangramento = exports.ReducaoDeDano = exports.Queimadura = exports.Provocacao = exports.GerenciadorDeEfeitos = exports.Esquiva = exports.EfeitoMarcaDaCinza = exports.EfeitoIntocavel = exports.EfeitoFrenesi = exports.EfeitoDeDanoContinuo = exports.Atordoamento = exports.Efeito = void 0;
// Efeitos de status (venenos, bônus, provocação...) e quem cuida deles em cada combatente.
const balanceamento_js_1 = require("./balanceamento.js");
// Efeito temporário sobre um combatente (status negativo ou bônus).
class Efeito {
    // Cria o efeito com duração e quem aplicou.
    constructor(duracao, aplicador) {
        this._ignorarProximaReducao = false;
        this._duracao = duracao;
        this._aplicador = aplicador;
    }
    // Turnos restantes.
    get duracao() {
        return this._duracao;
    }
    // Define os turnos restantes, respeitando o máximo do efeito.
    set duracao(turnos) {
        this._duracao = Math.min(turnos, this.duracaoMaxima);
    }
    // Quem aplicou o efeito.
    get aplicador() {
        return this._aplicador;
    }
    // Troca quem aplicou o efeito (ex.: o provocador mais recente vence).
    trocarAplicador(combatente) {
        this._aplicador = combatente;
    }
    // Quantidade de cargas acumuladas.
    get cargas() {
        return 1;
    }
    // Se o efeito causa dano no início do turno (Veneno, Queimadura, Sangramento).
    get ehDanoContinuo() {
        return false;
    }
    // Se o Purificar remove este efeito.
    get removivelPorPurificar() {
        return false;
    }
    // Se o efeito ainda vale.
    get estaAtivo() {
        return this._duracao > 0;
    }
    // Teto de duração do efeito.
    get duracaoMaxima() {
        return Number.POSITIVE_INFINITY;
    }
    // Marca que o efeito foi aplicado no turno do próprio portador, que não conta para a duração.
    marcarAplicadoNoProprioTurno() {
        this._ignorarProximaReducao = true;
    }
    // Tira 1 turno de duração no fim do turno do portador.
    reduzirDuracao() {
        if (this._ignorarProximaReducao) {
            this._ignorarProximaReducao = false;
            return;
        }
        this._duracao -= 1;
    }
    // Regra ao aplicar o mesmo efeito de novo.
    reaplicar(novo) {
        this.duracao = Math.max(this._duracao, novo.duracao);
    }
    // Ação no início do turno do portador (passo 2 do turno).
    aoIniciarTurno(_portador, _contexto) { }
    // Ação quando a duração acaba naturalmente, sem ter sido removido.
    aoExpirar(_portador, _contexto) { }
    // Bônus de ataque concedido, como fração (0,3 = +30%).
    bonusDeAtaque() {
        return 0;
    }
    // Redução do dano recebido, como fração (0,15 = −15%).
    reducaoDeDano() {
        return 0;
    }
    // Multiplicador da cura recebida (1 = sem mudança).
    modificadorDeCura() {
        return 1;
    }
}
exports.Efeito = Efeito;
// Stun: o portador perde a próxima ação.
class Atordoamento extends Efeito {
    // Cria o Stun.
    constructor(aplicador) {
        super(balanceamento_js_1.EFEITOS.atordoamento.duracao, aplicador);
    }
    // Nome do efeito.
    get nome() {
        return 'Atordoado';
    }
    // Reaplicar não acumula nem renova.
    reaplicar() { }
}
exports.Atordoamento = Atordoamento;
// Base dos efeitos que causam dano no início do turno do portador.
class EfeitoDeDanoContinuo extends Efeito {
    // Efeitos de dano contínuo sempre se identificam como tal.
    get ehDanoContinuo() {
        return true;
    }
    // O Purificar remove qualquer dano contínuo.
    get removivelPorPurificar() {
        return true;
    }
    // Causa o dano do turno no portador (passo 2 do turno).
    aoIniciarTurno(portador, contexto) {
        contexto.registro.registrar('dano', `${this.nome} causa dano em ${portador.nome}.`);
        portador.receberDano(this.danoPorTurno(), this.aplicador, contexto, 'continuo');
    }
}
exports.EfeitoDeDanoContinuo = EfeitoDeDanoContinuo;
// Frenesi: ataque +30% enquanto durar.
class EfeitoFrenesi extends Efeito {
    // Cria o Frenesi.
    constructor(aplicador) {
        super(balanceamento_js_1.EFEITOS.frenesi.duracao, aplicador);
    }
    // Nome do efeito.
    get nome() {
        return 'Frenesi';
    }
    // Bônus de ataque do Frenesi.
    bonusDeAtaque() {
        return balanceamento_js_1.EFEITOS.frenesi.bonusDeAtaque;
    }
}
exports.EfeitoFrenesi = EfeitoFrenesi;
// Intocável: o portador não sofre dano de ataques (diretos ou em área) enquanto durar.
class EfeitoIntocavel extends Efeito {
    // Cria o Intocável.
    constructor(aplicador) {
        super(balanceamento_js_1.EFEITOS.intocavel.duracao, aplicador);
    }
    // Nome do efeito.
    get nome() {
        return 'Intocável';
    }
}
exports.EfeitoIntocavel = EfeitoIntocavel;
// Marca da Cinza: se não for purificada, explode em todo o grupo do herói.
class EfeitoMarcaDaCinza extends Efeito {
    // Cria a Marca da Cinza.
    constructor(aplicador) {
        super(balanceamento_js_1.EFEITOS.marcaDaCinza.duracao, aplicador);
    }
    // Nome do efeito.
    get nome() {
        return 'Marca da Cinza';
    }
    // Só o Purificar salva o grupo.
    get removivelPorPurificar() {
        return true;
    }
    // A marca explode em todo o grupo do portador.
    aoExpirar(portador, contexto) {
        contexto.registro.registrar('aviso', `A Marca da Cinza em ${portador.nome} explode!`);
        for (const aliado of contexto.aliadosDe(portador)) {
            aliado.receberDano(balanceamento_js_1.EFEITOS.marcaDaCinza.dano, this.aplicador, contexto, 'area');
        }
    }
}
exports.EfeitoMarcaDaCinza = EfeitoMarcaDaCinza;
// Esquiva (Passo Sombrio): desvia do próximo ataque direto e então some.
class Esquiva extends Efeito {
    // Cria a Esquiva.
    constructor(aplicador) {
        super(balanceamento_js_1.EFEITOS.esquiva.duracao, aplicador);
    }
    // Nome do efeito.
    get nome() {
        return 'Esquiva';
    }
}
exports.Esquiva = Esquiva;
// Guarda e administra os efeitos de um combatente.
class GerenciadorDeEfeitos {
    // Cria o gerenciador do combatente.
    constructor(portador) {
        this._efeitos = [];
        this._portador = portador;
    }
    // Efeitos que ainda valem.
    get ativos() {
        return this._efeitos.filter((efeito) => efeito.estaAtivo);
    }
    // Aplica um efeito no portador.
    aplicar(efeito, contexto) {
        if (!this._portador.estaVivo())
            return false;
        if (!this._portador.podeReceber(efeito)) {
            contexto.registro.registrar('efeito', `${this._portador.nome} é imune a ${efeito.nome}.`);
            return false;
        }
        efeito.duracao = contexto.cenario.ajustarDuracao(efeito.nome, efeito.duracao);
        const existente = this.buscar(efeito.nome);
        const alvo = existente ?? efeito;
        if (existente) {
            existente.reaplicar(efeito);
        }
        else {
            this.remover(efeito.nome);
            this._efeitos.push(efeito);
        }
        if (contexto.combatenteDaVez === this._portador)
            alvo.marcarAplicadoNoProprioTurno();
        contexto.registro.registrar('efeito', `${this._portador.nome} recebe ${efeito.nome} (${alvo.duracao} turno(s)).`);
        return true;
    }
    // Se o portador tem o efeito ativo.
    possui(nome) {
        return this.buscar(nome) !== undefined;
    }
    // Busca um efeito ativo pelo nome.
    buscar(nome) {
        return this.ativos.find((efeito) => efeito.nome === nome);
    }
    // Remove um efeito sem disparar a ação de expirar.
    remover(nome) {
        this._efeitos = this._efeitos.filter((efeito) => efeito.nome !== nome);
    }
    // Remove todos os efeitos que o Purificar alcança.
    purificar() {
        const removidos = this.ativos.filter((efeito) => efeito.removivelPorPurificar).map((efeito) => efeito.nome);
        this._efeitos = this._efeitos.filter((efeito) => !efeito.removivelPorPurificar);
        return removidos;
    }
    // Quem está provocando o portador agora, se alguém estiver.
    provocadorAtual() {
        return this.buscar('Provocado')?.aplicador ?? null;
    }
    // Soma dos bônus de ataque de todos os efeitos.
    bonusDeAtaque() {
        let soma = 0;
        for (let efeito of this.ativos) {
            soma += efeito.bonusDeAtaque();
        }
        return soma;
    }
    // Soma das reduções de dano de todos os efeitos.
    reducaoDeDano() {
        let soma = 0;
        for (let efeito of this.ativos) {
            soma += efeito.reducaoDeDano();
        }
        return soma;
    }
    // Produto dos modificadores de cura de todos os efeitos.
    modificadorDeCura() {
        let produto = 1;
        for (let efeito of this.ativos) {
            produto *= efeito.modificadorDeCura();
        }
        return produto;
    }
    // Passo 2 do turno: cada efeito age no início do turno (dano contínuo).
    aoIniciarTurno(contexto) {
        for (const efeito of [...this.ativos]) {
            if (!this._portador.estaVivo())
                return;
            efeito.aoIniciarTurno(this._portador, contexto);
        }
    }
    // Passo 6 do turno: reduz a duração de todos e dispara a ação de quem expirou.
    aoFinalizarTurno(contexto) {
        const expirados = [];
        for (const efeito of this.ativos) {
            efeito.reduzirDuracao();
            if (!efeito.estaAtivo)
                expirados.push(efeito);
        }
        this._efeitos = this._efeitos.filter((efeito) => efeito.estaAtivo);
        for (const efeito of expirados) {
            contexto.registro.registrar('efeito', `${efeito.nome} expirou em ${this._portador.nome}.`);
            efeito.aoExpirar(this._portador, contexto);
        }
    }
    // Remove todos os efeitos (entre estágios da Masmorra).
    limpar() {
        this._efeitos = [];
    }
}
exports.GerenciadorDeEfeitos = GerenciadorDeEfeitos;
// Provocado: o portador só pode atacar quem o provocou, em ataques de alvo único.
class Provocacao extends Efeito {
    // Cria a provocação.
    constructor(provocador) {
        super(balanceamento_js_1.EFEITOS.provocacao.duracao, provocador);
    }
    // Nome do efeito.
    get nome() {
        return 'Provocado';
    }
    // Quem provocou o portador.
    get provocador() {
        return this.aplicador;
    }
    // Deixa de valer quando o provocador morre.
    get estaAtivo() {
        return super.estaAtivo && this.aplicador !== null && this.aplicador.estaVivo();
    }
    // O provocador mais recente assume, e a duração é renovada.
    reaplicar(novo) {
        this.trocarAplicador(novo.aplicador);
        super.reaplicar(novo);
    }
}
exports.Provocacao = Provocacao;
// Queimadura: 8 de dano por turno.
class Queimadura extends EfeitoDeDanoContinuo {
    // Cria a Queimadura.
    constructor(aplicador, duracao = balanceamento_js_1.EFEITOS.queimadura.duracao) {
        super(duracao, aplicador);
    }
    // Nome do efeito.
    get nome() {
        return 'Queimadura';
    }
    // Dano fixo por turno.
    danoPorTurno() {
        return balanceamento_js_1.EFEITOS.queimadura.dano;
    }
    // A Queimadura nunca passa do teto de turnos.
    get duracaoMaxima() {
        return balanceamento_js_1.EFEITOS.queimadura.duracaoMaxima;
    }
}
exports.Queimadura = Queimadura;
// Reduz o dano recebido em uma fração (Grito de Guerra, Chamado Sagrado).
class ReducaoDeDano extends Efeito {
    // Cria a redução de dano.
    constructor(percentual, duracao, aplicador) {
        super(duracao, aplicador);
        this._percentual = percentual;
    }
    // Nome do efeito.
    get nome() {
        return 'Redução de dano';
    }
    // Fração de dano reduzida.
    reducaoDeDano() {
        return this._percentual;
    }
    // Mantém a maior redução e renova a duração.
    reaplicar(novo) {
        this._percentual = Math.max(this._percentual, novo.reducaoDeDano());
        super.reaplicar(novo);
    }
}
exports.ReducaoDeDano = ReducaoDeDano;
// Sangramento: 6 de dano por turno e corta pela metade a cura recebida enquanto durar.
class Sangramento extends EfeitoDeDanoContinuo {
    // Cria o Sangramento.
    constructor(aplicador) {
        super(balanceamento_js_1.EFEITOS.sangramento.duracao, aplicador);
    }
    // Nome do efeito.
    get nome() {
        return 'Sangramento';
    }
    // Dano fixo por turno.
    danoPorTurno() {
        return balanceamento_js_1.EFEITOS.sangramento.dano;
    }
    // A cura recebida cai pela metade.
    modificadorDeCura() {
        return balanceamento_js_1.EFEITOS.sangramento.modificadorDeCura;
    }
}
exports.Sangramento = Sangramento;
// Veneno: dano por turno igual a 5 × cargas, até 3 cargas.
class Veneno extends EfeitoDeDanoContinuo {
    // Cria o Veneno.
    constructor(aplicador) {
        super(balanceamento_js_1.EFEITOS.veneno.duracao, aplicador);
        this._cargas = 1;
    }
    // Nome do efeito.
    get nome() {
        return 'Veneno';
    }
    // Cargas acumuladas.
    get cargas() {
        return this._cargas;
    }
    // Dano do turno, proporcional às cargas.
    danoPorTurno() {
        return balanceamento_js_1.EFEITOS.veneno.danoPorCarga * this._cargas;
    }
    // Soma uma carga (até o máximo) e renova a duração.
    reaplicar(novo) {
        this._cargas = Math.min(balanceamento_js_1.EFEITOS.veneno.cargasMaximas, this._cargas + 1);
        super.reaplicar(novo);
    }
}
exports.Veneno = Veneno;

    },
    'game/saves.js': function (module, exports, require) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SaveStore = void 0;
exports.normalizeNickname = normalizeNickname;
exports.createSaveArchive = createSaveArchive;
const STORAGE_KEY = 'abismo-de-eldrath:saves';
function normalizeNickname(nickname) {
    return nickname.normalize('NFKC').trim().toLocaleLowerCase('pt-BR');
}
function copyProfile(profile) {
    return {
        ...profile,
        campaigns: profile.campaigns.map((campaign) => ({
            ...campaign,
            selectedCharacterIds: [...campaign.selectedCharacterIds],
        })),
    };
}
function newId(prefix) {
    const cryptoApi = globalThis.crypto;
    const unique = typeof cryptoApi?.randomUUID === 'function'
        ? cryptoApi.randomUUID()
        : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
    return `${prefix}-${unique}`;
}
class SaveStore {
    constructor(storage) {
        this._memoryData = null;
        this._storage = storage;
    }
    get persistent() {
        return this._storage !== null;
    }
    listProfiles() {
        return this.read().profiles
            .slice()
            .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
            .map(copyProfile);
    }
    getProfile(profileId) {
        const profile = this.read().profiles.find((item) => item.id === profileId);
        if (!profile)
            throw new Error('Esse perfil não foi encontrado.');
        return copyProfile(profile);
    }
    createProfile(nickname) {
        const visibleNickname = nickname.normalize('NFKC').trim();
        if (!visibleNickname)
            throw new Error('Digite um apelido para criar o jogo.');
        if (visibleNickname.length > 24)
            throw new Error('O apelido deve ter no máximo 24 caracteres.');
        const id = normalizeNickname(visibleNickname);
        const index = this.read();
        if (index.profiles.some((profile) => profile.id === id)) {
            throw new Error('Esse apelido já tem um save. Carregue o perfil ou crie uma campanha nele.');
        }
        const now = new Date().toISOString();
        const profile = { id, nickname: visibleNickname, createdAt: now, updatedAt: now, campaigns: [] };
        index.profiles.push(profile);
        this.write(index);
        return copyProfile(profile);
    }
    createCampaign(profileId) {
        const index = this.read();
        const profile = index.profiles.find((item) => item.id === profileId);
        if (!profile)
            throw new Error('Carregue um perfil antes de criar uma campanha.');
        const now = new Date().toISOString();
        const id = newId('campanha');
        const campaign = {
            id,
            accountId: `eldrath-save:${encodeURIComponent(profile.id)}:${id}`,
            createdAt: now,
            updatedAt: now,
            mode: null,
            selectedCharacterIds: [],
            currentStage: 1,
            totalStages: 1,
            accruedXp: 0,
            status: 'new',
            result: '',
        };
        profile.campaigns.push(campaign);
        profile.updatedAt = now;
        this.write(index);
        return { ...campaign, selectedCharacterIds: [] };
    }
    updateCampaign(profileId, campaignId, patch) {
        const index = this.read();
        const profile = index.profiles.find((item) => item.id === profileId);
        const campaign = profile?.campaigns.find((item) => item.id === campaignId);
        if (!profile || !campaign)
            throw new Error('A campanha selecionada não foi encontrada.');
        Object.assign(campaign, patch);
        campaign.updatedAt = new Date().toISOString();
        profile.updatedAt = campaign.updatedAt;
        this.write(index);
        return { ...campaign, selectedCharacterIds: [...campaign.selectedCharacterIds] };
    }
    migrateLegacyAccount(accountId) {
        const index = this.read();
        if (index.profiles.some((profile) => profile.campaigns.some((campaign) => campaign.accountId === accountId)))
            return;
        let nickname = 'Aventureiro legado';
        let suffix = 2;
        while (index.profiles.some((profile) => profile.id === normalizeNickname(nickname))) {
            nickname = `Aventureiro legado ${suffix++}`;
        }
        const now = new Date().toISOString();
        const profile = {
            id: normalizeNickname(nickname), nickname, createdAt: now, updatedAt: now,
            campaigns: [{
                    id: 'campanha-legada', accountId, createdAt: now, updatedAt: now,
                    mode: null, selectedCharacterIds: [], currentStage: 1, totalStages: 1,
                    accruedXp: 0, status: 'new', result: '',
                }],
        };
        index.profiles.push(profile);
        this.write(index);
    }
    canImportProfile(profile) {
        this.validateProfile(profile);
        if (this.read().profiles.some((item) => item.id === profile.id)) {
            throw new Error('Já existe um perfil com esse apelido neste navegador.');
        }
    }
    importProfile(profile) {
        this.canImportProfile(profile);
        const index = this.read();
        const imported = copyProfile(profile);
        index.profiles.push(imported);
        this.write(index);
        return copyProfile(imported);
    }
    static parseArchive(raw) {
        let value;
        try {
            value = JSON.parse(raw);
        }
        catch {
            throw new Error('O arquivo não contém um JSON válido.');
        }
        if (!value || typeof value !== 'object')
            throw new Error('O arquivo de save está inválido.');
        const archive = value;
        if (archive.format !== 'abismo-de-eldrath-save' || archive.version !== 1 || !archive.profile || !archive.accounts || typeof archive.accounts !== 'object') {
            throw new Error('O arquivo não é um save compatível do Abismo de Eldrath.');
        }
        const store = new SaveStore(null);
        store.validateProfile(archive.profile);
        for (const [accountId, account] of Object.entries(archive.accounts)) {
            if (!account || account.id !== accountId || !Array.isArray(account.personagens)) {
                throw new Error('O save contém dados de conta inválidos.');
            }
            const classes = new Set();
            for (const character of account.personagens) {
                if (!character || !['Guerreiro', 'Paladino', 'Curandeiro', 'Mago', 'Barbaro', 'Assassino'].includes(character.classe) ||
                    typeof character.nome !== 'string' || !Number.isFinite(character.xp) || character.xp < 0 || classes.has(character.classe)) {
                    throw new Error('O save contém dados de personagem inválidos.');
                }
                classes.add(character.classe);
            }
        }
        return archive;
    }
    read() {
        const raw = this._storage ? this._storage.getItem(STORAGE_KEY) : this._memoryData;
        if (!raw)
            return { version: 1, profiles: [] };
        let parsed;
        try {
            parsed = JSON.parse(raw);
        }
        catch {
            throw new Error('Não foi possível ler os saves deste navegador. Os dados originais foram preservados.');
        }
        if (!parsed || typeof parsed !== 'object' || parsed.version !== 1 || !Array.isArray(parsed.profiles)) {
            throw new Error('O índice de saves é inválido. Os dados originais foram preservados.');
        }
        return parsed;
    }
    write(index) {
        const raw = JSON.stringify(index);
        try {
            if (this._storage)
                this._storage.setItem(STORAGE_KEY, raw);
            else
                this._memoryData = raw;
        }
        catch {
            throw new Error('Não foi possível salvar neste navegador. O save anterior foi mantido.');
        }
    }
    validateProfile(profile) {
        if (!profile || typeof profile.id !== 'string' || typeof profile.nickname !== 'string' ||
            profile.id !== normalizeNickname(profile.nickname) || !Array.isArray(profile.campaigns) ||
            !profile.nickname.trim() || profile.nickname.length > 24 ||
            typeof profile.createdAt !== 'string' || typeof profile.updatedAt !== 'string') {
            throw new Error('O perfil no arquivo de save está inválido.');
        }
        const ids = new Set();
        const accountIds = new Set();
        profile.campaigns.forEach((campaign) => {
            if (!campaign || typeof campaign.id !== 'string' || !campaign.id || ids.has(campaign.id) ||
                typeof campaign.accountId !== 'string' || !campaign.accountId || accountIds.has(campaign.accountId) ||
                typeof campaign.createdAt !== 'string' || typeof campaign.updatedAt !== 'string' ||
                !Array.isArray(campaign.selectedCharacterIds) || campaign.selectedCharacterIds.some((id) => !['guerreiro', 'mago', 'curandeiro', 'paladino', 'barbaro', 'assassino'].includes(id)) ||
                new Set(campaign.selectedCharacterIds).size !== campaign.selectedCharacterIds.length ||
                !Number.isInteger(campaign.currentStage) || campaign.currentStage < 1 ||
                !Number.isInteger(campaign.totalStages) || campaign.totalStages < 1 || campaign.currentStage > campaign.totalStages ||
                !Number.isFinite(campaign.accruedXp) || campaign.accruedXp < 0 ||
                !['new', 'in-progress', 'completed'].includes(campaign.status) ||
                typeof campaign.result !== 'string' ||
                (campaign.outcome !== undefined && !['victory', 'defeat', 'draw'].includes(campaign.outcome)) ||
                (campaign.rewardXp !== undefined && (!Number.isFinite(campaign.rewardXp) || campaign.rewardXp < 0)) ||
                (campaign.mode !== null && !['duelo', 'raid', 'masmorra'].includes(campaign.mode))) {
                throw new Error('Uma campanha no arquivo de save está inválida.');
            }
            ids.add(campaign.id);
            accountIds.add(campaign.accountId);
        });
    }
}
exports.SaveStore = SaveStore;
function createSaveArchive(profile, accounts) {
    return { format: 'abismo-de-eldrath-save', version: 1, exportedAt: new Date().toISOString(), profile: copyProfile(profile), accounts };
}

    },
    'game/excecoes.js': function (module, exports, require) {
"use strict";
// Erros de regra do jogo, com mensagem pronta para mostrar na tela.
Object.defineProperty(exports, "__esModule", { value: true });
exports.JogadorNaoEncontradoError = exports.JogadorDuplicadoError = exports.JogadorDerrotadoError = exports.HabilidadeEmRecargaError = exports.BatalhaInvalidaError = exports.AcaoInvalidaError = exports.ArenaError = void 0;
// Base de todas as exceções do jogo.
class ArenaError extends Error {
    // Cria a exceção com a mensagem que será exibida na tela.
    constructor(mensagem) {
        super(mensagem);
        this.name = new.target.name;
    }
}
exports.ArenaError = ArenaError;
// Lançada quando uma ação não pode ser feita agora (alvo errado, vida insuficiente, fora do turno).
class AcaoInvalidaError extends ArenaError {
    // Cria o erro com o motivo da recusa.
    constructor(motivo) {
        super(`Ação inválida: ${motivo}`);
    }
}
exports.AcaoInvalidaError = AcaoInvalidaError;
// Lançada quando a equipe ou o modo de batalha não cumpre as regras de montagem.
class BatalhaInvalidaError extends ArenaError {
    // Cria o erro com o motivo da batalha inválida.
    constructor(motivo) {
        super(`Batalha inválida: ${motivo}`);
    }
}
exports.BatalhaInvalidaError = BatalhaInvalidaError;
// Lançada ao usar uma habilidade que ainda está em recarga.
class HabilidadeEmRecargaError extends ArenaError {
    // Cria o erro com os turnos que faltam.
    constructor(habilidade, turnosRestantes) {
        super(`${habilidade} está em recarga: faltam ${turnosRestantes} turno(s).`);
        this._turnosRestantes = turnosRestantes;
    }
    // Turnos que faltam para a habilidade ficar disponível.
    get turnosRestantes() {
        return this._turnosRestantes;
    }
}
exports.HabilidadeEmRecargaError = HabilidadeEmRecargaError;
// Lançada quando um combatente derrotado tenta agir ou é escolhido como alvo.
class JogadorDerrotadoError extends ArenaError {
    // Cria o erro com o nome do derrotado.
    constructor(nome) {
        super(`${nome} já foi derrotado. Escolha outro alvo ou outra ação.`);
    }
}
exports.JogadorDerrotadoError = JogadorDerrotadoError;
// Lançada ao cadastrar uma conta com ID já usado ou uma classe que a conta já possui.
class JogadorDuplicadoError extends ArenaError {
    // Cria o erro dizendo o que foi duplicado.
    constructor(descricao) {
        super(`Cadastro duplicado: já existe ${descricao}.`);
    }
}
exports.JogadorDuplicadoError = JogadorDuplicadoError;
// Lançada quando um ID de conta, personagem ou alvo não existe.
class JogadorNaoEncontradoError extends ArenaError {
    // Cria o erro com o ID procurado.
    constructor(identificador) {
        super(`Não encontramos "${identificador}". Confira o ID digitado.`);
    }
}
exports.JogadorNaoEncontradoError = JogadorNaoEncontradoError;

    },
    'game/habilidades.js': function (module, exports, require) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MarteloDoJulgamento = exports.Intocavel = exports.ChamadoSagrado = exports.RaioArcano = exports.ChuvaDeMeteoros = exports.BolaDeFogo = exports.SoproFlamejante = exports.Picada = exports.PancadaSismica = exports.MarcaDaCinza = exports.LaminaEnferrujada = exports.GolpeEsmagador = exports.GolpeDevastador = exports.GritoDeGuerra = exports.GolpeDilacerante = exports.GolpeAtordoante = exports.GolpeTelegrafado = exports.Purificar = exports.CuraEmGrupo = exports.Cura = exports.HabilidadeDeCura = exports.Redemoinho = exports.GolpeBrutal = exports.Frenesi = exports.AtaqueBasico = exports.PassoSombrio = exports.LaminaEnvenenada = exports.GolpePelasCostas = exports.HabilidadeDeDano = exports.Habilidade = void 0;
// Habilidades dos heróis e dos inimigos.
const balanceamento_js_1 = require("./balanceamento.js");
const excecoes_js_1 = require("./excecoes.js");
const efeitos_js_1 = require("./efeitos.js");
// Base abstrata das habilidades, controladas por recarga em turnos (sem energia).
class Habilidade {
    // Cria a habilidade com os dados da ficha.
    constructor(dados, tipoAlvo) {
        this._recargaAtual = 0;
        this._dados = dados;
        this._tipoAlvo = tipoAlvo;
    }
    // Nome exibido no botão.
    get nome() {
        return this._dados.nome;
    }
    // Descrição exibida na tela.
    get descricao() {
        return this._dados.descricao;
    }
    // Dano ou cura base da habilidade.
    get valor() {
        return this._dados.valor;
    }
    // Recarga total, em turnos.
    get recarga() {
        return this._dados.recarga;
    }
    // Turnos que faltam para poder usar de novo.
    get recargaAtual() {
        return this._recargaAtual;
    }
    // Nível mínimo do herói para usar.
    get nivelDeDesbloqueio() {
        return this._dados.nivel;
    }
    // Quem a habilidade atinge.
    get tipoAlvo() {
        return this._tipoAlvo;
    }
    // Categoria para a IA.
    get categoria() {
        return 'dano';
    }
    // Se o jogador precisa escolher um alvo.
    get exigeAlvo() {
        return this._tipoAlvo === 'inimigo' || this._tipoAlvo === 'aliado';
    }
    // Se a recarga já zerou.
    get disponivel() {
        return this._recargaAtual === 0;
    }
    // Usa a habilidade (Template Method).
    executar(usuario, alvo, contexto) {
        this.validar(usuario, alvo, contexto);
        const alvos = this.resolverAlvos(usuario, alvo, contexto);
        if (this._tipoAlvo === 'inimigo' && alvo)
            usuario.definirAlvoAtual(alvo);
        const complemento = this.exigeAlvo && alvo ? ` em ${alvo.nome}` : '';
        contexto.registro.registrar('acao', `${usuario.nome} usa ${this.nome}${complemento}.`);
        this.efetuar(usuario, alvos, contexto);
        this._recargaAtual = this.recarga;
        usuario.aoFinalizarAcao(contexto);
    }
    // Diz se vale a pena usar agora e em quem.
    sugerirAlvo(usuario, contexto) {
        if (!this.exigeAlvo)
            return { alvo: null };
        if (this._tipoAlvo === 'aliado')
            return { alvo: usuario };
        const provocador = usuario.efeitos.provocadorAtual();
        if (provocador && provocador.estaVivo())
            return { alvo: provocador };
        const inimigos = contexto.inimigosDe(usuario);
        if (inimigos.length === 0)
            return null;
        let escolhido = inimigos[0];
        for (let inimigo of inimigos) {
            if (this.categoria === 'dano' && inimigo.vida < escolhido.vida) {
                escolhido = inimigo;
            }
            if (this.categoria !== 'dano' && inimigo.ataque > escolhido.ataque) {
                escolhido = inimigo;
            }
        }
        return { alvo: escolhido };
    }
    // Motivo de a habilidade não poder ser usada agora, para a tela mostrar.
    motivoDeIndisponibilidade(usuario) {
        if (!usuario.estaVivo())
            return `${usuario.nome} foi derrotado.`;
        if (!this.disponivel)
            return `Em recarga: ${this._recargaAtual} turno(s).`;
        return this.motivoProprioDeIndisponibilidade(usuario);
    }
    // Alvos que o jogador pode escolher agora.
    alvosValidos(usuario, contexto) {
        if (this._tipoAlvo === 'aliado')
            return contexto.aliadosDe(usuario);
        if (this._tipoAlvo !== 'inimigo')
            return [];
        const provocador = usuario.efeitos.provocadorAtual();
        return provocador && provocador.estaVivo() ? [provocador] : contexto.inimigosDe(usuario);
    }
    // Passo 1 do turno: a recarga cai 1, sem ficar negativa.
    reduzirRecarga() {
        this._recargaAtual = Math.max(0, this._recargaAtual - 1);
    }
    // Zera a recarga (nova luta).
    reiniciarRecarga() {
        this._recargaAtual = 0;
    }
    // Regra extra de uso da subclasse (ex.: vida mínima do Frenesi).
    motivoProprioDeIndisponibilidade(_usuario) {
        return null;
    }
    // Valida recarga, usuário, alvo, lado do alvo e provocação.
    validar(usuario, alvo, contexto) {
        if (!usuario.estaVivo())
            throw new excecoes_js_1.JogadorDerrotadoError(usuario.nome);
        if (!this.disponivel)
            throw new excecoes_js_1.HabilidadeEmRecargaError(this.nome, this._recargaAtual);
        const motivo = this.motivoProprioDeIndisponibilidade(usuario);
        if (motivo)
            throw new excecoes_js_1.AcaoInvalidaError(motivo);
        if (!this.exigeAlvo)
            return;
        if (!alvo)
            throw new excecoes_js_1.AcaoInvalidaError(`escolha um alvo para ${this.nome}.`);
        if (!alvo.estaVivo())
            throw new excecoes_js_1.JogadorDerrotadoError(alvo.nome);
        const validos = this.alvosValidos(usuario, contexto);
        if (!validos.includes(alvo)) {
            const provocador = usuario.efeitos.provocadorAtual();
            throw new excecoes_js_1.AcaoInvalidaError(provocador && this._tipoAlvo === 'inimigo'
                ? `${usuario.nome} está provocado e só pode atacar ${provocador.nome}.`
                : `${alvo.nome} não é um alvo válido para ${this.nome}.`);
        }
    }
    // Lista os alvos reais conforme o tipo de alvo.
    resolverAlvos(usuario, alvo, contexto) {
        switch (this._tipoAlvo) {
            case 'inimigo':
            case 'aliado':
                return alvo ? [alvo] : [];
            case 'todosInimigos':
                return contexto.inimigosDe(usuario);
            case 'todosAliados':
                return contexto.aliadosDe(usuario);
            case 'proprio':
                return [usuario];
        }
    }
}
exports.Habilidade = Habilidade;
// Habilidade que causa dano em um inimigo ou em todos eles.
class HabilidadeDeDano extends Habilidade {
    // Cria a habilidade de dano.
    constructor(dados, tipoAlvo = 'inimigo', ignoraDefesa = false) {
        super(dados, tipoAlvo);
        this._ignoraDefesa = ignoraDefesa;
    }
    // Ataca cada alvo e, se ele sobreviver, aplica os efeitos da habilidade.
    efetuar(usuario, alvos, contexto) {
        const tipo = this.tipoAlvo === 'todosInimigos' ? 'area' : 'direto';
        for (const alvo of alvos) {
            if (!alvo.estaVivo())
                continue;
            usuario.atacar(alvo, this.danoBase(usuario), contexto, { ignoraDefesa: this._ignoraDefesa, tipo, habilidade: this });
            if (alvo.estaVivo())
                this.aplicarEfeitosNoAlvo(usuario, alvo, contexto);
        }
    }
    // Dano bruto antes das passivas.
    danoBase(_usuario) {
        return this.valor;
    }
    // Status aplicado depois do dano.
    aplicarEfeitosNoAlvo(_usuario, _alvo, _contexto) { }
}
exports.HabilidadeDeDano = HabilidadeDeDano;
// Assassino: dano alto.
class GolpePelasCostas extends HabilidadeDeDano {
    // Cria o Golpe pelas Costas.
    constructor() {
        super(balanceamento_js_1.HABILIDADES.golpePelasCostas);
    }
}
exports.GolpePelasCostas = GolpePelasCostas;
// Assassino: causa dano e aplica uma carga de Veneno.
class LaminaEnvenenada extends HabilidadeDeDano {
    // Cria a Lâmina Envenenada.
    constructor() {
        super(balanceamento_js_1.HABILIDADES.laminaEnvenenada);
    }
    // Aplica o Veneno.
    aplicarEfeitosNoAlvo(usuario, alvo, contexto) {
        alvo.efeitos.aplicar(new efeitos_js_1.Veneno(usuario), contexto);
    }
}
exports.LaminaEnvenenada = LaminaEnvenenada;
// Assassino (nível 2): desvia do próximo ataque direto.
class PassoSombrio extends Habilidade {
    // Cria o Passo Sombrio.
    constructor() {
        super(balanceamento_js_1.HABILIDADES.passoSombrio, 'proprio');
    }
    // Categoria para a IA.
    get categoria() {
        return 'defesa';
    }
    // A IA só usa quando está abaixo da metade da vida.
    sugerirAlvo(usuario) {
        return usuario.fracaoDeVida < 0.5 ? { alvo: null } : null;
    }
    // Aplica a Esquiva.
    efetuar(usuario, _alvos, contexto) {
        usuario.efeitos.aplicar(new efeitos_js_1.Esquiva(usuario), contexto);
    }
}
exports.PassoSombrio = PassoSombrio;
// Ataque básico: sem recarga, dano bruto igual ao Ataque do combatente.
class AtaqueBasico extends HabilidadeDeDano {
    // Cria o ataque básico.
    constructor() {
        super({ nome: 'Ataque básico', descricao: 'Ataque simples, sem recarga.', recarga: 0, valor: 0, nivel: 1 });
    }
    // O dano bruto é o Ataque de quem usa.
    danoBase(usuario) {
        return usuario.ataque;
    }
}
exports.AtaqueBasico = AtaqueBasico;
// Bárbaro: custa 10 de vida e dá +30% de ataque por 2 turnos.
class Frenesi extends Habilidade {
    // Cria o Frenesi.
    constructor() {
        super(balanceamento_js_1.HABILIDADES.frenesi, 'proprio');
    }
    // Categoria para a IA.
    get categoria() {
        return 'bonus';
    }
    // A IA só usa se o custo não deixar o Bárbaro perto de cair.
    sugerirAlvo(usuario) {
        return usuario.vida > balanceamento_js_1.EFEITOS.frenesi.custoDeVida * 3 ? { alvo: null } : null;
    }
    // Paga o custo e entra em frenesi.
    efetuar(usuario, _alvos, contexto) {
        usuario.sacrificarVida(balanceamento_js_1.EFEITOS.frenesi.custoDeVida);
        contexto.registro.registrar('dano', `${usuario.nome} paga ${balanceamento_js_1.EFEITOS.frenesi.custoDeVida} de vida pelo Frenesi.`);
        usuario.efeitos.aplicar(new efeitos_js_1.EfeitoFrenesi(usuario), contexto);
    }
    // O Frenesi nunca mata: com vida igual ou menor que o custo, é recusado.
    motivoProprioDeIndisponibilidade(usuario) {
        return usuario.vida <= balanceamento_js_1.EFEITOS.frenesi.custoDeVida
            ? `Frenesi custa ${balanceamento_js_1.EFEITOS.frenesi.custoDeVida} de vida e ${usuario.nome} tem só ${usuario.vida}.`
            : null;
    }
}
exports.Frenesi = Frenesi;
// Bárbaro: dano alto em um alvo.
class GolpeBrutal extends HabilidadeDeDano {
    // Cria o Golpe Brutal.
    constructor() {
        super(balanceamento_js_1.HABILIDADES.golpeBrutal);
    }
}
exports.GolpeBrutal = GolpeBrutal;
// Bárbaro (nível 2): dano em todos os inimigos.
class Redemoinho extends HabilidadeDeDano {
    // Cria o Redemoinho.
    constructor() {
        super(balanceamento_js_1.HABILIDADES.redemoinho, 'todosInimigos');
    }
}
exports.Redemoinho = Redemoinho;
// Fração de vida abaixo da qual a IA considera que vale curar.
const LIMITE_PARA_CURAR = 0.8;
// Habilidade que cura um aliado ou todos os aliados.
class HabilidadeDeCura extends Habilidade {
    // Cria a habilidade de cura.
    constructor(dados, tipoAlvo) {
        super(dados, tipoAlvo);
    }
    // Categoria para a IA.
    get categoria() {
        return 'cura';
    }
    // Sugere o aliado com menor fração de vida, se ele estiver ferido o bastante.
    sugerirAlvo(usuario, contexto) {
        let maisFerido = null;
        for (let aliado of contexto.aliadosDe(usuario)) {
            if (maisFerido === null || aliado.fracaoDeVida < maisFerido.fracaoDeVida) {
                maisFerido = aliado;
            }
        }
        if (!maisFerido || maisFerido.fracaoDeVida >= LIMITE_PARA_CURAR)
            return null;
        return { alvo: this.exigeAlvo ? maisFerido : null };
    }
    // Cura cada alvo vivo pelo valor da ficha.
    efetuar(usuario, alvos, contexto) {
        alvos.filter((alvo) => alvo.estaVivo()).forEach((alvo) => usuario.curar(alvo, this.valor, contexto));
    }
}
exports.HabilidadeDeCura = HabilidadeDeCura;
// Curandeiro: cura um aliado ou a si mesmo.
class Cura extends HabilidadeDeCura {
    // Cria a Cura.
    constructor() {
        super(balanceamento_js_1.HABILIDADES.cura, 'aliado');
    }
}
exports.Cura = Cura;
// Curandeiro (nível 2): cura todos os aliados.
class CuraEmGrupo extends HabilidadeDeCura {
    // Cria a Cura em Grupo.
    constructor() {
        super(balanceamento_js_1.HABILIDADES.curaEmGrupo, 'todosAliados');
    }
}
exports.CuraEmGrupo = CuraEmGrupo;
// Curandeiro: remove Veneno, Queimadura, Sangramento e a Marca da Cinza.
class Purificar extends Habilidade {
    // Cria o Purificar.
    constructor() {
        super(balanceamento_js_1.HABILIDADES.purificar, 'aliado');
    }
    // Categoria para a IA.
    get categoria() {
        return 'purificacao';
    }
    // Sugere o aliado marcado pela Marca da Cinza; senão, qualquer aliado com efeito removível.
    sugerirAlvo(usuario, contexto) {
        const aliados = contexto.aliadosDe(usuario);
        const marcado = aliados.find((aliado) => aliado.efeitos.possui('Marca da Cinza'));
        const afetado = marcado ?? aliados.find((aliado) => aliado.efeitos.ativos.some((efeito) => efeito.removivelPorPurificar));
        return afetado ? { alvo: afetado } : null;
    }
    // Remove os efeitos e registra o que saiu.
    efetuar(_usuario, alvos, contexto) {
        for (const alvo of alvos) {
            const removidos = alvo.efeitos.purificar();
            const texto = removidos.length > 0 ? removidos.join(', ') : 'nada para remover';
            contexto.registro.registrar('efeito', `Purificar em ${alvo.nome}: ${texto}.`);
        }
    }
}
exports.Purificar = Purificar;
// Golpe forte de chefe: é anunciado no fim do turno anterior e resolvido no turno seguinte.
class GolpeTelegrafado extends HabilidadeDeDano {
    // Cria o golpe telegrafado.
    constructor(dados) {
        super(dados, 'inimigo');
    }
}
exports.GolpeTelegrafado = GolpeTelegrafado;
// Guerreiro: causa dano e atordoa o alvo por 1 turno.
class GolpeAtordoante extends HabilidadeDeDano {
    // Cria o Golpe Atordoante.
    constructor() {
        super(balanceamento_js_1.HABILIDADES.golpeAtordoante);
    }
    // Categoria para a IA.
    get categoria() {
        return 'controle';
    }
    // Aplica o Stun.
    aplicarEfeitosNoAlvo(usuario, alvo, contexto) {
        alvo.efeitos.aplicar(new efeitos_js_1.Atordoamento(usuario), contexto);
    }
}
exports.GolpeAtordoante = GolpeAtordoante;
// Guerreiro (nível 2): causa dano e aplica Sangramento.
class GolpeDilacerante extends HabilidadeDeDano {
    // Cria o Golpe Dilacerante.
    constructor() {
        super(balanceamento_js_1.HABILIDADES.golpeDilacerante);
    }
    // Aplica o Sangramento.
    aplicarEfeitosNoAlvo(usuario, alvo, contexto) {
        alvo.efeitos.aplicar(new efeitos_js_1.Sangramento(usuario), contexto);
    }
}
exports.GolpeDilacerante = GolpeDilacerante;
// Guerreiro: provoca todos os inimigos por 2 turnos e reduz o próprio dano recebido em 15%.
class GritoDeGuerra extends Habilidade {
    // Cria o Grito de Guerra.
    constructor() {
        super(balanceamento_js_1.HABILIDADES.gritoDeGuerra, 'todosInimigos');
    }
    // Categoria para a IA.
    get categoria() {
        return 'provocacao';
    }
    // Provoca cada inimigo e protege o Guerreiro.
    efetuar(usuario, alvos, contexto) {
        alvos.forEach((inimigo) => inimigo.efeitos.aplicar(new efeitos_js_1.Provocacao(usuario), contexto));
        const { percentual, duracao } = balanceamento_js_1.EFEITOS.reducaoGritoDeGuerra;
        usuario.efeitos.aplicar(new efeitos_js_1.ReducaoDeDano(percentual, duracao, usuario), contexto);
    }
}
exports.GritoDeGuerra = GritoDeGuerra;
// Guardião Caído: golpe telegrafado em um alvo.
class GolpeDevastador extends GolpeTelegrafado {
    // Cria o Golpe Devastador.
    constructor() {
        super(balanceamento_js_1.HABILIDADES.golpeDevastador);
    }
}
exports.GolpeDevastador = GolpeDevastador;
// Chefe da Raid: golpe telegrafado em um alvo.
class GolpeEsmagador extends GolpeTelegrafado {
    // Cria o Golpe Esmagador.
    constructor() {
        super(balanceamento_js_1.HABILIDADES.golpeEsmagador);
    }
}
exports.GolpeEsmagador = GolpeEsmagador;
// Esqueleto: ataque que causa Sangramento.
class LaminaEnferrujada extends HabilidadeDeDano {
    // Cria a Lâmina Enferrujada.
    constructor() {
        super(balanceamento_js_1.HABILIDADES.laminaEnferrujada);
    }
    // Aplica o Sangramento.
    aplicarEfeitosNoAlvo(usuario, alvo, contexto) {
        alvo.efeitos.aplicar(new efeitos_js_1.Sangramento(usuario), contexto);
    }
}
exports.LaminaEnferrujada = LaminaEnferrujada;
// Chefe da Raid: marca um herói; se não for purificado em 2 turnos, a marca explode no grupo.
class MarcaDaCinza extends Habilidade {
    // Cria a Marca da Cinza.
    constructor() {
        super(balanceamento_js_1.HABILIDADES.marcaDaCinza, 'inimigo');
    }
    // Categoria para a IA.
    get categoria() {
        return 'controle';
    }
    // Marca o alvo.
    efetuar(usuario, alvos, contexto) {
        alvos.forEach((alvo) => alvo.efeitos.aplicar(new efeitos_js_1.EfeitoMarcaDaCinza(usuario), contexto));
    }
}
exports.MarcaDaCinza = MarcaDaCinza;
// Golem de Pedra: dano em todos os heróis.
class PancadaSismica extends HabilidadeDeDano {
    // Cria a Pancada Sísmica.
    constructor() {
        super(balanceamento_js_1.HABILIDADES.pancadaSismica, 'todosInimigos');
    }
}
exports.PancadaSismica = PancadaSismica;
// Aranha Venenosa: ataque que aplica Veneno.
class Picada extends HabilidadeDeDano {
    // Cria a Picada.
    constructor() {
        super(balanceamento_js_1.HABILIDADES.picada);
    }
    // Aplica o Veneno.
    aplicarEfeitosNoAlvo(usuario, alvo, contexto) {
        alvo.efeitos.aplicar(new efeitos_js_1.Veneno(usuario), contexto);
    }
}
exports.Picada = Picada;
// Chefe da Raid: dano em área e Queimadura.
class SoproFlamejante extends HabilidadeDeDano {
    // Cria o Sopro Flamejante.
    constructor() {
        super(balanceamento_js_1.HABILIDADES.soproFlamejante, 'todosInimigos');
        this._usosAnteriores = 0;
    }
    // Conta o uso depois de atingir todos, para a Brasa Persistente crescer no próximo.
    efetuar(usuario, alvos, contexto) {
        super.efetuar(usuario, alvos, contexto);
        this._usosAnteriores += 1;
    }
    // Aplica a Queimadura com a duração crescente.
    aplicarEfeitosNoAlvo(usuario, alvo, contexto) {
        const duracao = balanceamento_js_1.EFEITOS.queimadura.duracao + this._usosAnteriores;
        alvo.efeitos.aplicar(new efeitos_js_1.Queimadura(usuario, duracao), contexto);
    }
}
exports.SoproFlamejante = SoproFlamejante;
// Mago: causa dano e aplica Queimadura.
class BolaDeFogo extends HabilidadeDeDano {
    // Cria a Bola de Fogo.
    constructor() {
        super(balanceamento_js_1.HABILIDADES.bolaDeFogo);
    }
    // Aplica a Queimadura.
    aplicarEfeitosNoAlvo(usuario, alvo, contexto) {
        alvo.efeitos.aplicar(new efeitos_js_1.Queimadura(usuario), contexto);
    }
}
exports.BolaDeFogo = BolaDeFogo;
// Mago (nível 2): dano em todos os inimigos.
class ChuvaDeMeteoros extends HabilidadeDeDano {
    // Cria a Chuva de Meteoros.
    constructor() {
        super(balanceamento_js_1.HABILIDADES.chuvaDeMeteoros, 'todosInimigos');
    }
}
exports.ChuvaDeMeteoros = ChuvaDeMeteoros;
// Mago: dano simples.
class RaioArcano extends HabilidadeDeDano {
    // Cria o Raio Arcano.
    constructor() {
        super(balanceamento_js_1.HABILIDADES.raioArcano);
    }
}
exports.RaioArcano = RaioArcano;
// Paladino: provoca um inimigo por 2 turnos e reduz o próprio dano recebido em 30%.
class ChamadoSagrado extends Habilidade {
    // Cria o Chamado Sagrado.
    constructor() {
        super(balanceamento_js_1.HABILIDADES.chamadoSagrado, 'inimigo');
    }
    // Categoria para a IA.
    get categoria() {
        return 'provocacao';
    }
    // Provoca o alvo e protege o Paladino.
    efetuar(usuario, alvos, contexto) {
        alvos.forEach((inimigo) => inimigo.efeitos.aplicar(new efeitos_js_1.Provocacao(usuario), contexto));
        const { percentual, duracao } = balanceamento_js_1.EFEITOS.reducaoChamadoSagrado;
        usuario.efeitos.aplicar(new efeitos_js_1.ReducaoDeDano(percentual, duracao, usuario), contexto);
    }
}
exports.ChamadoSagrado = ChamadoSagrado;
// Paladino (nível 2): fica imune a ataques até o fim do próximo turno.
class Intocavel extends Habilidade {
    // Cria o Intocável.
    constructor() {
        super(balanceamento_js_1.HABILIDADES.intocavel, 'proprio');
    }
    // Categoria para a IA.
    get categoria() {
        return 'defesa';
    }
    // A IA só usa quando está abaixo da metade da vida.
    sugerirAlvo(usuario) {
        return usuario.fracaoDeVida < 0.5 ? { alvo: null } : null;
    }
    // Aplica a imunidade.
    efetuar(usuario, _alvos, contexto) {
        usuario.efeitos.aplicar(new efeitos_js_1.EfeitoIntocavel(usuario), contexto);
    }
}
exports.Intocavel = Intocavel;
// Paladino: dano que ignora a defesa do alvo.
class MarteloDoJulgamento extends HabilidadeDeDano {
    // Cria o Martelo do Julgamento.
    constructor() {
        super(balanceamento_js_1.HABILIDADES.marteloDoJulgamento, 'inimigo', true);
    }
}
exports.MarteloDoJulgamento = MarteloDoJulgamento;

    },
    'game/ia.js': function (module, exports, require) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TabelaAmeaca = exports.EstrategiaMenorVida = exports.EstrategiaHeroiAtenta = exports.EstrategiaHeroiIniciante = exports.EstrategiaChefe = exports.EstrategiaPorAmeaca = void 0;
// Inteligência artificial: como a máquina escolhe a ação de cada combatente.
const habilidades_js_1 = require("./habilidades.js");
// IA padrão dos inimigos: usa a primeira habilidade disponível e, senão, o ataque básico.
class EstrategiaPorAmeaca {
    // Cria a IA com a tabela de ameaça do inimigo.
    constructor(ameaca) {
        this._ameaca = ameaca;
    }
    // Escolhe habilidade e alvo do turno.
    decidir(ator, contexto) {
        const alvo = this.escolherAlvo(ator, contexto);
        for (const habilidade of this.habilidadesConsideradas(ator)) {
            if (habilidade.motivoDeIndisponibilidade(ator))
                continue;
            if (habilidade.tipoAlvo === 'inimigo')
                return { habilidade, alvo };
            if (habilidade.tipoAlvo === 'aliado')
                return { habilidade, alvo: ator };
            return { habilidade, alvo: null };
        }
        return { habilidade: ator.ataqueBasico, alvo };
    }
    // Habilidades que a estratégia aceita usar, em ordem de prioridade.
    habilidadesConsideradas(ator) {
        return ator.habilidades;
    }
    // Quem provoca; senão, o alvo preferido da estratégia.
    escolherAlvo(ator, contexto) {
        const provocador = ator.efeitos.provocadorAtual();
        if (provocador && provocador.estaVivo())
            return provocador;
        const herois = contexto.inimigosDe(ator);
        if (herois.length === 0)
            return null;
        return this.alvoPreferido(herois);
    }
    // O herói de maior ameaça; sem ameaça, o primeiro da equipe.
    alvoPreferido(herois) {
        return this._ameaca.maisAmeacador(herois) ?? herois[0];
    }
}
exports.EstrategiaPorAmeaca = EstrategiaPorAmeaca;
// IA dos chefes.
class EstrategiaChefe extends EstrategiaPorAmeaca {
    // Cria a IA do chefe.
    constructor(ameaca, chefe) {
        super(ameaca);
        this._chefe = chefe;
    }
    // Resolve o golpe anunciado ou escolhe outra ação.
    decidir(ator, contexto) {
        const anunciado = this._chefe.consumirGolpeAnunciado();
        if (anunciado) {
            const alvo = this.alvoDoGolpe(anunciado.alvo, contexto);
            if (alvo)
                return { habilidade: anunciado.habilidade, alvo };
        }
        return super.decidir(ator, contexto);
    }
    // O golpe telegrafado nunca é usado sem anúncio.
    habilidadesConsideradas(ator) {
        return ator.habilidades.filter((habilidade) => !(habilidade instanceof habilidades_js_1.GolpeTelegrafado));
    }
    // Quem provoca desvia o golpe; se o alvo anunciado caiu, o chefe escolhe outro.
    alvoDoGolpe(alvoAnunciado, contexto) {
        const provocador = this._chefe.efeitos.provocadorAtual();
        if (provocador && provocador.estaVivo())
            return provocador;
        return alvoAnunciado.estaVivo() ? alvoAnunciado : this._chefe.escolherAlvoDoGolpe(contexto);
    }
}
exports.EstrategiaChefe = EstrategiaChefe;
// Bot iniciante: usa a primeira habilidade disponível que faça sentido.
class EstrategiaHeroiIniciante {
    // Escolhe a ação do turno.
    decidir(ator, contexto) {
        for (const habilidade of ator.habilidades) {
            if (habilidade.motivoDeIndisponibilidade(ator))
                continue;
            const sugestao = habilidade.sugerirAlvo(ator, contexto);
            if (sugestao)
                return { habilidade, alvo: sugestao.alvo };
        }
        return { habilidade: ator.ataqueBasico, alvo: ator.ataqueBasico.sugerirAlvo(ator, contexto)?.alvo ?? null };
    }
}
exports.EstrategiaHeroiIniciante = EstrategiaHeroiIniciante;
// Bot atento para heróis: reage ao que a tela mostra antes de agir como o iniciante.
class EstrategiaHeroiAtenta extends EstrategiaHeroiIniciante {
    // Tenta uma reação; se nenhuma servir, age como o iniciante.
    decidir(ator, contexto) {
        return this.reagirAoGolpeAnunciado(ator, contexto) ?? this.salvarAliadoMarcado(ator, contexto) ?? super.decidir(ator, contexto);
    }
    // Stun no chefe que anunciou; senão, provoca para tirar o golpe de um aliado.
    reagirAoGolpeAnunciado(ator, contexto) {
        const chefe = contexto.inimigosDe(ator).find((inimigo) => inimigo.golpeAnunciado !== null);
        if (!chefe)
            return null;
        const atordoar = this.habilidadePronta(ator, 'controle', chefe, contexto);
        if (atordoar)
            return { habilidade: atordoar, alvo: chefe };
        if (chefe.golpeAnunciado?.alvo === ator)
            return null;
        const provocar = this.habilidadePronta(ator, 'provocacao', chefe, contexto);
        if (!provocar)
            return null;
        return { habilidade: provocar, alvo: provocar.exigeAlvo ? chefe : null };
    }
    // Purifica quem estiver com a Marca da Cinza.
    salvarAliadoMarcado(ator, contexto) {
        const marcado = contexto.aliadosDe(ator).find((aliado) => aliado.efeitos.possui('Marca da Cinza'));
        if (!marcado)
            return null;
        const purificar = this.habilidadePronta(ator, 'purificacao', marcado, contexto);
        return purificar ? { habilidade: purificar, alvo: marcado } : null;
    }
    // Habilidade da categoria, fora de recarga e que aceita o alvo.
    habilidadePronta(ator, categoria, alvo, contexto) {
        return (ator.habilidades.find((habilidade) => habilidade.categoria === categoria &&
            !habilidade.motivoDeIndisponibilidade(ator) &&
            (!habilidade.exigeAlvo || habilidade.alvosValidos(ator, contexto).includes(alvo))) ?? null);
    }
}
exports.EstrategiaHeroiAtenta = EstrategiaHeroiAtenta;
// IA da Aranha Venenosa: ignora a ameaça e foca o herói com menos vida (provocação ainda vale).
class EstrategiaMenorVida extends EstrategiaPorAmeaca {
    // O herói com menos vida.
    alvoPreferido(herois) {
        let menorVida = herois[0];
        for (let heroi of herois) {
            if (heroi.vida < menorVida.vida) {
                menorVida = heroi;
            }
        }
        return menorVida;
    }
}
exports.EstrategiaMenorVida = EstrategiaMenorVida;
// Lista invisível de ameaça de um inimigo: cada herói acumula pontos ao causar dano ou curar.
class TabelaAmeaca {
    constructor() {
        this._pontos = new Map();
    }
    // Soma pontos de ameaça a um combatente.
    registrar(combatente, pontos) {
        this._pontos.set(combatente, this.pontosDe(combatente) + pontos);
    }
    // Pontos de ameaça acumulados pelo combatente.
    pontosDe(combatente) {
        return this._pontos.get(combatente) ?? 0;
    }
    // O candidato com mais ameaça.
    maisAmeacador(candidatos) {
        let escolhido = null;
        for (const candidato of candidatos) {
            if (this.pontosDe(candidato) > (escolhido ? this.pontosDe(escolhido) : 0))
                escolhido = candidato;
        }
        return escolhido;
    }
}
exports.TabelaAmeaca = TabelaAmeaca;

    },
    'game/jogo.js': function (module, exports, require) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Jogo = exports.ConversorParaTela = exports.RepositorioLocalStorage = exports.RepositorioEmMemoria = exports.FabricaDePersonagens = exports.Conta = exports.Progressao = void 0;
// Porta de entrada da tela: contas, início das batalhas e turnos.
const balanceamento_js_1 = require("./balanceamento.js");
const excecoes_js_1 = require("./excecoes.js");
const ia_js_1 = require("./ia.js");
const personagens_js_1 = require("./personagens.js");
const batalha_js_1 = require("./batalha.js");
// Regras de progressão: converte XP acumulado em nível.
class Progressao {
    // Nível correspondente ao XP acumulado.
    static nivelPorXp(xp) {
        let nivel = 1;
        balanceamento_js_1.PROGRESSAO.xpPorNivel.forEach((minimo, indice) => {
            if (xp >= minimo)
                nivel = indice + 1;
        });
        return nivel;
    }
}
exports.Progressao = Progressao;
// Conta de jogador, identificada pelo ID digitado.
class Conta {
    // Cria a conta com o ID digitado.
    constructor(id, personagens = []) {
        const idLimpo = id.trim();
        if (!idLimpo)
            throw new excecoes_js_1.AcaoInvalidaError('informe um ID para a conta.');
        this._id = idLimpo;
        this._personagens = new Map(personagens.map((dados) => [dados.classe, { ...dados }]));
    }
    // Recria uma conta a partir dos dados salvos.
    static deDados(dados) {
        return new Conta(dados.id, dados.personagens);
    }
    // ID da conta.
    get id() {
        return this._id;
    }
    // Personagens da conta, na ordem em que foram cadastrados.
    get personagens() {
        return [...this._personagens.values()].map((dados) => ({ ...dados }));
    }
    // Cadastra um personagem.
    adicionarPersonagem(classe, nome) {
        if (this._personagens.has(classe))
            throw new excecoes_js_1.JogadorDuplicadoError(`um ${balanceamento_js_1.CLASSES[classe].nomeExibicao} na conta ${this._id}`);
        const nomeLimpo = nome.trim() || balanceamento_js_1.CLASSES[classe].nomeExibicao;
        this._personagens.set(classe, { classe, nome: nomeLimpo, xp: 0 });
    }
    // Dados de um personagem da conta.
    buscarPersonagem(classe) {
        const dados = this._personagens.get(classe);
        if (!dados)
            throw new excecoes_js_1.JogadorNaoEncontradoError(`${balanceamento_js_1.CLASSES[classe].nomeExibicao} da conta ${this._id}`);
        return { ...dados };
    }
    // Nível atual do personagem, derivado do XP.
    nivelDe(classe) {
        return Progressao.nivelPorXp(this.buscarPersonagem(classe).xp);
    }
    // Soma XP a um personagem.
    adicionarXp(classe, xp) {
        const dados = this._personagens.get(classe);
        if (!dados)
            throw new excecoes_js_1.JogadorNaoEncontradoError(`${balanceamento_js_1.CLASSES[classe].nomeExibicao} da conta ${this._id}`);
        dados.xp += xp;
    }
    // Dados para salvar.
    paraDados() {
        return { id: this._id, personagens: this.personagens };
    }
}
exports.Conta = Conta;
// Cria o herói certo a partir da classe salva na conta.
class FabricaDePersonagens {
    // Cria um herói.
    static criar(classe, id, nome, nivel) {
        switch (classe) {
            case 'Guerreiro':
                return new personagens_js_1.Guerreiro(id, nome, nivel);
            case 'Paladino':
                return new personagens_js_1.Paladino(id, nome, nivel);
            case 'Curandeiro':
                return new personagens_js_1.Curandeiro(id, nome, nivel);
            case 'Mago':
                return new personagens_js_1.Mago(id, nome, nivel);
            case 'Barbaro':
                return new personagens_js_1.Barbaro(id, nome, nivel);
            case 'Assassino':
                return new personagens_js_1.Assassino(id, nome, nivel);
        }
    }
}
exports.FabricaDePersonagens = FabricaDePersonagens;
// Repositório em memória, para testes.
class RepositorioEmMemoria {
    constructor() {
        this._dados = new Map();
    }
    // Busca a conta pelo ID.
    buscar(id) {
        const dados = this._dados.get(id.trim());
        return dados ? Conta.deDados(JSON.parse(dados)) : null;
    }
    // Salva uma cópia da conta.
    salvar(conta) {
        this._dados.set(conta.id, JSON.stringify(conta.paraDados()));
    }
}
exports.RepositorioEmMemoria = RepositorioEmMemoria;
// Repositório que salva as contas no `localStorage` do navegador.
class RepositorioLocalStorage {
    // Cria o repositório no localStorage.
    constructor(armazenamento = globalThis.localStorage, chave = 'abismo-de-eldrath:contas') {
        this._armazenamento = armazenamento;
        this._chave = chave;
    }
    // Busca a conta pelo ID.
    buscar(id) {
        const dados = this.lerTodas()[id.trim()];
        return dados ? Conta.deDados(dados) : null;
    }
    // Salva ou atualiza a conta.
    salvar(conta) {
        const todas = this.lerTodas();
        todas[conta.id] = conta.paraDados();
        this._armazenamento.setItem(this._chave, JSON.stringify(todas));
    }
    // Lê todas as contas salvas.
    lerTodas() {
        try {
            return JSON.parse(this._armazenamento.getItem(this._chave) ?? '{}');
        }
        catch {
            return {};
        }
    }
}
exports.RepositorioLocalStorage = RepositorioLocalStorage;
// Converte objetos do domínio nos formatos simples de `EstadoParaTela`.
class ConversorParaTela {
    // Ficha de uma classe para o cadastro, com todas as habilidades (inclusive as de nível 2).
    static classe(classe) {
        const ficha = balanceamento_js_1.CLASSES[classe];
        const exemplo = FabricaDePersonagens.criar(classe, 'exemplo', ficha.nomeExibicao, balanceamento_js_1.PROGRESSAO.nivelDoDuelo);
        return {
            classe,
            nome: ficha.nomeExibicao,
            papel: ficha.papel,
            vida: ficha.vida,
            ataque: ficha.ataque,
            defesa: ficha.defesa,
            velocidade: ficha.velocidade,
            habilidades: exemplo.habilidades.map((habilidade) => ({
                nome: habilidade.nome,
                descricao: habilidade.descricao,
                recarga: habilidade.recarga,
                nivelDeDesbloqueio: habilidade.nivelDeDesbloqueio,
            })),
        };
    }
    // Resumo da conta com nível e XP de cada personagem.
    static conta(conta) {
        return {
            id: conta.id,
            personagens: conta.personagens.map((dados) => {
                const nivel = conta.nivelDe(dados.classe);
                return { classe: dados.classe, nome: dados.nome, nivel, xp: dados.xp, xpProximoNivel: balanceamento_js_1.PROGRESSAO.xpPorNivel[nivel] ?? null };
            }),
        };
    }
    // Estado completo da arena.
    static estado(modo) {
        const motor = modo.motor;
        const [equipeA, equipeB] = motor.equipes;
        const resultado = modo.resultadoFinal;
        return {
            modo: modo.nome,
            ambiente: { nome: modo.cenario.nome, descricao: modo.cenario.descricao },
            rodada: motor.rodada,
            filaDeTurnos: motor.filaDaRodada.map((combatente) => combatente.id),
            idDaVez: motor.combatenteDaVez?.id ?? null,
            aguardandoJogador: !modo.terminou && motor.aguardandoJogador,
            equipes: [ConversorParaTela.equipe(equipeA, motor), ConversorParaTela.equipe(equipeB, motor)],
            avisos: ConversorParaTela.avisos(modo, [...equipeA.membros, ...equipeB.membros]),
            estagio: modo instanceof batalha_js_1.Masmorra ? { atual: modo.estagioAtual, total: modo.totalDeEstagios, xpAcumulado: modo.xpAcumulado } : null,
            estagioPendente: modo instanceof batalha_js_1.Masmorra ? modo.estagioPendente : null,
            resultado: resultado ? {
                vencedor: resultado.vencedora?.nome ?? null,
                motivo: resultado.motivo,
                ladoVencedor: resultado.vencedora === equipeA ? 0 : resultado.vencedora === equipeB ? 1 : null,
                // XP que cada herói recebeu ao encerrar o encontro (o Duelo não concede XP).
                xpPorHeroi: modo instanceof batalha_js_1.Encontro ? modo.xpGanhoConcedido : 0,
            } : null,
            ultimaAcao: motor.ultimaAcao,
        };
    }
    // Ações do combatente da vez: ataque básico primeiro, depois as habilidades liberadas.
    static acoes(motor) {
        const ator = motor.combatenteDaVez;
        if (!ator)
            return [];
        return [ator.ataqueBasico, ...ator.habilidades].map((habilidade) => ConversorParaTela.acao(habilidade, ator, motor));
    }
    // Uma ação com disponibilidade e alvos válidos.
    static acao(habilidade, ator, motor) {
        const motivo = habilidade.motivoDeIndisponibilidade(ator);
        return {
            nome: habilidade.nome,
            descricao: habilidade.descricao,
            disponivel: motivo === null,
            motivo,
            recargaRestante: habilidade.recargaAtual,
            recargaTotal: habilidade.recarga,
            tipoAlvo: habilidade.tipoAlvo,
            alvosValidos: habilidade.alvosValidos(ator, motor).map((alvo) => ({ id: alvo.id, nome: alvo.nome })),
        };
    }
    // Um lado da arena.
    static equipe(equipe, motor) {
        const primeiro = equipe.membros[0];
        return {
            nome: equipe.nome,
            controladaPeloJogador: primeiro !== undefined && equipe.estrategiaDe(primeiro) === null,
            membros: equipe.membros.map((membro) => ConversorParaTela.combatente(membro, motor)),
        };
    }
    // Um combatente com vida e status.
    static combatente(combatente, motor) {
        return {
            id: combatente.id,
            nome: combatente.nome,
            tipo: combatente.tipo,
            nivel: combatente instanceof personagens_js_1.Personagem ? combatente.nivel : null,
            vida: combatente.vida,
            vidaMaxima: combatente.vidaMaxima,
            estaVivo: combatente.estaVivo(),
            ehDaVez: motor.combatenteDaVez === combatente,
            recargas: combatente.habilidades.map((habilidade) => ({ nome: habilidade.nome, restante: habilidade.recargaAtual })),
            efeitos: combatente.efeitos.ativos.map((efeito) => ({
                nome: efeito.nome,
                turnosRestantes: efeito.duracao,
                cargas: efeito.cargas,
                aplicadoPor: efeito.aplicador?.nome ?? null,
            })),
        };
    }
    // Textos da faixa de aviso: evento do ambiente, golpes anunciados e Marcas da Cinza.
    static avisos(modo, combatentes) {
        const avisos = [];
        const avisoDoAmbiente = modo.cenario.avisoAtual(modo.motor.rodada);
        if (avisoDoAmbiente)
            avisos.push(avisoDoAmbiente);
        for (const combatente of combatentes.filter((c) => c.estaVivo())) {
            const golpe = combatente.golpeAnunciado;
            if (golpe)
                avisos.push(`${combatente.nome} vai usar ${golpe.habilidade.nome} em ${golpe.alvo.nome} (${golpe.habilidade.valor} de dano).`);
            const marca = combatente.efeitos.buscar('Marca da Cinza');
            if (marca)
                avisos.push(`Marca da Cinza em ${combatente.nome}: explode em ${marca.duracao} turno(s). Use Purificar!`);
        }
        return avisos;
    }
}
exports.ConversorParaTela = ConversorParaTela;
// Porta de entrada do jogo: a única classe que a tela precisa usar.
class Jogo {
    // Cria o jogo com o repositório de contas.
    constructor(repositorio) {
        this._ouvintes = [];
        this._modo = null;
        this._repositorio = repositorio;
    }
    // ---------- Cadastro ----------
    // Classes disponíveis, com atributos e habilidades, para a tela de cadastro.
    listarClasses() {
        return Object.keys(balanceamento_js_1.CLASSES).map((classe) => ConversorParaTela.classe(classe));
    }
    // A interface consulta as mesmas regras usadas pelos modos ao iniciar uma batalha.
    validarComposicao(modo, classes) {
        return (0, batalha_js_1.validarComposicaoDeClasses)(modo, classes);
    }
    // Cria uma conta nova.
    criarConta(id) {
        const conta = new Conta(id);
        if (this._repositorio.buscar(conta.id))
            throw new excecoes_js_1.JogadorDuplicadoError(`a conta "${conta.id}"`);
        this._repositorio.salvar(conta);
        return ConversorParaTela.conta(conta);
    }
    // Abre uma conta existente.
    abrirConta(id) {
        return ConversorParaTela.conta(this.buscarConta(id));
    }
    temConta(id) {
        return this._repositorio.buscar(id) !== null;
    }
    exportarConta(id) {
        return this.buscarConta(id).paraDados();
    }
    importarConta(dados, novoId = dados.id) {
        if (this._repositorio.buscar(novoId))
            throw new excecoes_js_1.JogadorDuplicadoError(`a conta "${novoId}"`);
        const conta = Conta.deDados({ ...dados, id: novoId });
        this._repositorio.salvar(conta);
    }
    // Cadastra um personagem na conta (no máximo um por classe).
    cadastrarPersonagem(idConta, classe, nome) {
        const conta = this.buscarConta(idConta);
        conta.adicionarPersonagem(Jogo.validarClasse(classe), nome);
        this._repositorio.salvar(conta);
        return ConversorParaTela.conta(conta);
    }
    // ---------- Início das batalhas ----------
    // Começa um Duelo.
    iniciarDuelo(desafiante, desafiado, controleDesafiado = 'ia-atenta', controleDesafiante = 'jogador') {
        const registro = this.novoRegistro();
        const heroiA = this.criarHeroi(desafiante, balanceamento_js_1.PROGRESSAO.nivelDoDuelo);
        const heroiB = this.criarHeroi(desafiado, balanceamento_js_1.PROGRESSAO.nivelDoDuelo);
        const duelo = new batalha_js_1.Duelo(heroiA, heroiB, registro, Jogo.estrategia(controleDesafiado), Jogo.estrategia(controleDesafiante));
        return this.comecar(duelo);
    }
    // Começa uma Raid com 4 heróis da conta.
    iniciarRaid(idConta, classes, controle = 'jogador') {
        const herois = this.heroisDaConta(idConta, classes);
        return this.comecar(new batalha_js_1.Raid(herois, this.novoRegistro(), this.salvarXp(idConta), Jogo.estrategia(controle)));
    }
    // Começa uma Masmorra com 2 heróis da conta.
    iniciarMasmorra(idConta, classes, controle = 'jogador', estagioInicial = 1, xpAcumulado = 0, pausarEntreEstagios = false) {
        const herois = this.heroisDaConta(idConta, classes);
        return this.comecar(new batalha_js_1.Masmorra(herois, this.novoRegistro(), this.salvarXp(idConta), Jogo.estrategia(controle), estagioInicial, xpAcumulado, pausarEntreEstagios));
    }
    // Avança a Masmorra para o próximo estágio depois da tela de estágio concluído.
    avancarEstagio() {
        const modo = this.modoAtual();
        if (!(modo instanceof batalha_js_1.Masmorra))
            throw new excecoes_js_1.AcaoInvalidaError('só a Masmorra tem estágios.');
        modo.avancarParaProximoEstagio();
        return this.estadoDaBatalha();
    }
    // ---------- Turnos ----------
    // Estado atual da arena.
    estadoDaBatalha() {
        return ConversorParaTela.estado(this.modoAtual());
    }
    // Ações do combatente da vez, com motivo de bloqueio e alvos válidos.
    acoesDisponiveis() {
        return ConversorParaTela.acoes(this.modoAtual().motor);
    }
    // Executa a ação do jogador.
    executarAcao(nomeHabilidade, idAlvo = null) {
        const motor = this.modoAtual().motor;
        const ator = motor.combatenteDaVez;
        if (!ator || !motor.aguardandoJogador)
            throw new excecoes_js_1.AcaoInvalidaError('não é a vez do jogador.');
        const habilidade = [ator.ataqueBasico, ...ator.habilidades].find((h) => h.nome === nomeHabilidade);
        if (!habilidade)
            throw new excecoes_js_1.JogadorNaoEncontradoError(nomeHabilidade);
        const alvo = idAlvo === null ? null : this.buscarCombatente(idAlvo);
        motor.executarAcao({ habilidade, alvo });
        return this.estadoDaBatalha();
    }
    // Executa um turno da máquina.
    avancarTurnoIA() {
        this.modoAtual().motor.avancarTurnoIA();
        return this.estadoDaBatalha();
    }
    // Executa turnos da máquina até ser a vez do jogador ou a partida acabar.
    avancarAteVezDoJogador() {
        const modo = this.modoAtual();
        while (!modo.terminou && !modo.motor.aguardandoJogador && !(modo instanceof batalha_js_1.Masmorra && modo.estagioPendente))
            modo.motor.avancarTurnoIA();
        return this.estadoDaBatalha();
    }
    // Ouve os eventos do registro de combate (log da tela).
    aoRegistrarEvento(ouvinte) {
        this._ouvintes.push(ouvinte);
        return () => {
            const indice = this._ouvintes.indexOf(ouvinte);
            if (indice >= 0)
                this._ouvintes.splice(indice, 1);
        };
    }
    // ---------- Apoio ----------
    // Inicia o modo e devolve o primeiro estado.
    comecar(modo) {
        modo.iniciar();
        this._modo = modo;
        return this.estadoDaBatalha();
    }
    // Registro novo que repassa os eventos para os ouvintes do jogo.
    novoRegistro() {
        const registro = new batalha_js_1.RegistroDeCombate();
        registro.assinar((evento) => this._ouvintes.forEach((ouvinte) => ouvinte(evento)));
        return registro;
    }
    // Modo em andamento.
    modoAtual() {
        if (!this._modo)
            throw new excecoes_js_1.AcaoInvalidaError('nenhuma batalha em andamento.');
        return this._modo;
    }
    // Conta pelo ID ou erro.
    buscarConta(id) {
        const conta = this._repositorio.buscar(id);
        if (!conta)
            throw new excecoes_js_1.JogadorNaoEncontradoError(`conta ${id}`);
        return conta;
    }
    // Cria o herói salvo na conta, no nível indicado.
    criarHeroi(escolha, nivel) {
        const conta = this.buscarConta(escolha.idConta);
        const dados = conta.buscarPersonagem(Jogo.validarClasse(escolha.classe));
        return FabricaDePersonagens.criar(dados.classe, `${conta.id}:${dados.classe}`, dados.nome, nivel);
    }
    // Cria os heróis da conta, cada um no nível salvo.
    heroisDaConta(idConta, classes) {
        const conta = this.buscarConta(idConta);
        return classes.map((classe) => this.criarHeroi({ idConta, classe }, conta.nivelDe(Jogo.validarClasse(classe))));
    }
    // Função que soma o XP ganho e salva a conta no fim do encontro.
    salvarXp(idConta) {
        return (xpGanho, herois) => {
            if (xpGanho <= 0)
                return;
            const conta = this.buscarConta(idConta);
            herois.forEach((heroi) => conta.adicionarXp(heroi.classe, xpGanho));
            this._repositorio.salvar(conta);
        };
    }
    // Busca um combatente da luta atual pelo ID.
    buscarCombatente(id) {
        const [equipeA, equipeB] = this.modoAtual().motor.equipes;
        const combatente = [...equipeA.membros, ...equipeB.membros].find((membro) => membro.id === id);
        if (!combatente)
            throw new excecoes_js_1.JogadorNaoEncontradoError(id);
        return combatente;
    }
    // Garante que a classe vinda da tela existe.
    static validarClasse(classe) {
        if (!(classe in balanceamento_js_1.CLASSES))
            throw new excecoes_js_1.AcaoInvalidaError(`a classe "${classe}" não existe.`);
        return classe;
    }
    // Estratégia correspondente ao controle escolhido.
    static estrategia(controle) {
        if (controle === 'ia-iniciante')
            return new ia_js_1.EstrategiaHeroiIniciante();
        if (controle === 'ia-atenta')
            return new ia_js_1.EstrategiaHeroiAtenta();
        return null;
    }
}
exports.Jogo = Jogo;

    },
    'game/personagens.js': function (module, exports, require) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GuardiaoCaido = exports.GolemDePedra = exports.Esqueleto = exports.ChefeDaRaid = exports.Chefe = exports.AranhaVenenosa = exports.Inimigo = exports.Paladino = exports.Mago = exports.Guerreiro = exports.Curandeiro = exports.Barbaro = exports.Assassino = exports.Personagem = exports.Jogador = void 0;
// Jogadores da arena: heróis e inimigos.
const balanceamento_js_1 = require("./balanceamento.js");
const excecoes_js_1 = require("./excecoes.js");
const efeitos_js_1 = require("./efeitos.js");
const habilidades_js_1 = require("./habilidades.js");
const ia_js_1 = require("./ia.js");
// Base abstrata de tudo que luta: heróis e inimigos.
class Jogador {
    // Cria o combatente com seus atributos.
    constructor(id, nome, atributos) {
        this._ataqueBasico = new habilidades_js_1.AtaqueBasico();
        this._habilidades = [];
        this._alvoAtual = null;
        this._id = id;
        this._nome = nome;
        this._vidaMaxima = atributos.vida;
        this._vida = atributos.vida;
        this._ataque = atributos.ataque;
        this._defesa = atributos.defesa;
        this._velocidade = atributos.velocidade;
        this._efeitos = new efeitos_js_1.GerenciadorDeEfeitos(this);
    }
    // Identificador único na batalha.
    get id() {
        return this._id;
    }
    // Nome exibido.
    get nome() {
        return this._nome;
    }
    // Vida atual.
    get vida() {
        return this._vida;
    }
    // Vida máxima.
    get vidaMaxima() {
        return this._vidaMaxima;
    }
    // Ataque base.
    get ataque() {
        return this._ataque;
    }
    // Defesa, subtraída do dano bruto recebido.
    get defesa() {
        return this._defesa;
    }
    // Velocidade, base da iniciativa.
    get velocidade() {
        return this._velocidade;
    }
    // Se ainda está de pé.
    estaVivo() {
        return this._vida > 0;
    }
    // Vida atual como fração da máxima (0 a 1).
    get fracaoDeVida() {
        return this._vida / this._vidaMaxima;
    }
    // Efeitos ativos sobre o combatente.
    get efeitos() {
        return this._efeitos;
    }
    // Ataque básico, sem recarga.
    get ataqueBasico() {
        return this._ataqueBasico;
    }
    // Habilidades que o combatente pode usar (sem o ataque básico).
    get habilidades() {
        return [...this._habilidades];
    }
    // Último alvo de ataque de alvo único.
    get alvoAtual() {
        return this._alvoAtual;
    }
    // Golpe anunciado para o próximo turno.
    get golpeAnunciado() {
        return null;
    }
    // Atualiza o alvo atual.
    definirAlvoAtual(alvo) {
        this._alvoAtual = alvo;
    }
    // Iniciativa na rodada; a ordem do turno usa este método.
    iniciativa(_rodada) {
        return this._velocidade;
    }
    // Ataca um alvo (Template Method).
    atacar(alvo, danoBase, contexto, opcoes = {}) {
        if (!this.estaVivo())
            throw new excecoes_js_1.JogadorDerrotadoError(this.nome);
        if (!alvo.estaVivo())
            throw new excecoes_js_1.JogadorDerrotadoError(alvo.nome);
        let dano = this.calcularDano(danoBase, alvo, contexto, opcoes.habilidade);
        dano = contexto.cenario.ajustarDano(this, dano);
        if (!opcoes.ignoraDefesa)
            dano = Math.max(balanceamento_js_1.REGRAS.danoMinimo, dano - alvo.defesa);
        return alvo.receberDano(dano, this, contexto, opcoes.tipo ?? 'direto');
    }
    // Dano bruto do ataque, antes do ambiente e da defesa.
    calcularDano(danoBase, _alvo, _contexto, _habilidade) {
        return danoBase * (1 + this._efeitos.bonusDeAtaque());
    }
    // Recebe dano já descontada a defesa.
    receberDano(dano, _agressor, contexto, tipo) {
        if (!this.estaVivo())
            return 0;
        const ehAtaque = tipo === 'direto' || tipo === 'area';
        if (ehAtaque && this._efeitos.possui('Intocável')) {
            contexto.registro.registrar('efeito', `${this.nome} está Intocável e não sofre dano.`);
            return 0;
        }
        if (tipo === 'direto' && this._efeitos.possui('Esquiva')) {
            this._efeitos.remover('Esquiva');
            contexto.registro.registrar('efeito', `${this.nome} desvia do ataque.`);
            return 0;
        }
        const reducao = ehAtaque ? this.reducaoTotal(contexto) : 0;
        const sofrido = Math.ceil(dano * (1 - reducao));
        this._vida = Math.max(0, this._vida - sofrido);
        contexto.registro.registrar('dano', `${this.nome} sofre ${sofrido} de dano (${this._vida}/${this._vidaMaxima}).`);
        if (!this.estaVivo())
            contexto.registro.registrar('derrota', `${this.nome} foi derrotado.`);
        return sofrido;
    }
    // Cura um aliado (ou a si mesmo) e avisa os inimigos, que ganham ameaça.
    curar(alvo, valor, contexto) {
        const curado = alvo.receberCura(valor, contexto);
        contexto.notificarCura(this, curado);
        return curado;
    }
    // Recebe cura.
    receberCura(valor, contexto) {
        if (!this.estaVivo())
            throw new excecoes_js_1.JogadorDerrotadoError(this.nome);
        const ajustado = Math.ceil(valor * this._efeitos.modificadorDeCura());
        const curado = Math.min(ajustado, this._vidaMaxima - this._vida);
        this._vida += curado;
        contexto.registro.registrar('cura', `${this.nome} recupera ${curado} de vida (${this._vida}/${this._vidaMaxima}).`);
        return curado;
    }
    // Perde vida por custo de habilidade (Frenesi).
    sacrificarVida(quantidade) {
        this._vida = Math.max(1, this._vida - quantidade);
    }
    // Redução de dano que este combatente concede aos aliados vivos (aura).
    reducaoConcedidaAosAliados() {
        return 0;
    }
    // Se o combatente aceita o efeito.
    podeReceber(_efeito) {
        return true;
    }
    // Estratégia própria da IA, para inimigos.
    estrategiaPropria() {
        return null;
    }
    // Reage a uma cura feita por um adversário.
    perceberCura(_curador, _quantidade) { }
    // Chamado depois que uma habilidade termina de agir.
    aoFinalizarAcao(_contexto) { }
    // Chamado no fim do próprio turno (passo 6).
    aoFimDoTurno(_contexto) { }
    // Chamado quando o combatente perde o turno por estar atordoado (passo 3).
    aoPerderTurnoPorAtordoamento(_contexto) { }
    // Passo 1 do turno: todas as recargas caem 1.
    reduzirRecargas() {
        this._habilidades.forEach((habilidade) => habilidade.reduzirRecarga());
    }
    // Limpa efeitos, recargas e alvo antes de uma nova luta.
    prepararNovaLuta() {
        this._efeitos.limpar();
        this._habilidades.forEach((habilidade) => habilidade.reiniciarRecarga());
        this._alvoAtual = null;
    }
    // Recupera uma fração da vida máxima sem passar dela (entre estágios da Masmorra).
    recuperarFracaoDaVida(fracao) {
        this._vida = Math.min(this._vidaMaxima, this._vida + Math.ceil(this._vidaMaxima * fracao));
    }
    // Registra as habilidades do combatente.
    registrarHabilidades(...habilidades) {
        this._habilidades = habilidades;
    }
    // Todas as habilidades registradas, mesmo as ainda bloqueadas por nível.
    get habilidadesRegistradas() {
        return [...this._habilidades];
    }
    // Define a vida diretamente, dentro de 0 e da vida máxima.
    definirVida(vida) {
        this._vida = Math.max(0, Math.min(this._vidaMaxima, vida));
    }
    // Soma das reduções: efeitos próprios mais auras de aliados vivos.
    reducaoTotal(contexto) {
        let auras = 0;
        for (let aliado of contexto.aliadosDe(this)) {
            if (aliado !== this) {
                auras += aliado.reducaoConcedidaAosAliados();
            }
        }
        return Math.min(1, this._efeitos.reducaoDeDano() + auras);
    }
}
exports.Jogador = Jogador;
// Base abstrata dos heróis jogáveis.
class Personagem extends Jogador {
    // Cria o herói com classe e nível.
    constructor(id, nome, classe, nivel) {
        super(id, nome, balanceamento_js_1.CLASSES[classe]);
        this._classe = classe;
        this._nivel = Personagem.validarNivel(nivel);
    }
    // Nível máximo que a progressão alcança.
    static get nivelMaximo() {
        return balanceamento_js_1.PROGRESSAO.xpPorNivel.length;
    }
    // Classe do herói.
    get classe() {
        return this._classe;
    }
    // Nome da classe para exibição e para os ambientes.
    get tipo() {
        return balanceamento_js_1.CLASSES[this._classe].nomeExibicao;
    }
    // Papel na equipe (tanque, suporte ou dano).
    get papel() {
        return balanceamento_js_1.CLASSES[this._classe].papel;
    }
    // Nível atual.
    get nivel() {
        return this._nivel;
    }
    // Muda o nível, dentro dos limites da progressão.
    set nivel(nivel) {
        this._nivel = Personagem.validarNivel(nivel);
    }
    // Só as habilidades liberadas no nível atual.
    get habilidades() {
        return this.habilidadesRegistradas.filter((habilidade) => habilidade.nivelDeDesbloqueio <= this._nivel);
    }
    // Habilidades ainda bloqueadas por nível, para a tela mostrar o que vem pela frente.
    get habilidadesBloqueadas() {
        return this.habilidadesRegistradas.filter((habilidade) => habilidade.nivelDeDesbloqueio > this._nivel);
    }
    // Garante que o nível está entre 1 e o máximo.
    static validarNivel(nivel) {
        if (!Number.isInteger(nivel) || nivel < 1 || nivel > Personagem.nivelMaximo) {
            throw new excecoes_js_1.AcaoInvalidaError(`nível ${nivel} não existe (use de 1 a ${Personagem.nivelMaximo}).`);
        }
        return nivel;
    }
}
exports.Personagem = Personagem;
// Assassino: dano explosivo. Passivas: Emboscada e Pelas Costas.
class Assassino extends Personagem {
    // Cria o Assassino.
    constructor(id, nome, nivel) {
        super(id, nome, 'Assassino', nivel);
        this.registrarHabilidades(new habilidades_js_1.GolpePelasCostas(), new habilidades_js_1.LaminaEnvenenada(), new habilidades_js_1.PassoSombrio());
    }
    // Emboscada na primeira rodada.
    iniciativa(rodada) {
        return rodada === 1 ? super.iniciativa(rodada) + balanceamento_js_1.PASSIVAS.emboscada : super.iniciativa(rodada);
    }
    // Aplica o bônus Pelas Costas no Golpe pelas Costas.
    calcularDano(danoBase, alvo, contexto, habilidade) {
        const dano = super.calcularDano(danoBase, alvo, contexto, habilidade);
        if (!(habilidade instanceof habilidades_js_1.GolpePelasCostas) || !this.alvoExpostoAsCostas(alvo))
            return dano;
        contexto.registro.registrar('acao', `Pelas Costas: ${alvo.nome} está exposto!`);
        return dano * balanceamento_js_1.PASSIVAS.pelasCostas;
    }
    // O alvo está atordoado ou atacando outro herói.
    alvoExpostoAsCostas(alvo) {
        const focadoEmOutro = alvo.alvoAtual !== null && alvo.alvoAtual !== this;
        return alvo.efeitos.possui('Atordoado') || focadoEmOutro;
    }
}
exports.Assassino = Assassino;
// Bárbaro: dano físico. Passiva Dor é Poder: dano sofrido reforça o próximo ataque.
class Barbaro extends Personagem {
    // Cria o Bárbaro.
    constructor(id, nome, nivel) {
        super(id, nome, 'Barbaro', nivel);
        this._carga = 0;
        this._cargaUsadaNaAcao = false;
        this.registrarHabilidades(new habilidades_js_1.GolpeBrutal(), new habilidades_js_1.Frenesi(), new habilidades_js_1.Redemoinho());
    }
    // Carga acumulada do Dor é Poder.
    get carga() {
        return this._carga;
    }
    // Sofre o dano e o transforma em carga.
    receberDano(dano, agressor, contexto, tipo) {
        const sofrido = super.receberDano(dano, agressor, contexto, tipo);
        this._carga = Math.min(balanceamento_js_1.PASSIVAS.dorEPoderCargaMaxima, this._carga + sofrido);
        return sofrido;
    }
    // Reforça o ataque com a carga.
    calcularDano(danoBase, alvo, contexto, habilidade) {
        const dano = super.calcularDano(danoBase, alvo, contexto, habilidade);
        if (this._carga === 0)
            return dano;
        this._cargaUsadaNaAcao = true;
        const bonus = balanceamento_js_1.PASSIVAS.dorEPoderBonusMaximo * (this._carga / balanceamento_js_1.PASSIVAS.dorEPoderCargaMaxima);
        return dano * (1 + bonus);
    }
    // Gasta a carga depois de uma ação que causou dano.
    aoFinalizarAcao(contexto) {
        super.aoFinalizarAcao(contexto);
        if (!this._cargaUsadaNaAcao)
            return;
        this._carga = 0;
        this._cargaUsadaNaAcao = false;
    }
    // A carga não passa de uma luta para outra.
    prepararNovaLuta() {
        super.prepararNovaLuta();
        this._carga = 0;
    }
}
exports.Barbaro = Barbaro;
// Curandeiro: suporte. Passiva Esperança: cura mais quem está com pouca vida.
class Curandeiro extends Personagem {
    // Cria o Curandeiro.
    constructor(id, nome, nivel) {
        super(id, nome, 'Curandeiro', nivel);
        this.registrarHabilidades(new habilidades_js_1.Cura(), new habilidades_js_1.Purificar(), new habilidades_js_1.CuraEmGrupo());
    }
    // Aplica a Esperança antes de curar.
    curar(alvo, valor, contexto) {
        if (alvo.fracaoDeVida < balanceamento_js_1.PASSIVAS.esperancaLimiteVida) {
            contexto.registro.registrar('cura', `Esperança: ${alvo.nome} recebe cura reforçada.`);
            return super.curar(alvo, valor * balanceamento_js_1.PASSIVAS.esperancaMultiplicador, contexto);
        }
        return super.curar(alvo, valor, contexto);
    }
}
exports.Curandeiro = Curandeiro;
// Guerreiro: tanque. Passiva Contra-ataque: revida enquanto provoca.
class Guerreiro extends Personagem {
    // Cria o Guerreiro.
    constructor(id, nome, nivel) {
        super(id, nome, 'Guerreiro', nivel);
        this.registrarHabilidades(new habilidades_js_1.GritoDeGuerra(), new habilidades_js_1.GolpeAtordoante(), new habilidades_js_1.GolpeDilacerante());
    }
    // Sofre o dano normalmente e, se estiver provocando, contra-ataca.
    receberDano(dano, agressor, contexto, tipo) {
        const sofrido = super.receberDano(dano, agressor, contexto, tipo);
        const foiAtaque = tipo === 'direto' || tipo === 'area';
        if (foiAtaque && agressor && agressor.estaVivo() && this.estaVivo() && this.estaProvocando(contexto)) {
            contexto.registro.registrar('acao', `Contra-ataque de ${this.nome} em ${agressor.nome}.`);
            agressor.receberDano(agressor.ataque * balanceamento_js_1.PASSIVAS.contraAtaque, this, contexto, 'reflexo');
        }
        return sofrido;
    }
    // Se algum inimigo vivo está provocado por este Guerreiro.
    estaProvocando(contexto) {
        return contexto.inimigosDe(this).some((inimigo) => inimigo.efeitos.provocadorAtual() === this);
    }
}
exports.Guerreiro = Guerreiro;
// Mago: dano mágico. Passiva Pavio Curto: Raio Arcano detona a Queimadura.
class Mago extends Personagem {
    // Cria o Mago.
    constructor(id, nome, nivel) {
        super(id, nome, 'Mago', nivel);
        this.registrarHabilidades(new habilidades_js_1.BolaDeFogo(), new habilidades_js_1.RaioArcano(), new habilidades_js_1.ChuvaDeMeteoros());
    }
    // Soma ao Raio Arcano o dano restante da Queimadura do alvo.
    calcularDano(danoBase, alvo, contexto, habilidade) {
        const dano = super.calcularDano(danoBase, alvo, contexto, habilidade);
        const queimadura = alvo.efeitos.buscar('Queimadura');
        if (!(habilidade instanceof habilidades_js_1.RaioArcano) || !queimadura)
            return dano;
        alvo.efeitos.remover('Queimadura');
        const restante = queimadura.duracao * balanceamento_js_1.EFEITOS.queimadura.dano * (1 + balanceamento_js_1.PASSIVAS.pavioCurtoBonus);
        contexto.registro.registrar('acao', `Pavio Curto: ${this.nome} detona a Queimadura de ${alvo.nome}.`);
        return dano + restante;
    }
}
exports.Mago = Mago;
// Paladino: tanque. Passiva Baluarte: aliados recebem menos dano.
class Paladino extends Personagem {
    // Cria o Paladino.
    constructor(id, nome, nivel) {
        super(id, nome, 'Paladino', nivel);
        this.registrarHabilidades(new habilidades_js_1.ChamadoSagrado(), new habilidades_js_1.MarteloDoJulgamento(), new habilidades_js_1.Intocavel());
    }
    // Baluarte: aura de redução de dano para os aliados.
    reducaoConcedidaAosAliados() {
        return this.estaVivo() ? balanceamento_js_1.PASSIVAS.baluarte : 0;
    }
}
exports.Paladino = Paladino;
// Base abstrata dos inimigos, controlados pela máquina.
class Inimigo extends Jogador {
    // Cria o inimigo com os dados da ficha.
    constructor(id, dados, sufixo = '') {
        super(id, sufixo ? `${dados.nome} ${sufixo}` : dados.nome, dados);
        this._ameaca = new ia_js_1.TabelaAmeaca();
        this._especie = dados.nome;
        this._iniciativa = dados.iniciativa;
        this._estrategia = this.criarEstrategia(this._ameaca);
    }
    // Espécie do inimigo.
    get tipo() {
        return this._especie;
    }
    // Tabela de ameaça deste inimigo.
    get ameaca() {
        return this._ameaca;
    }
    // Iniciativa fixa da ficha.
    iniciativa(_rodada) {
        return this._iniciativa;
    }
    // A IA deste inimigo.
    estrategiaPropria() {
        return this._estrategia;
    }
    // Sofre o dano e anota a ameaça de quem causou.
    receberDano(dano, agressor, contexto, tipo) {
        const sofrido = super.receberDano(dano, agressor, contexto, tipo);
        if (agressor && sofrido > 0)
            this._ameaca.registrar(agressor, sofrido * balanceamento_js_1.AMEACA.porPontoDeDano);
        return sofrido;
    }
    // Curas dos heróis geram ameaça extra.
    perceberCura(curador, quantidade) {
        this._ameaca.registrar(curador, quantidade * balanceamento_js_1.AMEACA.porPontoDeCura);
    }
    // Cria a IA do inimigo.
    criarEstrategia(ameaca) {
        return new ia_js_1.EstrategiaPorAmeaca(ameaca);
    }
}
exports.Inimigo = Inimigo;
// Aranha Venenosa: ignora a ameaça e foca o herói com menos vida.
class AranhaVenenosa extends Inimigo {
    // Cria a aranha.
    constructor(id, sufixo = '') {
        super(id, balanceamento_js_1.INIMIGOS.aranhaVenenosa, sufixo);
        this.registrarHabilidades(new habilidades_js_1.Picada());
    }
    // IA que mira o herói mais fraco.
    criarEstrategia(ameaca) {
        return new ia_js_1.EstrategiaMenorVida(ameaca);
    }
}
exports.AranhaVenenosa = AranhaVenenosa;
// Base dos chefes: golpe anunciado, imunidade ao Stun e Fase de Ira.
class Chefe extends Inimigo {
    // Cria o chefe com os dados da ficha.
    constructor(id, dados) {
        super(id, dados);
        this._golpeAnunciado = null;
        this._turnosImuneAoStun = 0;
        this._atordoadoNesteTurno = false;
    }
    // Golpe anunciado para o próximo turno, se houver.
    get golpeAnunciado() {
        return this._golpeAnunciado;
    }
    // Turnos restantes de imunidade ao Stun.
    get turnosImuneAoStun() {
        return this._turnosImuneAoStun;
    }
    // Entrega o golpe anunciado para ser resolvido e limpa o anúncio.
    consumirGolpeAnunciado() {
        const golpe = this._golpeAnunciado;
        this._golpeAnunciado = null;
        return golpe;
    }
    // Alvo do golpe telegrafado: quem provoca; senão, o de maior ameaça; senão, o primeiro herói.
    escolherAlvoDoGolpe(contexto) {
        const provocador = this.efeitos.provocadorAtual();
        if (provocador && provocador.estaVivo())
            return provocador;
        const herois = contexto.inimigosDe(this);
        return this.ameaca.maisAmeacador(herois) ?? herois[0] ?? null;
    }
    // Fase de Ira: mais dano com pouca vida.
    calcularDano(danoBase, alvo, contexto, habilidade) {
        const dano = super.calcularDano(danoBase, alvo, contexto, habilidade);
        return this.fracaoDeVida < balanceamento_js_1.CHEFES.faseDeIraLimiteVida ? dano * (1 + balanceamento_js_1.CHEFES.faseDeIraBonus) : dano;
    }
    // Recusa o Stun durante a imunidade.
    podeReceber(efeito) {
        if (efeito.nome === 'Atordoado' && this._turnosImuneAoStun > 0)
            return false;
        return super.podeReceber(efeito);
    }
    // O Stun faz o chefe perder o turno, adiando o golpe anunciado em 1 turno e iniciando a imunidade.
    aoPerderTurnoPorAtordoamento(contexto) {
        super.aoPerderTurnoPorAtordoamento(contexto);
        if (this._golpeAnunciado) {
            contexto.registro.registrar('aviso', `${this._golpeAnunciado.habilidade.nome} foi adiado em 1 turno pelo Stun!`);
        }
        this._turnosImuneAoStun = balanceamento_js_1.EFEITOS.atordoamento.imunidadeDoChefe;
        this._atordoadoNesteTurno = true;
    }
    // No fim do turno: conta a imunidade e anuncia o próximo golpe, se ele estará pronto.
    aoFimDoTurno(contexto) {
        super.aoFimDoTurno(contexto);
        if (!this._atordoadoNesteTurno && this._turnosImuneAoStun > 0)
            this._turnosImuneAoStun -= 1;
        this._atordoadoNesteTurno = false;
        this.anunciarGolpeSePronto(contexto);
    }
    // Limpa anúncio e imunidade entre lutas.
    prepararNovaLuta() {
        super.prepararNovaLuta();
        this._golpeAnunciado = null;
        this._turnosImuneAoStun = 0;
    }
    // IA de chefe, que resolve o golpe anunciado antes de tudo.
    criarEstrategia(ameaca) {
        return new ia_js_1.EstrategiaChefe(ameaca, this);
    }
    // Anuncia o golpe se ele estiver pronto no próximo turno do chefe.
    anunciarGolpeSePronto(contexto) {
        const golpe = this.golpeTelegrafado;
        if (!this.estaVivo() || this._golpeAnunciado || golpe.recargaAtual > 1)
            return;
        const alvo = this.escolherAlvoDoGolpe(contexto);
        if (!alvo)
            return;
        this._golpeAnunciado = { habilidade: golpe, alvo };
        contexto.registro.registrar('aviso', `${this.nome} prepara ${golpe.nome} contra ${alvo.nome} (${golpe.valor} de dano)!`);
    }
}
exports.Chefe = Chefe;
// Chefe da Raid: Sopro Flamejante, Golpe Esmagador e Marca da Cinza.
class ChefeDaRaid extends Chefe {
    // Cria o Chefe da Raid.
    constructor(id) {
        super(id, balanceamento_js_1.INIMIGOS.chefeDaRaid);
        this._golpeEsmagador = new habilidades_js_1.GolpeEsmagador();
        this.registrarHabilidades(new habilidades_js_1.SoproFlamejante(), this._golpeEsmagador, new habilidades_js_1.MarcaDaCinza());
    }
    // O Golpe Esmagador.
    get golpeTelegrafado() {
        return this._golpeEsmagador;
    }
}
exports.ChefeDaRaid = ChefeDaRaid;
// Esqueleto: volta uma vez com 30% da vida (Reagrupar).
class Esqueleto extends Inimigo {
    // Cria o esqueleto.
    constructor(id, sufixo = '') {
        super(id, balanceamento_js_1.INIMIGOS.esqueleto, sufixo);
        this._jaReagrupou = false;
        this.registrarHabilidades(new habilidades_js_1.LaminaEnferrujada());
    }
    // Sofre o dano e, se cair pela primeira vez, se reagrupa.
    receberDano(dano, agressor, contexto, tipo) {
        const sofrido = super.receberDano(dano, agressor, contexto, tipo);
        if (!this.estaVivo() && !this._jaReagrupou) {
            this._jaReagrupou = true;
            this.definirVida(Math.ceil(this.vidaMaxima * balanceamento_js_1.INIMIGOS.esqueleto.vidaAoReagrupar));
            contexto.registro.registrar('aviso', `${this.nome} se reagrupa com ${this.vida} de vida!`);
        }
        return sofrido;
    }
}
exports.Esqueleto = Esqueleto;
// Golem de Pedra: imune a Veneno, Queimadura e Sangramento.
class GolemDePedra extends Inimigo {
    // Cria o golem.
    constructor(id, sufixo = '') {
        super(id, balanceamento_js_1.INIMIGOS.golemDePedra, sufixo);
        this.registrarHabilidades(new habilidades_js_1.PancadaSismica());
    }
    // Recusa qualquer dano contínuo.
    podeReceber(efeito) {
        return !efeito.ehDanoContinuo;
    }
}
exports.GolemDePedra = GolemDePedra;
// Guardião Caído, chefe da Masmorra.
class GuardiaoCaido extends Chefe {
    // Cria o Guardião Caído.
    constructor(id) {
        super(id, balanceamento_js_1.INIMIGOS.guardiaoCaido);
        this._golpeDevastador = new habilidades_js_1.GolpeDevastador();
        this.registrarHabilidades(this._golpeDevastador);
    }
    // O Golpe Devastador.
    get golpeTelegrafado() {
        return this._golpeDevastador;
    }
    // Mira o herói de maior ataque quando ninguém provoca.
    escolherAlvoDoGolpe(contexto) {
        const provocador = this.efeitos.provocadorAtual();
        if (provocador && provocador.estaVivo())
            return provocador;
        let maisForte = null;
        for (let heroi of contexto.inimigosDe(this)) {
            if (maisForte === null || heroi.ataque > maisForte.ataque) {
                maisForte = heroi;
            }
        }
        return maisForte;
    }
}
exports.GuardiaoCaido = GuardiaoCaido;

    },
    'data/game-data.js': function (module, exports, require) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
(function () {
    "use strict";
    const characters = [
        {
            id: "guerreiro", name: "Guerreiro", role: "Tanque e controle", roleType: "tank",
            sprite: "assets/characters/guerreiro.png", spriteCols: 12, spriteRows: 8,
            stats: { hp: 110, atk: 16, def: 6, speed: 5 },
            lore: "Blindado em aço prateado com escudo carmesim. Controla multidões e cancela golpes telegrafados.",
            passive: "Contra-ataque: enquanto provoca inimigos, ao sofrer dano devolve 30% do ataque dele ao agressor.",
            skills: [
                { name: "Grito de Guerra", unlock: "Inicial", cooldown: 6, value: "Provocação", target: "Todos os inimigos", effect: "Provocado por 2 turnos e dano recebido -15%.", note: "Atrai o boss e os mobs ao redor para o Guerreiro." },
                { name: "Golpe Atordoante", unlock: "Inicial", cooldown: 5, value: "20 de dano", target: "Inimigo", effect: "Stun por 1 turno.", note: "O boss fica imune por 2 turnos depois." },
                { name: "Golpe Dilacerante", unlock: "Nível 2", cooldown: 3, value: "14 de dano", target: "Inimigo", effect: "Sangramento por 3 turnos.", note: "O Sangramento reduz a cura recebida pela metade." },
                { name: "Muralha", unlock: "Nível 3 (se disponível)", cooldown: 7, value: "Defesa", target: "Si mesmo", effect: "Dano recebido -35% por 2 turnos.", note: "" }
            ]
        },
        {
            id: "mago", name: "Mago", role: "Dano mágico", roleType: "damage",
            sprite: "assets/characters/mago.png", spriteCols: 6, spriteRows: 8,
            stats: { hp: 85, atk: 12, def: 3, speed: 6 },
            lore: "Arcanista de manto sombrio e orbes flutuantes. O Covil de Brasas favorece o dano do Mago.",
            passive: "Pavio Curto: Raio Arcano em alvo queimado consome a Queimadura e causa o dano restante de uma vez, com +25%.",
            skills: [
                { name: "Bola de Fogo", unlock: "Inicial", cooldown: 3, value: "32 de dano", target: "Inimigo", effect: "Queimadura por 2 turnos.", note: "" },
                { name: "Raio Arcano", unlock: "Inicial", cooldown: 2, value: "22 de dano", target: "Inimigo", effect: "Dano mágico.", note: "" },
                { name: "Chuva de Meteoros", unlock: "Nível 2", cooldown: 5, value: "15 de dano", target: "Todos os inimigos", effect: "Dano em área.", note: "Útil no Raid e na Masmorra." },
                { name: "Raio de Gelo", unlock: "Nível 3 (se disponível)", cooldown: 4, value: "20 de dano", target: "Inimigo", effect: "Congelado por 1 turno.", note: "Só entra se o status Congelado entrar." }
            ]
        },
        {
            id: "curandeiro", name: "Curandeiro", role: "Suporte", roleType: "healer",
            sprite: "assets/characters/curandeiro.png", spriteCols: 6, spriteRows: 8,
            stats: { hp: 95, atk: 12, def: 4, speed: 5 },
            lore: "Guardião das vestes esmeralda e cajado ancestral. Indispensável para purificar maldições nas incursões.",
            passive: "Esperança: aliados com menos de 30% da vida máxima recebem 50% a mais de cura. Vale só para aliados.",
            skills: [
                { name: "Cura", unlock: "Inicial", cooldown: 3, value: "25 de cura", target: "Aliado ou si mesmo", effect: "A vida não passa do máximo.", note: "Sangramento reduz a cura pela metade." },
                { name: "Purificar", unlock: "Inicial", cooldown: 3, value: "Remove status", target: "Aliado ou si mesmo", effect: "Remove Veneno, Queimadura e Sangramento.", note: "O ciclo de turno mantém Stun e Provocado até expirarem." },
                { name: "Cura em Grupo", unlock: "Nível 2", cooldown: 5, value: "12 de cura", target: "Todos os aliados", effect: "Cura em área.", note: "" },
                { name: "Luz Sagrada", unlock: "Nível 3 (se disponível)", cooldown: 3, value: "20 de dano", target: "Inimigo", effect: "Dano.", note: "Ataque para o Curandeiro não ficar inútil sozinho." }
            ]
        },
        {
            id: "paladino", name: "Paladino", role: "Tanque e dano sagrado", roleType: "tank",
            sprite: "assets/characters/paladino.png", spriteCols: 6, spriteRows: 8,
            stats: { hp: 115, atk: 17, def: 7, speed: 3 },
            lore: "Cavaleiro de armadura dourada. Sustenta a equipe mesmo agindo por último, com velocidade 3.",
            passive: "Baluarte: enquanto estiver vivo, os aliados recebem 10% menos dano. O Martelo do Julgamento ignora defesa.",
            skills: [
                { name: "Chamado Sagrado", unlock: "Inicial", cooldown: 5, value: "Provocação", target: "1 inimigo", effect: "Provocado por 2 turnos e dano recebido -30%.", note: "Foca um inimigo só, como o boss." },
                { name: "Martelo do Julgamento", unlock: "Inicial", cooldown: 4, value: "24 de dano", target: "Inimigo", effect: "Ignora a defesa do alvo.", note: "Substitui a Imposição de Mãos." },
                { name: "Intocável", unlock: "Nível 2", cooldown: 7, value: "Defesa", target: "Si mesmo", effect: "Imune a dano durante 1 ação do inimigo.", note: "" },
                { name: "Aura Protetora", unlock: "Nível 3 (se disponível)", cooldown: 7, value: "Defesa em grupo", target: "Todos os aliados", effect: "Dano recebido -15% por 2 turnos.", note: "" }
            ]
        },
        {
            id: "barbaro", name: "Bárbaro", role: "Dano físico", roleType: "damage",
            sprite: "assets/characters/barbaro.png", spriteCols: 6, spriteRows: 8,
            stats: { hp: 95, atk: 16, def: 4, speed: 5 },
            lore: "Guerreiro de elmo com chifres e machado pesado que converte ferimentos em força devastadora.",
            passive: "Dor é Poder: dano sofrido vira carga (máximo 15); o próximo ataque recebe 15% da carga. A Fúria chega a +50%.",
            skills: [
                { name: "Golpe Brutal", unlock: "Inicial", cooldown: 2, value: "28 de dano", target: "Inimigo", effect: "Dano físico.", note: "" },
                { name: "Frenesi", unlock: "Inicial", cooldown: 5, value: "Bônus", target: "Si mesmo", effect: "Ataque +30% por 2 turnos.", note: "Custa 10 de vida ao usar." },
                { name: "Redemoinho", unlock: "Nível 2", cooldown: 4, value: "16 de dano", target: "Todos os inimigos", effect: "Dano em área.", note: "" },
                { name: "Investida Selvagem", unlock: "Nível 3 (se disponível)", cooldown: 5, value: "34 de dano", target: "Inimigo", effect: "Dano.", note: "O Bárbaro sofre 10% do dano causado." }
            ]
        },
        {
            id: "assassino", name: "Assassino", role: "Dano explosivo", roleType: "damage",
            sprite: "assets/characters/assassino.png", spriteCols: 6, spriteRows: 8,
            stats: { hp: 90, atk: 19, def: 3, speed: 9 },
            lore: "Figura encapuzada de olhar escarlate e adagas gêmeas. Na Cripta Sombria, recebe +10% de dano.",
            passive: "Pelas costas: dano x1,5 contra alvo atordoado ou focado em outro herói. Emboscada: +3 de iniciativa na rodada 1.",
            skills: [
                { name: "Golpe pelas Costas", unlock: "Inicial", cooldown: 2, value: "34 de dano", target: "Inimigo", effect: "Dano x1,5 se o alvo estiver atordoado ou focado em outro herói.", note: "" },
                { name: "Lâmina Envenenada", unlock: "Inicial", cooldown: 3, value: "16 de dano", target: "Inimigo", effect: "Veneno por 3 turnos, até 3 cargas.", note: "" },
                { name: "Passo Sombrio", unlock: "Nível 2", cooldown: 5, value: "Esquiva", target: "Si mesmo", effect: "Desvia do próximo ataque recebido.", note: "" },
                { name: "Execução", unlock: "Nível 3 (se disponível)", cooldown: 6, value: "30 de dano", target: "Inimigo", effect: "Dano x2 se o alvo tiver menos de 25% de vida.", note: "" }
            ]
        }
    ];
    const enemies = [
        {
            id: "esqueleto", name: "Esqueleto", type: "Mob da Cripta", sprite: "assets/monsters/esqueleto.png", spriteCols: 6, spriteRows: 8,
            stats: { hp: 60, atk: 13, def: 4, speed: 5 },
            lore: "Sentinela reanimado das catacumbas. Suas lâminas oxidadas causam hemorragias persistentes.",
            ability: "Lâmina Enferrujada: recarga 3; causa Sangramento por 3 turnos.",
            behavior: "Ressurge uma vez com 30% da vida. Usa a lâmina quando disponível; caso contrário, ataca o herói da frente."
        },
        {
            id: "aranha", name: "Aranha Venenosa", type: "Mob da Cripta", sprite: "assets/monsters/aranha.png", spriteCols: 6, spriteRows: 9,
            stats: { hp: 45, atk: 11, def: 2, speed: 8 },
            lore: "Aracnídeo gigante que espreita nas teias superiores da cripta e injeta toxina cumulativa.",
            ability: "Picada: recarga 3; causa Veneno.",
            behavior: "Foca o herói com menos vida. O Veneno causa 5 de dano por carga, até 3 cargas."
        },
        {
            id: "golem", name: "Golem de Pedra", type: "Mob da Cripta", sprite: "assets/monsters/golem.png", spriteCols: 6, spriteRows: 9,
            stats: { hp: 100, atk: 14, def: 8, speed: 2 },
            lore: "Colosso rúnico talhado nas rochas abissais. Sua carapaça exige efeitos contínuos ou magia.",
            ability: "Pancada Sísmica: recarga 4; causa 10 de dano em área.",
            behavior: "Imune a Veneno, Queimadura e Sangramento; usa a Pancada Sísmica quando disponível."
        },
        {
            id: "guardiao", name: "Guardião Caído", type: "Chefe da Cripta", sprite: "assets/monsters/guardiao.png", spriteCols: 6, spriteRows: 9,
            stats: { hp: 220, atk: 18, def: 6, speed: 4, initiative: 10 },
            lore: "Um antigo guardião que teve sua alma consumida pela escuridão. Sua força devastadora representa o último obstáculo para aqueles que desejam conquistar a Cripta Sombria.",
            ability: "Golpe Devastador: recarga 3; causa 40 de dano em um alvo e é anunciado antes de ser executado.",
            behavior: "O anúncio dá uma rodada para preparar a defesa. Stun cancela o golpe; o alvo é provocado ou, sem provocação, o herói de maior ataque."
        },
        {
            id: "eldrath", name: "Eldrath, o Devorador", type: "Chefe da Raid", sprite: "assets/monsters/eldrath.png", spriteCols: 6, spriteRows: 9,
            stats: { hp: 400, atk: 20, def: 7, speed: 10, initiative: 10 },
            lore: "Uma criatura ancestral que domina o Covil de Brasas. Eldrath possui ataques devastadores e utiliza o poder das chamas para consumir seus adversários.",
            ability: "Esmagador: ataque anunciado com antecedência, indicando alvo e dano.",
            behavior: "Marca da Cinza tem contagem de 2 turnos; Crias atacam os heróis mais vulneráveis; Sopro Flamejante causa dano em área e Queimadura."
        }
    ];
    const maps = {
        arena: {
            id: "arena", name: "Arena de Areia Negra", image: "assets/dungeons/Arena_1x1_Arena de Areia Negra.png", width: 1672, height: 941, available: true,
            description: "Uma arena de combate neutra onde dois campeões se enfrentam em um duelo individual. Aqui, somente a habilidade e a estratégia determinam o vencedor."
        },
        covil: {
            id: "covil", name: "Covil de Brasas", image: "assets/dungeons/RAID covil-de-brasas.png", width: 1679, height: 937, available: true,
            description: "Nas profundezas de um covil tomado pelo fogo e pelas brasas, Eldrath, o Devorador, aguarda aqueles que ousam desafiar seu poder. Apenas uma equipe preparada conseguirá sobreviver."
        },
        cripta: {
            id: "cripta", name: "Cripta Sombria", image: "assets/dungeons/Masmorras cripta-sombria.png", width: 1376, height: 768, available: true,
            description: "Uma antiga cripta esquecida, repleta de criaturas que vagam entre as sombras. Aventure-se por seus corredores, enfrente os guardiões e descubra os perigos que aguardam nas profundezas."
        }
    };
    const stages = [
        { id: "1-1", title: "Primeiro contato", enemyIds: ["esqueleto", "aranha"] },
        { id: "1-2", title: "Profundezas da cripta", enemyIds: ["golem", "esqueleto"] },
        { id: "1-3", title: "Chefe final", enemyIds: ["guardiao"] }
    ];
    // Para adicionar uma masmorra: inclua seu mapa, estágios e este registro.
    const dungeons = [
        { mapId: "cripta", title: "Cripta Sombria", available: true, stageIds: ["1-1", "1-2", "1-3"] }
    ];
    const modes = {
        duelo: {
            id: "duelo", name: "Duelo 1v1", mapId: "arena", slots: 2,
            description: "Entre em uma batalha individual contra outro campeão. Escolha seu personagem e enfrente um adversário em uma disputa onde apenas um sairá vitorioso.",
            details: ["Dois personagens diferentes", "Um jogador contra outro jogador ou bot", "Vence quem derrotar o adversário", "Limite de 30 rodadas", "Não concede XP", "Cenário: Arena de Areia Negra"],
            victory: "Derrote o outro campeão.", defeat: "Seja derrotado; o limite é de 30 rodadas.",
            hazard: "Arena neutra: sem alteração de status ou dano."
        },
        raid: {
            id: "raid", name: "Raid", mapId: "covil", slots: 4,
            description: "Reúna uma equipe de quatro campeões e enfrente uma criatura extremamente poderosa. Trabalhe em equipe, combine habilidades e sobreviva aos ataques devastadores do chefe.",
            details: ["Quatro personagens diferentes", "Necessário 1 Tank, 1 Curandeiro e 2 personagens de dano", "Chefe principal: Eldrath, o Devorador", "Limite de 30 rodadas", "Concede XP em caso de vitória", "Cenário: Covil de Brasas"],
            victory: "Derrote Eldrath.", defeat: "A equipe cai ou o combate atinge 30 rodadas.",
            hazard: "Queimadura dura +1 turno; Mago recebe +10% de dano no Covil de Brasas."
        },
        masmorra: {
            id: "masmorra", name: "Masmorra", mapId: "cripta", slots: 2,
            description: "Explore masmorras perigosas, enfrente grupos de monstros e sobreviva a diferentes estágios até encontrar o chefe final. Sua equipe precisará trabalhar em conjunto para concluir a campanha.",
            details: ["Dois personagens diferentes", "Três estágios na Cripta Sombria", "Vida mantida entre estágios", "Caídos retornam com 25% da vida; sobreviventes recuperam 15% da vida máxima", "Limite de 30 rodadas por estágio", "Concede XP conforme a progressão"],
            victory: "Conclua os três estágios e derrote o Guardião Caído.", defeat: "Os dois heróis caem no mesmo estágio ou o estágio atinge 30 rodadas.",
            hazard: "Sangramento dura +1 turno; Assassino recebe +10% de dano na Cripta Sombria."
        }
    };
    window.EldrathGameData = { characters: characters, enemies: enemies, maps: maps, stages: stages, dungeons: dungeons, modes: modes };
}());

    },
    'animations/types.js': function (module, exports, require) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });

    },
    'animations/sprite-sheet.js': function (module, exports, require) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SpriteSheet = void 0;
const imageCache = new Map();
class SpriteSheet {
    constructor(actor) {
        if (!actor.sprite || actor.spriteCols < 1 || actor.spriteRows < 1) {
            throw new Error("Configuração de spritesheet inválida para " + actor.id + ".");
        }
        this.source = actor.sprite;
        this.columns = actor.spriteCols;
        this.rows = actor.spriteRows;
    }
    preload() {
        let request = imageCache.get(this.source);
        if (!request) {
            const source = this.source;
            request = new Promise(function (resolve, reject) {
                const image = new Image();
                image.decoding = "async";
                image.onload = function () { resolve(image); };
                image.onerror = function () {
                    imageCache.delete(source);
                    reject(new Error("Não foi possível carregar a spritesheet: " + source));
                };
                image.src = encodeURI(source);
            });
            imageCache.set(this.source, request);
        }
        return request;
    }
    setFrame(node, frame) {
        // Linhas fracionárias permitem um ajuste fino do recorte vertical em folhas desalinhadas.
        const row = Math.max(0, Math.min(this.rows - 1, Number.isFinite(frame.row) ? frame.row : 0));
        const column = Math.max(0, Math.min(this.columns - 1, Math.trunc(frame.column)));
        node.style.backgroundImage = "url(\"" + encodeURI(this.source) + "\")";
        node.style.backgroundSize = (this.columns * 100) + "% " + (this.rows * 100) + "%";
        const x = this.columns <= 1 ? 0 : column / (this.columns - 1) * 100;
        const y = this.rows <= 1 ? 0 : row / (this.rows - 1) * 100;
        node.style.backgroundPosition = x + "% " + y + "%";
        node.style.backgroundRepeat = "no-repeat";
        node.style.imageRendering = "pixelated";
    }
    static cachedSheetCount() {
        return imageCache.size;
    }
}
exports.SpriteSheet = SpriteSheet;

    },
    'animations/animation-config.js': function (module, exports, require) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAnimationProfile = getAnimationProfile;
const profiles = new Map();
function makeClip(row, columns, frameDuration, count = columns) {
    const frameCount = Math.max(1, Math.min(columns, count));
    const frames = [];
    for (let column = 0; column < frameCount; column += 1)
        frames.push({ row: row, column: column });
    return { frames: frames, frameDuration: frameDuration, loop: false };
}
function idleClip(row, columns) {
    const pattern = columns > 2 ? [0, 1, 2, 1] : [0, Math.max(0, columns - 1)];
    return {
        frames: pattern.map(function (column) { return { row: row, column: Math.min(columns - 1, column) }; }),
        frameDuration: 260,
        loop: true,
    };
}
const MONSTER_SHEETS = {
    // Nas folhas de Eldrath e do Guardião a arte das linhas 4 e 7 fica alguns pixels abaixo da grade uniforme
    // (724 px / 9): o deslocamento fracionário evita que a arte da linha 3 vaze no topo do recorte.
    eldrath: { idleRow: 7.01, attackRow: 4.06, deathRow: 8, artFaces: "right" },
    guardiao: { idleRow: 0, attackRow: 4.06, deathRow: 8, artFaces: null },
    aranha: { idleRow: 0, attackRow: 7, deathRow: 8, artFaces: null },
    golem: { idleRow: 0, attackRow: 7, deathRow: 8, artFaces: null },
};
function monsterProfile(actor, sheet, columns, rows) {
    if (rows <= Math.max(sheet.idleRow, sheet.attackRow, sheet.deathRow))
        return null;
    const idle = idleClip(sheet.idleRow, columns);
    const attack = makeClip(sheet.attackRow, columns, actor.id === "eldrath" ? 96 : 78);
    const directions = Array.from({ length: 8 });
    return {
        actorId: actor.id,
        source: actor.sprite,
        columns: columns,
        rows: rows,
        idleByDirection: directions.map(function () { return idle; }),
        attackByDirection: directions.map(function () { return attack; }),
        castByDirection: directions.map(function () { return attack; }),
        hit: null,
        death: makeClip(sheet.deathRow, columns, 95),
        hitDuration: 280,
        deathDuration: 520,
        artFaces: sheet.artFaces,
    };
}
function getAnimationProfile(actor) {
    const key = [actor.id, actor.sprite, actor.spriteCols, actor.spriteRows].join(":");
    const cached = profiles.get(key);
    if (cached)
        return cached;
    const columns = Math.max(1, Math.trunc(actor.spriteCols));
    const rows = Math.max(1, Math.trunc(actor.spriteRows));
    const monsterSheet = MONSTER_SHEETS[actor.id];
    const monster = monsterSheet ? monsterProfile(actor, monsterSheet, columns, rows) : null;
    if (monster) {
        profiles.set(key, monster);
        return monster;
    }
    const directionCount = Math.min(8, rows);
    const attackRows = Array.from({ length: directionCount }, function (_, direction) { return direction; });
    const idleByDirection = attackRows.map(function (_, direction) { return idleClip(direction, columns); });
    const attackByDirection = attackRows.map(function (row) { return makeClip(row, columns, 78); });
    const castByDirection = attackRows.map(function (row, direction) {
        if (actor.id === "mago") {
            // As folhas do Mago têm quadros mágicos laterais e traseiros.
            const castRow = direction === 0 ? 0 : direction === 4 ? 4 :
                direction >= 5 ? Math.min(6, rows - 1) : Math.min(2, rows - 1);
            return makeClip(castRow, columns, 105, Math.min(4, columns));
        }
        return makeClip(row, columns, 92, Math.min(5, columns));
    });
    const profile = {
        actorId: actor.id,
        source: actor.sprite,
        columns: columns,
        rows: rows,
        idleByDirection: idleByDirection,
        attackByDirection: attackByDirection,
        castByDirection: castByDirection,
        // Não há quadros próprios de hit/death nas folhas originais; o controlador
        // aplica feedback temporário sem redesenhar nem substituir o personagem.
        hit: null,
        death: null,
        hitDuration: 280,
        deathDuration: 520,
        artFaces: null,
    };
    profiles.set(key, profile);
    return profile;
}

    },
    'animations/animation-controller.js': function (module, exports, require) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AnimationController = void 0;
const sprite_sheet_js_1 = require("./sprite-sheet.js");
const activeControllers = new Set();
let frameRequest = 0;
function scheduleFrame() {
    if (frameRequest || activeControllers.size === 0)
        return;
    frameRequest = window.requestAnimationFrame(tick);
}
function tick(time) {
    frameRequest = 0;
    activeControllers.forEach(function (controller) { controller.update(time); });
    scheduleFrame();
}
class AnimationController {
    constructor(sprite, profile) {
        this.clip = null;
        this.state = "idle";
        this.direction = 0;
        this.frameIndex = 0;
        this.lastFrameTime = 0;
        this.loops = true;
        this.dead = false;
        this.disposed = false;
        this.complete = null;
        this.visualAnimation = null;
        // Garante o fim de um clipe único mesmo se requestAnimationFrame for suspenso (aba em segundo plano).
        this.safetyTimer = 0;
        this.sprite = sprite;
        this.profile = profile;
        this.sheet = new sprite_sheet_js_1.SpriteSheet({
            id: profile.actorId,
            sprite: profile.source,
            spriteCols: profile.columns,
            spriteRows: profile.rows,
        });
        this.reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        void this.sheet.preload().catch(function () {
            sprite.dataset.animationLoadError = "true";
        });
        this.faceTowardOpponents();
        this.playLoop("idle");
    }
    get element() { return this.sprite; }
    update(time) {
        if (this.disposed)
            return;
        if (!this.sprite.isConnected) {
            this.destroy();
            return;
        }
        if (!this.clip || (this.reducedMotion && this.loops))
            return;
        const interval = this.reducedMotion ? Math.max(45, this.clip.frameDuration * 0.7) : this.clip.frameDuration;
        if (time - this.lastFrameTime < interval)
            return;
        this.lastFrameTime = time;
        if (this.frameIndex + 1 < this.clip.frames.length) {
            this.frameIndex += 1;
        }
        else if (this.loops) {
            this.frameIndex = 0;
        }
        else {
            this.finishOneShot();
            return;
        }
        this.sheet.setFrame(this.sprite, this.clip.frames[this.frameIndex]);
        this.sprite.dataset.animationFrame = String(this.frameIndex);
    }
    playOnce(state, target) {
        if (this.dead || this.disposed)
            return Promise.resolve();
        this.cancelCurrentClip();
        const direction = this.directionToward(target);
        const options = state === "cast" ? this.profile.castByDirection : this.profile.attackByDirection;
        const clip = options[direction] || options[0] || this.profile.idleByDirection[0];
        return new Promise((resolve) => {
            this.complete = resolve;
            this.setClip(state, clip, direction, false);
        });
    }
    playLoop(state, target = null) {
        if (this.dead || this.disposed)
            return;
        this.cancelCurrentClip();
        const direction = target ? this.directionToward(target) : this.direction;
        const options = state === "idle" ? this.profile.idleByDirection : state === "cast" ? this.profile.castByDirection : this.profile.attackByDirection;
        const clip = options[direction] || options[0];
        if (clip)
            this.setClip(state, clip, direction, true);
    }
    returnToIdle() {
        if (this.dead || this.disposed)
            return;
        this.playLoop("idle");
    }
    setDeadPose() {
        if (this.disposed)
            return;
        this.dead = true;
        this.cancelCurrentClip();
        const death = this.profile.death;
        if (death && death.frames.length)
            this.sheet.setFrame(this.sprite, death.frames[death.frames.length - 1]);
        this.sprite.dataset.animationState = "death";
        this.sprite.classList.add("animation-dead");
        activeControllers.delete(this);
    }
    async playHit() {
        if (this.dead || this.disposed)
            return;
        this.cancelCurrentClip();
        this.state = "hit";
        this.sprite.dataset.animationState = "hit";
        if (this.profile.hit) {
            await this.playConfiguredOneShot("hit", this.profile.hit);
        }
        else {
            const baseFilter = window.getComputedStyle(this.sprite).filter;
            await this.playVisual([
                { transform: "translateX(0)", filter: baseFilter },
                { transform: "translateX(-6px)", filter: "brightness(2) saturate(.25) drop-shadow(0 0 8px rgba(255,85,75,.95))" },
                { transform: "translateX(5px)", filter: "brightness(1.6) saturate(.45) drop-shadow(0 0 6px rgba(255,85,75,.7))" },
                { transform: "translateX(0)", filter: baseFilter },
            ], this.profile.hitDuration, "steps(2,end)");
        }
        if (!this.dead && !this.disposed)
            this.returnToIdle();
    }
    async playDeath() {
        if (this.dead || this.disposed)
            return;
        this.dead = true;
        this.cancelCurrentClip();
        this.state = "death";
        this.sprite.dataset.animationState = "death";
        if (this.profile.death) {
            await this.playConfiguredOneShot("death", this.profile.death);
        }
        else {
            const baseFilter = window.getComputedStyle(this.sprite).filter;
            await this.playVisual([
                { opacity: 1, transform: "translateY(0) scaleY(1)", filter: baseFilter },
                { opacity: .35, transform: "translateY(6px) scaleY(.82)", filter: "grayscale(.7) " + baseFilter },
                { opacity: .2, transform: "translateY(13px) scaleY(.58)", filter: "grayscale(1) " + baseFilter },
            ], this.profile.deathDuration, "ease-in");
        }
        if (!this.disposed)
            this.sprite.classList.add("animation-dead");
        activeControllers.delete(this);
    }
    destroy() {
        if (this.disposed)
            return;
        this.disposed = true;
        this.cancelCurrentClip();
        if (this.visualAnimation)
            this.visualAnimation.cancel();
        this.visualAnimation = null;
        activeControllers.delete(this);
        if (activeControllers.size === 0 && frameRequest) {
            window.cancelAnimationFrame(frameRequest);
            frameRequest = 0;
        }
    }
    // Folhas não direcionais (ex.: Eldrath) só têm poses olhando para um lado: espelha a arte
    // pela propriedade `scale`, sem tocar em `transform`, que as investidas e o tremor usam.
    setFacingLeft(left) {
        if (this.profile.artFaces !== "right")
            return;
        this.sprite.style.scale = left ? "-1 1" : "";
    }
    faceTowardOpponents() {
        if (this.profile.artFaces !== "right")
            return;
        const unit = this.sprite.closest(".flow-battle-unit, .demo-unit");
        this.setFacingLeft(unit instanceof HTMLElement && (unit.dataset.side === "enemy" || unit.classList.contains("enemy")));
    }
    directionToward(target) {
        if (!target || target === this.sprite)
            return this.direction;
        const sourceRect = this.sprite.getBoundingClientRect();
        const targetRect = target.getBoundingClientRect();
        const dx = targetRect.left + targetRect.width / 2 - sourceRect.left - sourceRect.width / 2;
        const dy = targetRect.top + targetRect.height / 2 - sourceRect.top - sourceRect.height / 2;
        if (Math.abs(dx) > 1)
            this.setFacingLeft(dx < 0);
        // As folhas usam down, down-left, left, up-left, up, up-right, right, down-right.
        const direction = Math.round(Math.atan2(dx, dy) / (Math.PI / 4));
        return (8 - direction) % 8;
    }
    setClip(state, clip, direction, loops) {
        this.state = state;
        this.direction = direction;
        this.clip = clip;
        this.frameIndex = 0;
        this.lastFrameTime = 0;
        this.loops = loops;
        this.sprite.classList.remove("animation-dead");
        this.sprite.dataset.animationState = state;
        this.sheet.setFrame(this.sprite, clip.frames[0]);
        this.sprite.dataset.animationFrame = "0";
        this.clearSafetyTimer();
        if (!loops) {
            const interval = this.reducedMotion ? Math.max(45, clip.frameDuration * 0.7) : clip.frameDuration;
            this.safetyTimer = window.setTimeout(() => {
                this.safetyTimer = 0;
                if (this.clip === clip && !this.disposed)
                    this.finishOneShot();
            }, clip.frames.length * interval + 400);
        }
        if (this.reducedMotion && loops)
            activeControllers.delete(this);
        else {
            activeControllers.add(this);
            scheduleFrame();
        }
    }
    clearSafetyTimer() {
        if (this.safetyTimer)
            window.clearTimeout(this.safetyTimer);
        this.safetyTimer = 0;
    }
    finishOneShot() {
        this.clearSafetyTimer();
        this.clip = null;
        const resolve = this.complete;
        this.complete = null;
        if (!this.dead && !this.disposed)
            this.returnToIdle();
        if (resolve)
            resolve();
    }
    cancelCurrentClip() {
        this.clearSafetyTimer();
        this.clip = null;
        if (this.visualAnimation)
            this.visualAnimation.cancel();
        this.visualAnimation = null;
        if (this.complete)
            this.complete();
        this.complete = null;
    }
    playConfiguredOneShot(state, clip) {
        return new Promise((resolve) => {
            this.cancelCurrentClip();
            this.complete = resolve;
            this.setClip(state, clip, this.direction, false);
        });
    }
    playVisual(keyframes, duration, easing) {
        if (this.reducedMotion || typeof this.sprite.animate !== "function")
            return Promise.resolve();
        const animation = this.sprite.animate(keyframes, { duration: duration, easing: easing, fill: "forwards" });
        this.visualAnimation = animation;
        const limit = new Promise(function (resolve) { window.setTimeout(resolve, duration + 300); });
        return Promise.race([animation.finished.catch(function () { }), limit]).then(() => {
            if (this.visualAnimation === animation) {
                animation.cancel();
                this.visualAnimation = null;
            }
        });
    }
}
exports.AnimationController = AnimationController;

    },
    'ui/trilhas.js': function (module, exports, require) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.trilhaSonora = exports.TrilhaSonora = void 0;
const ARQUIVOS = {
    "portoes": "assets/audio/01a_portoes_do_abismo_coro.mp3",
    "arena": "assets/audio/02a_arena_de_areia_negra_tambores.mp3",
    "cripta": "assets/audio/03a_cripta_sombria_exploracao.mp3",
    "cripta-chefe": "assets/audio/03b_cripta_sombria_guardiao.mp3",
    "covil": "assets/audio/04a_covil_de_brasas_marcha.mp3",
    "covil-ira": "assets/audio/04b_covil_de_brasas_fase_de_ira.mp3",
};
const PREFERENCES_KEY = "abismo-de-eldrath:music";
const FADE_DURATION_MS = 500;
class TrilhaSonora {
    constructor() {
        this._area = null;
        this._areaSolicitada = null;
        this._volume = 0.5;
        this._mudo = false;
        this._erro = "";
        this._desbloqueada = false;
        this._processando = false;
        this._fadeFrame = 0;
        this._unlockHandler = null;
        this.aoFalharCarregamento = () => {
            this._erro = "Não foi possível carregar esta trilha.";
            this._desbloqueada = false;
            this._area = null;
            this.audio.pause();
            this.audio.volume = 0;
            this.instalarDesbloqueio();
            this.publicarEstado();
        };
        this.restaurarPreferencias();
        this.audio = new Audio();
        this.audio.preload = "auto";
        this.audio.loop = true;
        this.audio.volume = 0;
        this.audio.addEventListener("error", this.aoFalharCarregamento);
        this.instalarDesbloqueio();
    }
    get volume() { return this._volume; }
    set volume(valor) {
        const normalizado = Number.isFinite(valor) ? Math.max(0, Math.min(1, valor)) : this._volume;
        if (normalizado === this._volume)
            return;
        this._volume = normalizado;
        this.salvarPreferencias();
        if (!this._processando && !this.audio.paused)
            this.audio.volume = this._mudo ? 0 : this._volume;
        this.publicarEstado();
    }
    get mudo() { return this._mudo; }
    set mudo(valor) {
        const normalizado = Boolean(valor);
        if (normalizado === this._mudo)
            return;
        this._mudo = normalizado;
        this.salvarPreferencias();
        if (!this._processando && !this.audio.paused)
            this.audio.volume = this._mudo ? 0 : this._volume;
        this.publicarEstado();
    }
    get areaAtual() { return this._area; }
    get erro() { return this._erro; }
    alternarMudo() { this.mudo = !this._mudo; }
    // Guarda o destino antes do primeiro gesto; o navegador só libera Audio.play() depois dele.
    tocar(area) {
        this._areaSolicitada = area;
        if (!this._desbloqueada || (this._area === area && !this.audio.paused && !this._erro)) {
            this.publicarEstado();
            return;
        }
        void this.processarTransicao();
    }
    restaurarPreferencias() {
        try {
            const raw = window.localStorage.getItem(PREFERENCES_KEY);
            if (!raw)
                return;
            const value = JSON.parse(raw);
            if (typeof value.volume === "number" && Number.isFinite(value.volume))
                this._volume = Math.max(0, Math.min(1, value.volume));
            if (typeof value.muted === "boolean")
                this._mudo = value.muted;
        }
        catch { /* Preferências indisponíveis: usa os valores padrão sem afetar o jogo. */ }
    }
    salvarPreferencias() {
        try {
            window.localStorage.setItem(PREFERENCES_KEY, JSON.stringify({ volume: this._volume, muted: this._mudo }));
        }
        catch { /* O áudio continua funcionando sem persistência local. */ }
    }
    instalarDesbloqueio() {
        if (this._unlockHandler || typeof document === "undefined")
            return;
        this._unlockHandler = () => {
            this._desbloqueada = true;
            this.removerDesbloqueio();
            // Uma interação pode retentar tanto o bloqueio de autoplay quanto uma falha transitória de carga.
            this._erro = "";
            void this.processarTransicao();
        };
        document.addEventListener("pointerdown", this._unlockHandler, true);
        document.addEventListener("keydown", this._unlockHandler, true);
    }
    removerDesbloqueio() {
        if (!this._unlockHandler)
            return;
        document.removeEventListener("pointerdown", this._unlockHandler, true);
        document.removeEventListener("keydown", this._unlockHandler, true);
        this._unlockHandler = null;
    }
    async processarTransicao() {
        if (this._processando || !this._desbloqueada)
            return;
        this._processando = true;
        try {
            while (!this._erro && (this._areaSolicitada !== this._area || (this._area !== null && this.audio.paused))) {
                const destino = this._areaSolicitada;
                if (this._area !== null && !this.audio.paused) {
                    await this.esmaecer(() => 0);
                    this.audio.pause();
                    this.audio.volume = 0;
                    this._area = null;
                }
                if (destino === null)
                    break;
                if (destino !== this._areaSolicitada)
                    continue;
                this.audio.pause();
                this.audio.src = ARQUIVOS[destino];
                this.audio.loop = true;
                this.audio.volume = 0;
                this._erro = "";
                try {
                    await this.audio.play();
                }
                catch {
                    this._area = null;
                    this._erro = this.audio.error || this._erro === "Não foi possível carregar esta trilha."
                        ? "Não foi possível carregar esta trilha."
                        : "Aguardando interação do jogador.";
                    this._desbloqueada = false;
                    this.instalarDesbloqueio();
                    break;
                }
                this._area = destino;
                this.publicarEstado();
                await this.esmaecer(() => this._mudo ? 0 : this._volume);
            }
        }
        catch {
            this._erro = "Não foi possível reproduzir esta trilha.";
            this.audio.pause();
            this.audio.volume = 0;
            this._area = null;
            this.publicarEstado();
        }
        finally {
            this._processando = false;
            this.publicarEstado();
            if (this._desbloqueada && !this._erro && (this._areaSolicitada !== this._area || (this._area !== null && this.audio.paused))) {
                void this.processarTransicao();
            }
        }
    }
    esmaecer(volumeDestino) {
        if (this._fadeFrame)
            window.cancelAnimationFrame(this._fadeFrame);
        const volumeInicial = this.audio.volume;
        return new Promise((resolve) => {
            let inicio = 0;
            let concluido = false;
            // Se o navegador suspender requestAnimationFrame (aba em segundo plano), o fade termina
            // pelo temporizador; sem isso `_processando` ficaria preso e nenhuma trilha trocaria mais.
            const limite = window.setTimeout(() => {
                if (concluido)
                    return;
                if (this._fadeFrame)
                    window.cancelAnimationFrame(this._fadeFrame);
                this.audio.volume = this.audio.paused ? 0 : Math.max(0, Math.min(1, volumeDestino()));
                finalizar();
            }, FADE_DURATION_MS + 250);
            const finalizar = () => {
                concluido = true;
                window.clearTimeout(limite);
                this._fadeFrame = 0;
                resolve();
            };
            const atualizar = (tempo) => {
                if (concluido)
                    return;
                if (this.audio.paused) {
                    this.audio.volume = 0;
                    finalizar();
                    return;
                }
                if (!inicio)
                    inicio = tempo;
                const progresso = Math.min(1, (tempo - inicio) / FADE_DURATION_MS);
                const alvo = Math.max(0, Math.min(1, volumeDestino()));
                this.audio.volume = Math.max(0, Math.min(1, volumeInicial + (alvo - volumeInicial) * progresso));
                if (progresso >= 1) {
                    finalizar();
                }
                else {
                    this._fadeFrame = window.requestAnimationFrame(atualizar);
                }
            };
            this._fadeFrame = window.requestAnimationFrame(atualizar);
        });
    }
    publicarEstado() {
        if (typeof window === "undefined")
            return;
        window.dispatchEvent(new CustomEvent("eldrath:music:state", {
            detail: { volume: this._volume, muted: this._mudo, area: this._area, error: this._erro },
        }));
    }
}
exports.TrilhaSonora = TrilhaSonora;
exports.trilhaSonora = new TrilhaSonora();

    },
    'ui/main-scene.js': function (module, exports, require) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const trilhas_js_1 = require("./trilhas.js");
function requireElement(id) {
    const element = document.getElementById(id);
    if (!element)
        throw new Error("Elemento obrigatório ausente: " + id);
    return element;
}
function requireCanvasContext(canvas, label) {
    const context = canvas.getContext("2d");
    if (!context)
        throw new Error("O canvas " + label + " não oferece contexto 2D.");
    return context;
}
// ALTERAR AQUI: inserir o nome definitivo do jogo quando a equipe decidir.
const GAME_TITLE = "Abismo de Eldrath";
// =========================================================================
// RENDERIZAÇÃO DO TÍTULO EM DUAS LINHAS (ESTILO PIXEL ART RETRÔ)
// =========================================================================
function renderGameTitle() {
    const container = document.getElementById("gameTitleContainer");
    if (!container)
        return;
    container.setAttribute("aria-label", GAME_TITLE);
    container.innerHTML = "";
    const words = GAME_TITLE.trim().split(/\s+/);
    let lines = [];
    if (words.length >= 2) {
        const mid = Math.ceil(words.length / 2);
        lines = [words.slice(0, mid).join(" "), words.slice(mid).join(" ")];
    }
    else {
        lines = [GAME_TITLE];
    }
    lines.forEach((lineText) => {
        const span = document.createElement("span");
        span.textContent = lineText;
        span.className = "retro-title-line block text-xl sm:text-3xl md:text-4xl lg:text-[42px] font-bold uppercase";
        container.appendChild(span);
    });
}
// =========================================================================
// MOTOR DE ÁUDIO AMBIENTE & EFEITOS SONOROS (WEB AUDIO API)
// =========================================================================
class DarkAudioEngine {
    constructor() {
        this.ctx = null;
        this.muted = true;
        this.ambientVolume = 0.6;
        this.sfxVolume = 0.75;
        this.ambientGain = null;
        this.initialized = false;
    }
    init() {
        if (this.initialized)
            return;
        try {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx)
                return;
            this.ctx = new AudioCtx();
            this.ambientGain = this.ctx.createGain();
            this.ambientGain.gain.value = 0;
            this.ambientGain.connect(this.ctx.destination);
            // Drone grave da caverna
            const osc1 = this.ctx.createOscillator();
            const osc2 = this.ctx.createOscillator();
            const filter = this.ctx.createBiquadFilter();
            osc1.type = "sawtooth";
            osc2.type = "triangle";
            osc1.frequency.value = 46;
            osc2.frequency.value = 69;
            filter.type = "lowpass";
            filter.frequency.value = 135;
            const droneGain = this.ctx.createGain();
            droneGain.gain.value = 0.16;
            osc1.connect(filter);
            osc2.connect(filter);
            filter.connect(droneGain);
            droneGain.connect(this.ambientGain);
            osc1.start();
            osc2.start();
            // Crepitar das tochas e magma
            const bufferSize = this.ctx.sampleRate * 2;
            const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
            const data = noiseBuffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) {
                const r = Math.random();
                data[i] = r > 0.992 ? (Math.random() * 2 - 1) * 0.75 : (Math.random() * 2 - 1) * 0.04;
            }
            const noise = this.ctx.createBufferSource();
            noise.buffer = noiseBuffer;
            noise.loop = true;
            const crackleFilter = this.ctx.createBiquadFilter();
            crackleFilter.type = "bandpass";
            crackleFilter.frequency.value = 950;
            crackleFilter.Q.value = 1.6;
            const crackleGain = this.ctx.createGain();
            crackleGain.gain.value = 0.22;
            noise.connect(crackleFilter);
            crackleFilter.connect(crackleGain);
            crackleGain.connect(this.ambientGain);
            noise.start();
            this.initialized = true;
        }
        catch (e) { }
    }
    updateVolumes() {
        if (!this.initialized || !this.ambientGain || !this.ctx)
            return;
        const target = this.muted ? 0 : this.ambientVolume * 0.45;
        this.ambientGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.08);
    }
    playHover() {
        if (this.muted)
            return;
        if (!this.initialized)
            this.init();
        if (!this.ctx)
            return;
        try {
            if (this.ctx.state === "suspended")
                this.ctx.resume();
            const now = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = "square";
            osc.frequency.setValueAtTime(220, now);
            osc.frequency.exponentialRampToValueAtTime(310, now + 0.045);
            gain.gain.setValueAtTime(this.sfxVolume * 0.07, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + 0.055);
        }
        catch (e) { }
    }
    playClick() {
        if (this.muted)
            return;
        if (!this.initialized)
            this.init();
        if (!this.ctx)
            return;
        try {
            if (this.ctx.state === "suspended")
                this.ctx.resume();
            const now = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = "triangle";
            osc.frequency.setValueAtTime(175, now);
            osc.frequency.exponentialRampToValueAtTime(82, now + 0.11);
            gain.gain.setValueAtTime(this.sfxVolume * 0.15, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + 0.13);
        }
        catch (e) { }
    }
}
const audioEngine = new DarkAudioEngine();
// =========================================================================
// CONFIGURAÇÃO DO CANVAS PIXEL ART & HELPERS DE DESENHO
// =========================================================================
const LOGICAL_W = 440;
const LOGICAL_H = 248;
const CX = Math.floor(LOGICAL_W / 2);
const canvas = requireElement("dungeonCanvas");
const ctx = requireCanvasContext(canvas, "principal");
ctx.imageSmoothingEnabled = false;
const bgCanvas = document.createElement("canvas");
bgCanvas.width = LOGICAL_W;
bgCanvas.height = LOGICAL_H;
const bgCtx = requireCanvasContext(bgCanvas, "auxiliar");
bgCtx.imageSmoothingEnabled = false;
let darknessLevel = 2;
let fxLevel = 2;
let ambientParticles = [];
let lastTime = performance.now();
const torches = [
    {
        rx: 0.114,
        ry: 0.435,
        flickerPhase: 0.4,
        flickerSpeed: 7.4,
        intensity: 1,
        flameHeight: 1,
        flameWidth: 1,
        sway: 0,
        sparks: []
    },
    {
        rx: 0.886,
        ry: 0.435,
        flickerPhase: 2.7,
        flickerSpeed: 6.9,
        intensity: 1,
        flameHeight: 1,
        flameWidth: 1,
        sway: 0,
        sparks: []
    }
];
function pxRect(targetCtx, x, y, w, h, color) {
    targetCtx.fillStyle = color;
    targetCtx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}
function pxPoly(targetCtx, points, color) {
    targetCtx.fillStyle = color;
    targetCtx.beginPath();
    points.forEach((pt, idx) => {
        if (idx === 0)
            targetCtx.moveTo(Math.round(pt[0]), Math.round(pt[1]));
        else
            targetCtx.lineTo(Math.round(pt[0]), Math.round(pt[1]));
    });
    targetCtx.closePath();
    targetCtx.fill();
}
function drawStalactite(targetCtx, x, y, w, h) {
    pxPoly(targetCtx, [[x, y], [x + w, y], [x + Math.floor(w * 0.52), y + h]], "#090612");
    pxPoly(targetCtx, [[x + 1, y], [x + Math.floor(w * 0.48), y], [x + Math.floor(w * 0.5), y + h - 2]], "#1a132b");
}
function drawStalagmite(targetCtx, x, y, w, h) {
    pxPoly(targetCtx, [[x, y], [x + w, y], [x + Math.floor(w * 0.48), y - h]], "#0a0714");
    pxPoly(targetCtx, [[x + 1, y], [x + Math.floor(w * 0.45), y], [x + Math.floor(w * 0.48), y - h + 2]], "#1d1530");
}
function drawPixelCobweb(targetCtx, isRight) {
    const originX = isRight ? LOGICAL_W - 1 : 0;
    const dir = isRight ? -1 : 1;
    targetCtx.strokeStyle = "rgba(175, 168, 204, 0.24)";
    targetCtx.lineWidth = 1;
    const rays = [
        [68, 8],
        [62, 24],
        [48, 38],
        [30, 50],
        [10, 58]
    ];
    rays.forEach(([dx, dy]) => {
        targetCtx.beginPath();
        targetCtx.moveTo(originX, 0);
        targetCtx.lineTo(originX + dir * dx, dy);
        targetCtx.stroke();
    });
    [0.32, 0.58, 0.85].forEach((scale) => {
        targetCtx.beginPath();
        rays.forEach(([dx, dy], i) => {
            const px = originX + dir * Math.round(dx * scale);
            const py = Math.round(dy * scale);
            if (i === 0)
                targetCtx.moveTo(px, py);
            else
                targetCtx.lineTo(px, py);
        });
        targetCtx.stroke();
    });
}
function drawHangingChain(targetCtx, x, yTop, links) {
    for (let i = 0; i < links; i++) {
        const y = yTop + i * 5;
        pxRect(targetCtx, x - 2, y, 5, 4, "#0b0814");
        pxRect(targetCtx, x - 1, y + 1, 3, 2, "#2f2647");
        pxRect(targetCtx, x, y + 1, 1, 2, "#120d1f");
    }
}
function drawTorchBracket(targetCtx, tx, ty) {
    pxRect(targetCtx, tx - 3, ty + 2, 6, 4, "#0d0914");
    pxRect(targetCtx, tx - 2, ty + 3, 4, 2, "#3c2e4f");
    pxRect(targetCtx, tx - 2, ty - 2, 4, 18, "#2b1c14");
    pxRect(targetCtx, tx - 1, ty - 2, 2, 18, "#4d3324");
    pxRect(targetCtx, tx - 4, ty - 4, 8, 4, "#17111f");
    pxRect(targetCtx, tx - 3, ty - 3, 6, 2, "#5c4230");
}
// =========================================================================
// CONSTRUÇÃO DA CAMADA ESTÁTICA DA CAVERNA DO DRAGÃO
// =========================================================================
function buildDragonCaveStaticLayer() {
    // Fundo base escuro roxo-azulado
    pxRect(bgCtx, 0, 0, LOGICAL_W, LOGICAL_H, "#080510");
    // Câmara profunda ao fundo
    pxRect(bgCtx, 92, 24, 256, 134, "#0e0a1a");
    pxRect(bgCtx, 114, 34, 212, 120, "#120d21");
    // Paredões rochosos em perspectiva (esquerda e direita)
    pxPoly(bgCtx, [[0, 0], [116, 26], [116, 162], [0, 212]], "#110c1f");
    pxPoly(bgCtx, [[LOGICAL_W, 0], [324, 26], [324, 162], [LOGICAL_W, 212]], "#110c1f");
    // Pilastras rochosas intermediárias com relevo
    pxPoly(bgCtx, [[22, 12], [74, 22], [74, 184], [22, 202]], "#18112b");
    pxPoly(bgCtx, [[74, 22], [86, 25], [86, 178], [74, 184]], "#0c0817");
    pxPoly(bgCtx, [[366, 12], [418, 22], [418, 202], [366, 184]], "#18112b");
    pxPoly(bgCtx, [[354, 25], [366, 22], [366, 184], [354, 178]], "#0c0817");
    // Blocos e texturas de rocha nas paredes
    const rockBlocks = [
        [28, 42, 38, 16], [32, 64, 34, 18], [26, 132, 42, 20], [30, 158, 36, 18],
        [374, 42, 38, 16], [372, 64, 34, 18], [372, 132, 42, 20], [374, 158, 36, 18]
    ];
    rockBlocks.forEach(([bx, by, bw, bh]) => {
        pxRect(bgCtx, bx, by, bw, bh, "#211838");
        pxRect(bgCtx, bx + 1, by + 1, bw - 2, 2, "#2f234f");
        pxRect(bgCtx, bx, by + bh - 2, bw, 2, "#0b0714");
    });
    // Teto rochoso da caverna
    pxPoly(bgCtx, [[0, 0], [LOGICAL_W, 0], [335, 34], [105, 34]], "#090612");
    // Piso de pedra em perspectiva até o abismo
    pxPoly(bgCtx, [[0, 212], [116, 162], [324, 162], [LOGICAL_W, 212], [LOGICAL_W, LOGICAL_H], [0, LOGICAL_H]], "#130e21");
    // Lajes e fissuras do chão em perspectiva
    const floorRows = [168, 178, 190, 204, 220, 236];
    floorRows.forEach((fy, idx) => {
        pxRect(bgCtx, 0, fy, LOGICAL_W, 1, "#080510");
        if (idx % 2 === 1) {
            pxRect(bgCtx, 88 + idx * 8, fy + 1, 22, 1, "#2a1e45");
            pxRect(bgCtx, 310 - idx * 8, fy + 1, 22, 1, "#2a1e45");
        }
    });
    // Veios sutis de brasa nas rachaduras do chão
    pxRect(bgCtx, 136, 183, 18, 2, "#9e3314");
    pxRect(bgCtx, 286, 195, 22, 2, "#9e3314");
    pxRect(bgCtx, 165, 212, 14, 1, "#c94a1a");
    // Estalactites no teto e estalagmites no chão
    drawStalactite(bgCtx, 96, 24, 10, 24);
    drawStalactite(bgCtx, 128, 30, 8, 18);
    drawStalactite(bgCtx, 302, 30, 8, 18);
    drawStalactite(bgCtx, 332, 24, 10, 24);
    drawStalagmite(bgCtx, 88, 176, 10, 22);
    drawStalagmite(bgCtx, 342, 176, 10, 22);
    drawStalagmite(bgCtx, 42, 224, 14, 26);
    drawStalagmite(bgCtx, 386, 224, 14, 26);
    // Correntes gigantes penduradas
    drawHangingChain(bgCtx, 124, 34, 9);
    drawHangingChain(bgCtx, 316, 34, 9);
    // Teias de aranha nos cantos superiores
    drawPixelCobweb(bgCtx, false);
    drawPixelCobweb(bgCtx, true);
    // Caveiras no canto inferior esquerdo
    pxRect(bgCtx, 74, 206, 9, 8, "#6a627d");
    pxRect(bgCtx, 76, 209, 2, 2, "#0d0914");
    pxRect(bgCtx, 80, 209, 2, 2, "#0d0914");
    pxRect(bgCtx, 75, 214, 7, 3, "#4e475e");
    pxRect(bgCtx, 85, 209, 8, 7, "#585169");
    pxRect(bgCtx, 87, 211, 2, 2, "#0d0914");
    pxRect(bgCtx, 90, 211, 2, 2, "#0d0914");
    // Espada cravada e escudo caído no canto inferior direito
    pxRect(bgCtx, 336, 207, 9, 11, "#39324a");
    pxRect(bgCtx, 338, 209, 5, 7, "#544a6b");
    pxRect(bgCtx, 352, 198, 2, 18, "#7e7594");
    pxRect(bgCtx, 349, 203, 8, 2, "#5c4a38");
    // Suportes das duas tochas nas paredes laterais
    drawTorchBracket(bgCtx, Math.round(torches[0].rx * LOGICAL_W), Math.round(torches[0].ry * LOGICAL_H));
    drawTorchBracket(bgCtx, Math.round(torches[1].rx * LOGICAL_W), Math.round(torches[1].ry * LOGICAL_H));
}
// =========================================================================
// LAGO DE MAGMA, TESOURO E DRAGÃO ANCIÃO DA REFERÊNCIA (image_716824.jpg)
// =========================================================================
function drawMagmaAndDragonLair(timeSec) {
    const breath = Math.sin(timeSec * 2.1);
    const wingShift = Math.round(Math.sin(timeSec * 1.9) * 2.0);
    const bodyBob = Math.round(breath * 1.1);
    const lavaPulse = 0.85 + Math.sin(timeSec * 3.2) * 0.15;
    // 1. Halo de contraluz quente da lava atrás do dragão
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const backGlow = ctx.createRadialGradient(CX, 126, 8, CX, 126, 108);
    backGlow.addColorStop(0, `rgba(255, 110, 28, ${(0.34 * lavaPulse).toFixed(2)})`);
    backGlow.addColorStop(0.55, `rgba(170, 42, 16, ${(0.18 * lavaPulse).toFixed(2)})`);
    backGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = backGlow;
    ctx.fillRect(CX - 115, 28, 230, 155);
    ctx.restore();
    // 2. Plataforma de lava incandescente sob o dragão (subida para y=144 para dar folga aos botões)
    const lavaX = 128;
    const lavaY = 144;
    const lavaW = 184;
    const lavaH = 12;
    pxRect(ctx, lavaX - 3, lavaY - 2, lavaW + 6, lavaH + 4, "#240a08");
    pxRect(ctx, lavaX, lavaY, lavaW, lavaH, "#b83512");
    pxRect(ctx, lavaX + 4, lavaY + 2, lavaW - 8, lavaH - 4, "#e8631a");
    pxRect(ctx, lavaX + 12, lavaY + 4, lavaW - 24, 4, "#ffae34");
    // 3. Monte de tesouro dourado e ovo de dragão rachado à esquerda
    const goldX = 134;
    const goldY = 148;
    pxPoly(ctx, [[goldX, goldY], [goldX + 24, goldY - 10], [goldX + 48, goldY]], "#7d5c18");
    pxPoly(ctx, [[goldX + 5, goldY], [goldX + 24, goldY - 8], [goldX + 41, goldY]], "#b88a28");
    pxRect(ctx, goldX + 20, goldY - 5, 3, 2, "#ffe169");
    pxRect(ctx, goldX + 26, goldY - 4, 2, 2, "#ffe169");
    pxRect(ctx, goldX + 18, goldY - 3, 2, 2, "#ff3b5c");
    pxRect(ctx, goldX + 30, goldY - 3, 2, 2, "#3dff8b");
    // Ovo de dragão escuro com fissura de brasa
    pxRect(ctx, goldX + 8, goldY - 11, 7, 11, "#191229");
    pxRect(ctx, goldX + 9, goldY - 12, 5, 1, "#2f244a");
    pxRect(ctx, goldX + 11, goldY - 8, 2, 5, "#ff7b1c");
    pxRect(ctx, goldX + 12, goldY - 6, 1, 2, "#ffe066");
    // 4. CAUDA ESPINHOSA CURVADA À DIREITA
    const tailSway = Math.round(Math.cos(timeSec * 2.0) * 1.4);
    pxPoly(ctx, [
        [240, 139 + bodyBob],
        [272, 141 + tailSway],
        [292, 128 + tailSway],
        [300, 116 + tailSway],
        [286, 118 + tailSway],
        [268, 130 + tailSway],
        [240, 130 + bodyBob]
    ], "#1b132b");
    pxPoly(ctx, [
        [272, 141 + tailSway],
        [292, 128 + tailSway],
        [288, 127 + tailSway],
        [270, 137 + tailSway]
    ], "#362854");
    pxPoly(ctx, [[264, 131 + tailSway], [267, 124 + tailSway], [271, 130 + tailSway]], "#4c3973");
    pxPoly(ctx, [[275, 126 + tailSway], [278, 119 + tailSway], [282, 125 + tailSway]], "#4c3973");
    pxPoly(ctx, [[290, 119 + tailSway], [302, 108 + tailSway], [305, 122 + tailSway]], "#5a4585");
    // 5. ASAS ABERTAS COM MEMBRANAS AVERMELHADAS E FALANGES
    const lWingTipX = 128;
    const lWingTipY = 100 + wingShift;
    const lElbowX = 158;
    const lElbowY = 74 + Math.round(wingShift * 0.7);
    const lShoulderX = 198;
    const lShoulderY = 100 + bodyBob;
    pxPoly(ctx, [
        [lShoulderX, lShoulderY],
        [lElbowX, lElbowY],
        [lWingTipX, lWingTipY],
        [143, 119 + wingShift],
        [162, 113 + wingShift],
        [179, 122 + bodyBob],
        [194, 124 + bodyBob]
    ], "#150e24");
    pxPoly(ctx, [
        [lShoulderX - 2, lShoulderY + 3],
        [lElbowX + 1, lElbowY + 4],
        [lWingTipX + 6, lWingTipY + 3],
        [147, 115 + wingShift],
        [164, 109 + wingShift],
        [181, 118 + bodyBob]
    ], "#4a1e24");
    ctx.strokeStyle = "#d97848";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(lShoulderX, lShoulderY);
    ctx.lineTo(lElbowX, lElbowY);
    ctx.lineTo(lWingTipX, lWingTipY);
    ctx.moveTo(lElbowX, lElbowY);
    ctx.lineTo(150, 115 + wingShift);
    ctx.moveTo(lElbowX, lElbowY);
    ctx.lineTo(173, 119 + bodyBob);
    ctx.stroke();
    pxPoly(ctx, [[lElbowX - 2, lElbowY], [lElbowX - 5, lElbowY - 5], [lElbowX + 2, lElbowY - 1]], "#9e94b0");
    const rWingTipX = 320;
    const rWingTipY = 98 + wingShift;
    const rElbowX = 284;
    const rElbowY = 72 + Math.round(wingShift * 0.7);
    const rShoulderX = 240;
    const rShoulderY = 100 + bodyBob;
    pxPoly(ctx, [
        [rShoulderX, rShoulderY],
        [rElbowX, rElbowY],
        [rWingTipX, rWingTipY],
        [304, 117 + wingShift],
        [284, 111 + wingShift],
        [263, 120 + bodyBob],
        [246, 122 + bodyBob]
    ], "#150e24");
    pxPoly(ctx, [
        [rShoulderX + 2, rShoulderY + 3],
        [rElbowX - 1, rElbowY + 4],
        [rWingTipX - 6, rWingTipY + 3],
        [300, 113 + wingShift],
        [282, 107 + wingShift],
        [261, 116 + bodyBob]
    ], "#4a1e24");
    ctx.strokeStyle = "#d97848";
    ctx.beginPath();
    ctx.moveTo(rShoulderX, rShoulderY);
    ctx.lineTo(rElbowX, rElbowY);
    ctx.lineTo(rWingTipX, rWingTipY);
    ctx.moveTo(rElbowX, rElbowY);
    ctx.lineTo(293, 113 + wingShift);
    ctx.moveTo(rElbowX, rElbowY);
    ctx.lineTo(269, 117 + bodyBob);
    ctx.stroke();
    pxPoly(ctx, [[rElbowX - 2, rElbowY - 1], [rElbowX + 4, rElbowY - 5], [rElbowX + 2, rElbowY]], "#9e94b0");
    // 6. CORPO CENTRAL, PESCOÇO E PLACAS PEITORAIS EM BRASA
    pxPoly(ctx, [
        [194, 144],
        [192, 120 + bodyBob],
        [204, 95 + bodyBob],
        [210, 77 + bodyBob],
        [228, 77 + bodyBob],
        [236, 95 + bodyBob],
        [248, 120 + bodyBob],
        [246, 144]
    ], "#1a122b");
    pxPoly(ctx, [[183, 144], [187, 124 + bodyBob], [198, 120 + bodyBob], [202, 144]], "#24193b");
    pxPoly(ctx, [[257, 144], [253, 124 + bodyBob], [242, 120 + bodyBob], [238, 144]], "#24193b");
    for (let sy = 102; sy <= 136; sy += 6) {
        pxRect(ctx, 198, sy + bodyBob, 3, 3, "#362757");
        pxRect(ctx, 239, sy + bodyBob, 3, 3, "#362757");
    }
    for (let ny = 77; ny <= 95; ny += 5) {
        pxPoly(ctx, [[228, ny + bodyBob], [234, ny - 2 + bodyBob], [231, ny + 3 + bodyBob]], "#4f3b78");
    }
    const glowHeat = 0.78 + Math.sin(timeSec * 3.4) * 0.22;
    for (let p = 0; p < 10; p++) {
        const py = 83 + p * 6 + bodyBob;
        const pw = p < 3 ? 14 : p < 7 ? 20 : 24;
        const px = CX - Math.floor(pw / 2);
        pxRect(ctx, px, py, pw, 4, "#31244d");
        pxRect(ctx, px + 2, py + 1, pw - 4, 2, glowHeat > 0.85 ? "#ff7b29" : "#d94e1f");
        pxRect(ctx, px + 1, py + 4, pw - 2, 1, "#120c1f");
    }
    // 7. GARRAS APOIADAS NA BORDA DA LAVA
    const clawGroups = [185, 198, 232, 245];
    clawGroups.forEach((gx) => {
        pxRect(ctx, gx, 143, 2, 3, "#d9d2e6");
        pxRect(ctx, gx + 4, 143, 2, 3, "#d9d2e6");
        pxRect(ctx, gx + 8, 143, 2, 3, "#d9d2e6");
    });
    // 8. CABEÇA DO DRAGÃO VOLTADA PARA A ESQUERDA COM CHIFRES LONGOS
    const headX = CX;
    const headY = 73 + bodyBob;
    pxPoly(ctx, [[headX + 2, headY - 4], [headX + 13, headY - 22], [headX + 17, headY - 20], [headX + 8, headY - 2]], "#291e40");
    pxPoly(ctx, [[headX + 8, headY - 2], [headX + 22, headY - 18], [headX + 25, headY - 15], [headX + 13, headY + 1]], "#382957");
    pxRect(ctx, headX + 13, headY - 23, 3, 2, "#cfc7de");
    pxRect(ctx, headX + 22, headY - 19, 3, 2, "#cfc7de");
    pxPoly(ctx, [
        [headX - 21, headY - 2],
        [headX - 21, headY - 8],
        [headX - 8, headY - 11],
        [headX + 10, headY - 9],
        [headX + 12, headY + 2],
        [headX - 8, headY + 2]
    ], "#221836");
    pxRect(ctx, headX - 19, headY - 8, 14, 2, "#46346b");
    pxPoly(ctx, [[headX - 20, headY - 8], [headX - 22, headY - 12], [headX - 17, headY - 8]], "#9e94b0");
    const jawOpen = Math.sin(timeSec * 2.1) > 0.35 ? 2 : 1;
    pxPoly(ctx, [
        [headX - 19, headY + 2 + jawOpen],
        [headX + 6, headY + 2 + jawOpen],
        [headX + 4, headY + 6 + jawOpen],
        [headX - 17, headY + 5 + jawOpen]
    ], "#1b132b");
    pxRect(ctx, headX - 18, headY, 17, 2 + jawOpen, "#a82414");
    for (let tx = headX - 18; tx <= headX - 5; tx += 4) {
        pxRect(ctx, tx, headY, 2, 2, "#f2ecf7");
        pxRect(ctx, tx + 1, headY + 1 + jawOpen, 2, 2, "#f2ecf7");
    }
    pxRect(ctx, headX - 8, headY - 7, 4, 3, "#ff3b1f");
    pxRect(ctx, headX - 7, headY - 7, 2, 3, "#ffd447");
    if (Math.sin(timeSec * 3.5) > -0.2) {
        const puff = Math.round((timeSec * 12) % 8);
        pxRect(ctx, headX - 23 - puff, headY - 6 - Math.floor(puff * 0.4), 2, 2, "rgba(255, 140, 40, 0.75)");
    }
}
// =========================================================================
// PARTÍCULAS E FAGULHAS DAS TOCHAS
// =========================================================================
function initParticles() {
    ambientParticles = [];
    for (let i = 0; i < 36; i++) {
        ambientParticles.push({
            x: Math.random() * LOGICAL_W,
            y: Math.random() * LOGICAL_H,
            vx: (Math.random() - 0.5) * 3.0,
            vy: -1.2 - Math.random() * 2.5,
            size: Math.random() > 0.8 ? 2 : 1,
            alpha: 0.2 + Math.random() * 0.35,
            isEmber: Math.random() > 0.55,
            phase: Math.random() * Math.PI * 2
        });
    }
}
function updateSimulation(dt, timeSec) {
    torches.forEach((t) => {
        t.flickerPhase += dt * t.flickerSpeed;
        const w1 = Math.sin(t.flickerPhase);
        const w2 = Math.sin(t.flickerPhase * 2.37 + 1.1);
        const w3 = Math.cos(t.flickerPhase * 4.13);
        t.intensity = 0.92 + w1 * 0.06 + w2 * 0.04 + w3 * 0.025;
        t.flameHeight = 0.94 + w1 * 0.13 + w3 * 0.08;
        t.flameWidth = 0.95 + w2 * 0.09;
        t.sway = w1 * 1.45 + w3 * 0.7;
        const sparkChance = fxLevel === 0 ? 0.16 : fxLevel === 1 ? 0.48 : 0.88;
        if (Math.random() < sparkChance) {
            const tx = t.rx * LOGICAL_W;
            const ty = t.ry * LOGICAL_H - 5;
            t.sparks.push({
                x: tx + (Math.random() - 0.5) * 6,
                y: ty - Math.random() * 4,
                vx: (Math.random() - 0.5) * 8 + t.sway * 1.5,
                vy: -12 - Math.random() * 16,
                life: 0.45 + Math.random() * 0.55,
                color: Math.random() > 0.38 ? "#ffb03a" : "#ff5514"
            });
        }
        for (let i = t.sparks.length - 1; i >= 0; i--) {
            const s = t.sparks[i];
            s.x += s.vx * dt;
            s.y += s.vy * dt;
            s.vx += Math.sin(timeSec * 10 + i) * 6 * dt;
            s.life -= dt;
            if (s.life <= 0)
                t.sparks.splice(i, 1);
        }
    });
    const avgIntensity = (torches[0].intensity + torches[1].intensity) * 0.5;
    const glowAlpha = Math.max(0.22, Math.min(0.48, (avgIntensity - 0.72) * 1.15));
    const glowSize = Math.round(13 + (avgIntensity - 0.85) * 28);
    document.documentElement.style.setProperty("--title-glow-alpha", glowAlpha.toFixed(2));
    document.documentElement.style.setProperty("--title-glow-size", `${glowSize}px`);
    const activeCount = fxLevel === 0 ? 10 : fxLevel === 1 ? 22 : ambientParticles.length;
    for (let i = 0; i < activeCount; i++) {
        const p = ambientParticles[i];
        p.x += (p.vx + Math.sin(timeSec * 1.3 + p.phase) * 2.2) * dt;
        p.y += p.vy * dt;
        if (p.y < 0) {
            p.y = LOGICAL_H;
            p.x = Math.random() * LOGICAL_W;
        }
        if (p.x < 0)
            p.x = LOGICAL_W;
        if (p.x > LOGICAL_W)
            p.x = 0;
    }
}
function drawPixelFlame(t) {
    const tx = Math.round(t.rx * LOGICAL_W);
    const ty = Math.round(t.ry * LOGICAL_H - 3);
    const hScale = t.flameHeight;
    const wScale = t.flameWidth;
    const sway = t.sway;
    const outerH = Math.round(18 * hScale);
    const outerW = Math.round(10 * wScale);
    for (let y = 0; y < outerH; y++) {
        const progress = y / outerH;
        const rowW = Math.max(1, Math.round(outerW * Math.sin((1 - progress * 0.85) * Math.PI * 0.72)));
        const offsetX = Math.round(sway * Math.pow(progress, 1.4));
        pxRect(ctx, tx - Math.floor(rowW / 2) + offsetX, ty - y, rowW, 1, "#c9350e");
    }
    const midH = Math.round(13 * hScale);
    const midW = Math.round(7 * wScale);
    for (let y = 1; y < midH; y++) {
        const progress = y / midH;
        const rowW = Math.max(1, Math.round(midW * (1 - progress * 0.85)));
        const offsetX = Math.round(sway * 0.75 * Math.pow(progress, 1.3));
        pxRect(ctx, tx - Math.floor(rowW / 2) + offsetX, ty - y, rowW, 1, "#ff8619");
    }
    const coreH = Math.round(8 * hScale);
    const coreW = Math.round(4 * wScale);
    for (let y = 1; y < coreH; y++) {
        const progress = y / coreH;
        const rowW = Math.max(1, Math.round(coreW * (1 - progress * 0.8)));
        const offsetX = Math.round(sway * 0.4 * progress);
        const col = y < coreH * 0.45 ? "#fff7b8" : "#ffd447";
        pxRect(ctx, tx - Math.floor(rowW / 2) + offsetX, ty - y, rowW, 1, col);
    }
    const tipY = ty - outerH - (Math.sin(t.flickerPhase * 1.8) > 0 ? 2 : 1);
    const tipX = tx + Math.round(sway * 1.25);
    pxRect(ctx, tipX, tipY, 1, 2, "#ff8619");
}
function renderFrame(timeMs) {
    const timeSec = (timeMs || performance.now()) * 0.001;
    const dt = Math.min(0.05, ((timeMs || performance.now()) - lastTime) * 0.001 || 0.016);
    lastTime = timeMs || performance.now();
    updateSimulation(dt, timeSec);
    // 1. Cenário estático da caverna
    ctx.drawImage(bgCanvas, 0, 0);
    // 2. Lago de magma, tesouro e dragão ancião
    drawMagmaAndDragonLair(timeSec);
    // 3. Iluminação dinâmica das tochas nas rochas laterais
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const lightReach = darknessLevel === 2 ? 62 : darknessLevel === 1 ? 72 : 84;
    torches.forEach((t) => {
        const tx = t.rx * LOGICAL_W;
        const ty = t.ry * LOGICAL_H - 6;
        const radius = Math.max(14, (lightReach + Math.sin(t.flickerPhase * 1.3) * 4) * t.intensity);
        const grad = ctx.createRadialGradient(tx, ty, 2, tx, ty, radius);
        grad.addColorStop(0, "rgba(255, 180, 70, 0.50)");
        grad.addColorStop(0.32, "rgba(235, 95, 22, 0.26)");
        grad.addColorStop(0.68, "rgba(130, 35, 15, 0.10)");
        grad.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = grad;
        ctx.fillRect(Math.round(tx - radius), Math.round(ty - radius), Math.round(radius * 2), Math.round(radius * 2));
        // Reflexo quente no piso
        const floorY = LOGICAL_H * 0.84;
        const floorGrad = ctx.createRadialGradient(tx, floorY, 2, tx, floorY, radius * 0.85);
        floorGrad.addColorStop(0, "rgba(255, 120, 30, 0.14)");
        floorGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = floorGrad;
        ctx.fillRect(Math.round(tx - radius), Math.round(floorY - radius * 0.5), Math.round(radius * 2), Math.round(radius));
    });
    ctx.restore();
    // 4. Chamas animadas e fagulhas das duas tochas
    torches.forEach((t) => drawPixelFlame(t));
    torches.forEach((t) => {
        t.sparks.forEach((s) => pxRect(ctx, s.x, s.y, 1, 1, s.color));
    });
    // 5. Partículas sutis no ar da caverna
    const activeCount = fxLevel === 0 ? 10 : fxLevel === 1 ? 22 : ambientParticles.length;
    for (let i = 0; i < activeCount; i++) {
        const p = ambientParticles[i];
        ctx.fillStyle = p.isEmber
            ? `rgba(255, 132, 36, ${p.alpha})`
            : `rgba(170, 160, 205, ${p.alpha * 0.7})`;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
    }
    // 6. Oscilação sutil da escuridão ambiente
    const baseDark = darknessLevel === 2 ? 0.22 : darknessLevel === 1 ? 0.11 : 0.03;
    const pulse = baseDark + Math.sin(timeSec * 1.7) * 0.025;
    ctx.fillStyle = `rgba(6, 3, 14, ${pulse.toFixed(3)})`;
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
    requestAnimationFrame(renderFrame);
}
// =========================================================================
// CONTROLES DE INTERFACE E CONFIGURAÇÕES
// =========================================================================
function updateVignette() {
    const overlay = document.getElementById("vignetteOverlay");
    if (!overlay)
        return;
    if (darknessLevel === 2) {
        overlay.style.background =
            "radial-gradient(circle at 50% 48%, rgba(4,2,10,0.08) 32%, rgba(2,1,6,0.82) 76%, rgba(0,0,2,0.98) 100%)";
    }
    else if (darknessLevel === 1) {
        overlay.style.background =
            "radial-gradient(circle at 50% 48%, rgba(6,4,12,0.02) 40%, rgba(4,2,8,0.68) 80%, rgba(1,1,4,0.92) 100%)";
    }
    else {
        overlay.style.background =
            "radial-gradient(circle at 50% 48%, rgba(6,4,12,0) 48%, rgba(4,2,8,0.50) 85%, rgba(1,1,4,0.82) 100%)";
    }
}
function setupUIEvents() {
    const mainMenuUI = requireElement("mainMenuUI");
    const playTransitionScreen = requireElement("playTransitionScreen");
    const loadingBarFill = requireElement("loadingBarFill");
    const exitModal = requireElement("exitModal");
    const exitBrowserNotice = requireElement("exitBrowserNotice");
    const settingsModal = requireElement("settingsModal");
    document.querySelectorAll(".pixel-btn").forEach((btn) => {
        btn.addEventListener("mouseenter", () => audioEngine.playHover());
    });
    // 1. BOTÃO PLAY
    requireElement("btnPlay").addEventListener("click", () => {
        audioEngine.playClick();
        mainMenuUI.style.opacity = "0";
        setTimeout(() => {
            mainMenuUI.classList.add("hidden");
            playTransitionScreen.classList.remove("hidden");
            requestAnimationFrame(() => {
                playTransitionScreen.style.opacity = "1";
                setTimeout(() => {
                    loadingBarFill.style.width = "100%";
                }, 150);
            });
        }, 320);
    });
    requireElement("btnBackFromPlay").addEventListener("click", () => {
        audioEngine.playClick();
        playTransitionScreen.style.opacity = "0";
        loadingBarFill.style.width = "0%";
        setTimeout(() => {
            playTransitionScreen.classList.add("hidden");
            mainMenuUI.classList.remove("hidden");
            requestAnimationFrame(() => {
                mainMenuUI.style.opacity = "1";
            });
        }, 320);
    });
    // 2. BOTÃO EXIT
    requireElement("btnExit").addEventListener("click", () => {
        audioEngine.playClick();
        exitBrowserNotice.classList.add("hidden");
        exitModal.classList.remove("hidden");
    });
    requireElement("btnCancelExit").addEventListener("click", () => {
        audioEngine.playClick();
        exitModal.classList.add("hidden");
    });
    requireElement("btnConfirmExit").addEventListener("click", () => {
        audioEngine.playClick();
        try {
            window.close();
        }
        catch (e) { }
        exitBrowserNotice.classList.remove("hidden");
    });
    // 3. BOTÃO CONFIGURAÇÕES
    requireElement("btnSettings").addEventListener("click", () => {
        audioEngine.playClick();
        settingsModal.classList.remove("hidden");
    });
    requireElement("btnCloseSettings").addEventListener("click", () => {
        audioEngine.playClick();
        settingsModal.classList.add("hidden");
    });
    requireElement("btnSaveSettings").addEventListener("click", () => {
        audioEngine.playClick();
        settingsModal.classList.add("hidden");
    });
    const darknessSlider = requireElement("darknessSlider");
    const darknessLabel = requireElement("darknessLabel");
    const darkNames = ["SOMBRIO", "DARK", "ULTRA DARK"];
    darknessSlider.addEventListener("input", (event) => {
        darknessLevel = parseInt(event.currentTarget.value, 10);
        darknessLabel.textContent = darkNames[darknessLevel];
        updateVignette();
    });
    const fxSlider = requireElement("fxIntensitySlider");
    const fxLabel = requireElement("fxIntensityLabel");
    const fxNames = ["BAIXO", "MÉDIO", "ALTO"];
    fxSlider.addEventListener("input", (event) => {
        fxLevel = parseInt(event.currentTarget.value, 10);
        fxLabel.textContent = fxNames[fxLevel];
    });
    const ambientSlider = requireElement("ambientVolSlider");
    const ambientLabel = requireElement("ambientVolLabel");
    ambientSlider.addEventListener("input", (event) => {
        const val = parseInt(event.currentTarget.value, 10);
        ambientLabel.textContent = `${val}%`;
        audioEngine.ambientVolume = val / 100;
        audioEngine.updateVolumes();
    });
    const sfxSlider = requireElement("sfxVolSlider");
    const sfxLabel = requireElement("sfxVolLabel");
    sfxSlider.addEventListener("input", (event) => {
        const val = parseInt(event.currentTarget.value, 10);
        sfxLabel.textContent = `${val}%`;
        audioEngine.sfxVolume = val / 100;
    });
    const musicSlider = requireElement("musicVolSlider");
    const musicLabel = requireElement("musicVolLabel");
    const musicMuteToggle = requireElement("musicMuteToggle");
    const updateMusicSettings = () => {
        musicSlider.value = String(Math.round(trilhas_js_1.trilhaSonora.volume * 100));
        musicLabel.textContent = musicSlider.value + "%";
        musicMuteToggle.textContent = trilhas_js_1.trilhaSonora.mudo ? "MÚSICA OFF" : "MÚSICA ON";
        musicMuteToggle.setAttribute("aria-pressed", String(trilhas_js_1.trilhaSonora.mudo));
    };
    musicSlider.addEventListener("input", () => {
        trilhas_js_1.trilhaSonora.volume = Number(musicSlider.value) / 100;
        updateMusicSettings();
    });
    musicMuteToggle.addEventListener("click", () => {
        trilhas_js_1.trilhaSonora.alternarMudo();
        updateMusicSettings();
    });
    window.addEventListener("eldrath:music:state", updateMusicSettings);
    updateMusicSettings();
    requireElement("btnResetSettings").addEventListener("click", () => {
        audioEngine.playClick();
        darknessLevel = 2;
        fxLevel = 2;
        darknessSlider.value = "2";
        darknessLabel.textContent = darkNames[2];
        fxSlider.value = "2";
        fxLabel.textContent = fxNames[2];
        ambientSlider.value = "60";
        ambientLabel.textContent = "60%";
        audioEngine.ambientVolume = 0.6;
        audioEngine.updateVolumes();
        trilhas_js_1.trilhaSonora.volume = 0.5;
        trilhas_js_1.trilhaSonora.mudo = false;
        updateMusicSettings();
        sfxSlider.value = "75";
        sfxLabel.textContent = "75%";
        audioEngine.sfxVolume = 0.75;
        updateVignette();
    });
    const btnQuickMute = requireElement("btnQuickMute");
    const audioStatusIcon = requireElement("audioStatusIcon");
    const audioStatusText = requireElement("audioStatusText");
    btnQuickMute.addEventListener("click", () => {
        if (!audioEngine.initialized)
            audioEngine.init();
        if (audioEngine.ctx && audioEngine.ctx.state === "suspended") {
            audioEngine.ctx.resume();
        }
        audioEngine.muted = !audioEngine.muted;
        audioEngine.updateVolumes();
        audioStatusIcon.textContent = audioEngine.muted ? "🔇" : "🔊";
        audioStatusText.textContent = audioEngine.muted ? "AMBIENTE: OFF" : "AMBIENTE: ON";
        if (!audioEngine.muted)
            audioEngine.playHover();
    });
}
// =========================================================================
// INICIALIZAÇÃO SÍNCRONA IMEDIATA
// =========================================================================
renderGameTitle();
buildDragonCaveStaticLayer();
initParticles();
updateVignette();
setupUIEvents();
renderFrame(performance.now());

    },
    'ui/game-engine.js': function (module, exports, require) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const balanceamento_js_1 = require("../game/balanceamento.js");
const jogo_js_1 = require("../game/jogo.js");
const saves_js_1 = require("../game/saves.js");
const CLASSE_POR_ID = {
    guerreiro: 'Guerreiro',
    paladino: 'Paladino',
    curandeiro: 'Curandeiro',
    mago: 'Mago',
    barbaro: 'Barbaro',
    assassino: 'Assassino',
};
const ID_CONTA_LEGADA = 'abismo-de-eldrath-local';
let armazenamento = null;
try {
    armazenamento = window.localStorage;
    armazenamento.getItem('abismo-de-eldrath:saves');
}
catch {
    armazenamento = null;
}
let repositorio;
try {
    if (!armazenamento)
        throw new Error('O armazenamento local não está disponível.');
    repositorio = new jogo_js_1.RepositorioLocalStorage(armazenamento, 'abismo-de-eldrath:contas');
    repositorio.buscar('__teste_de_armazenamento__');
}
catch {
    armazenamento = null;
    repositorio = new jogo_js_1.RepositorioEmMemoria();
}
const jogo = new jogo_js_1.Jogo(repositorio);
const saves = new saves_js_1.SaveStore(armazenamento);
const eventos = [];
jogo.aoRegistrarEvento((evento) => eventos.push(evento));
let campanhaAtiva = null;
try {
    if (jogo.temConta(ID_CONTA_LEGADA))
        saves.migrateLegacyAccount(ID_CONTA_LEGADA);
}
catch { /* Uma falha de migração não apaga o save antigo. */ }
function classeDoPersonagem(id) {
    const classe = CLASSE_POR_ID[id];
    if (!classe)
        throw new Error('Classe desconhecida: ' + id);
    return classe;
}
function garantirConta(idConta, personagens) {
    let conta;
    try {
        conta = jogo.abrirConta(idConta);
    }
    catch {
        conta = jogo.criarConta(idConta);
    }
    const cadastrados = new Set(conta.personagens.map((personagem) => personagem.classe));
    personagens.forEach((personagem) => {
        const classe = classeDoPersonagem(personagem.id);
        if (!cadastrados.has(classe)) {
            jogo.cadastrarPersonagem(idConta, classe, personagem.name);
            cadastrados.add(classe);
        }
    });
}
function activeCampaignData() {
    if (!campanhaAtiva)
        throw new Error('Carregue ou crie um jogo antes de iniciar a campanha.');
    const profile = saves.getProfile(campanhaAtiva.profileId);
    const campaign = profile.campaigns.find((item) => item.id === campanhaAtiva?.campaignId);
    if (!campaign)
        throw new Error('A campanha ativa não foi encontrada.');
    return { profile, campaign };
}
function desfechoDaBatalha(estado) {
    if (!estado.resultado)
        return undefined;
    if (estado.resultado.ladoVencedor === 0)
        return 'victory';
    return estado.resultado.ladoVencedor === null ? 'draw' : 'defeat';
}
function atualizarProgressoDaCampanha(estado) {
    if (!campanhaAtiva)
        return estado;
    const { profile, campaign } = activeCampaignData();
    const pendente = estado.estagioPendente;
    // Com um estágio vencido aguardando avanço, o save já aponta para o próximo estágio:
    // recarregar a página retoma dali, sem repetir a luta vencida.
    const stage = pendente ? pendente.proximoEstagio : (estado.estagio?.atual ?? 1);
    const accruedXp = pendente ? pendente.xpAcumulado : (estado.estagio ? estado.estagio.xpAcumulado : campaign.accruedXp);
    const outcome = desfechoDaBatalha(estado);
    try {
        saves.updateCampaign(profile.id, campaign.id, {
            currentStage: stage,
            totalStages: estado.estagio?.total ?? campaign.totalStages,
            accruedXp,
            status: estado.resultado ? 'completed' : 'in-progress',
            result: estado.resultado?.motivo || (pendente ? pendente.motivo : ''),
            ...(outcome ? { outcome, rewardXp: estado.resultado?.xpPorHeroi ?? 0 } : {}),
        });
    }
    catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        window.dispatchEvent(new CustomEvent('eldrath:save:error', { detail: { message } }));
    }
    return estado;
}
function progressoDosHerois(xpGanho) {
    if (!campanhaAtiva)
        return [];
    const { campaign } = activeCampaignData();
    const selecionadas = new Set(campaign.selectedCharacterIds.map((id) => CLASSE_POR_ID[id]));
    const ganho = Math.max(0, xpGanho);
    return jogo.abrirConta(campaign.accountId).personagens
        .filter((personagem) => selecionadas.has(personagem.classe))
        .map((personagem) => ({ ...personagem, nivelAnterior: jogo_js_1.Progressao.nivelPorXp(Math.max(0, personagem.xp - ganho)) }));
}
function createCampaign(profileId) {
    const campaign = saves.createCampaign(profileId);
    campanhaAtiva = { profileId, campaignId: campaign.id, accountId: campaign.accountId };
    try {
        jogo.criarConta(campaign.accountId);
    }
    catch (error) {
        campanhaAtiva = null;
        throw error;
    }
    return campaign;
}
function selectCampaign(profileId, campaignId) {
    const profile = saves.getProfile(profileId);
    const campaign = profile.campaigns.find((item) => item.id === campaignId);
    if (!campaign)
        throw new Error('A campanha selecionada não foi encontrada.');
    campanhaAtiva = { profileId: profile.id, campaignId: campaign.id, accountId: campaign.accountId };
    return campaign;
}
function exportSave(profileId) {
    const profile = saves.getProfile(profileId);
    const accounts = {};
    profile.campaigns.forEach((campaign) => {
        if (jogo.temConta(campaign.accountId))
            accounts[campaign.accountId] = jogo.exportarConta(campaign.accountId);
    });
    return JSON.stringify((0, saves_js_1.createSaveArchive)(profile, accounts), null, 2);
}
function importSave(raw) {
    const archive = saves_js_1.SaveStore.parseArchive(raw);
    saves.canImportProfile(archive.profile);
    const imported = {
        ...archive.profile,
        campaigns: archive.profile.campaigns.map((campaign) => ({
            ...campaign,
            accountId: `eldrath-save:${encodeURIComponent(archive.profile.id)}:${campaign.id}`,
            selectedCharacterIds: [...campaign.selectedCharacterIds],
        })),
    };
    imported.campaigns.forEach((campaign, index) => {
        const source = archive.profile.campaigns[index];
        const account = archive.accounts[source.accountId];
        if (account)
            jogo.importarConta(account, campaign.accountId);
        else
            jogo.criarConta(campaign.accountId);
    });
    return saves.importProfile(imported);
}
function sincronizarCatalogo() {
    const dados = window.EldrathGameData;
    if (!dados)
        return;
    const classes = jogo.listarClasses();
    dados.characters.forEach((personagem) => {
        const ficha = classes.find((item) => item.classe === CLASSE_POR_ID[personagem.id]);
        if (!ficha)
            return;
        personagem.stats = { hp: ficha.vida, atk: ficha.ataque, def: ficha.defesa, speed: ficha.velocidade };
        personagem.skills = ficha.habilidades.map((habilidade) => {
            const anterior = personagem.skills.find((item) => item.name === habilidade.nome);
            const dadosHabilidade = Object.values(balanceamento_js_1.HABILIDADES).find((item) => item.nome === habilidade.nome);
            let valor = anterior?.value || 'Conforme habilidade';
            if (dadosHabilidade) {
                valor = !dadosHabilidade.valor ? 'Efeito de estado' :
                    (/cura/i.test(dadosHabilidade.descricao) ? dadosHabilidade.valor + ' de cura' : dadosHabilidade.valor + ' de dano');
            }
            return {
                name: habilidade.nome,
                unlock: habilidade.nivelDeDesbloqueio <= 1 ? 'Inicial' : 'Nível ' + habilidade.nivelDeDesbloqueio,
                cooldown: habilidade.recarga,
                value: valor,
                target: anterior?.target || 'Conforme descrição',
                effect: habilidade.descricao,
                note: anterior?.note || '',
            };
        });
    });
    Object.entries(balanceamento_js_1.INIMIGOS).forEach(([key, inimigo]) => {
        const ficha = dados.enemies.find((item) => item.name === inimigo.nome || (key === 'chefeDaRaid' && item.id === 'eldrath'));
        if (ficha)
            ficha.stats = { ...ficha.stats, hp: inimigo.vida, atk: inimigo.ataque, def: inimigo.defesa, speed: inimigo.velocidade };
    });
}
function iniciarBatalha(config) {
    const { profile, campaign } = activeCampaignData();
    const resume = config.resume === true;
    if (campaign.status === 'completed')
        throw new Error('Essa campanha foi concluída. Crie uma nova campanha para jogar novamente.');
    if (campaign.status === 'in-progress' && !resume)
        throw new Error('Carregue a campanha em andamento ou crie uma nova campanha.');
    if (resume && (!campaign.mode || campaign.mode !== config.mode))
        throw new Error('O modo salvo não corresponde à campanha selecionada.');
    const accountId = campaign.accountId;
    const personagens = config.characters;
    garantirConta(accountId, personagens);
    eventos.length = 0;
    const selecionados = personagens.map((personagem) => ({ idConta: accountId, classe: classeDoPersonagem(personagem.id) }));
    const stage = resume ? campaign.currentStage : 1;
    const accruedXp = resume ? campaign.accruedXp : 0;
    saves.updateCampaign(profile.id, campaign.id, {
        mode: config.mode,
        selectedCharacterIds: personagens.map((personagem) => personagem.id),
        currentStage: stage,
        totalStages: config.mode === 'masmorra' ? 3 : 1,
        accruedXp,
        status: 'in-progress',
        result: '',
    });
    if (config.mode === 'duelo') {
        if (selecionados.length !== 2)
            throw new Error('O Duelo precisa de dois personagens.');
        return atualizarProgressoDaCampanha(jogo.iniciarDuelo(selecionados[0], selecionados[1], 'ia-atenta', 'jogador'));
    }
    if (config.mode === 'raid')
        return atualizarProgressoDaCampanha(jogo.iniciarRaid(accountId, selecionados.map((item) => item.classe), 'jogador'));
    if (config.mode === 'masmorra')
        return atualizarProgressoDaCampanha(jogo.iniciarMasmorra(accountId, selecionados.map((item) => item.classe), 'jogador', stage, accruedXp, true));
    throw new Error('Modo de batalha desconhecido.');
}
const runtime = {
    balance: { classes: jogo.listarClasses(), habilidades: balanceamento_js_1.HABILIDADES, inimigos: balanceamento_js_1.INIMIGOS },
    classes: () => jogo.listarClasses(),
    getState: () => jogo.estadoDaBatalha(),
    getActions: () => jogo.acoesDisponiveis(),
    getEvents: () => eventos.slice(),
    validateRoster: (mode, characterIds) => {
        if (!mode)
            return { valid: false, message: 'Escolha um modo para continuar.' };
        if (new Set(characterIds).size !== characterIds.length)
            return { valid: false, message: 'Não é permitido repetir personagens.' };
        try {
            return jogo.validarComposicao(mode, characterIds.map(classeDoPersonagem));
        }
        catch (error) {
            return { valid: false, message: error instanceof Error ? error.message : String(error) };
        }
    },
    execute: (nome, alvoId) => atualizarProgressoDaCampanha(jogo.executarAcao(nome, alvoId || null)),
    advanceAI: () => atualizarProgressoDaCampanha(jogo.avancarTurnoIA()),
    advanceStage: () => atualizarProgressoDaCampanha(jogo.avancarEstagio()),
    getHeroProgress: progressoDosHerois,
    start: iniciarBatalha,
    synchronizeCatalog: sincronizarCatalogo,
    savesArePersistent: () => saves.persistent,
    listSaveProfiles: () => saves.listProfiles(),
    getSaveProfile: (profileId) => saves.getProfile(profileId),
    createSaveProfile: (nickname) => saves.createProfile(nickname),
    createCampaign,
    selectCampaign,
    getActiveCampaign: () => campanhaAtiva ? { ...campanhaAtiva } : null,
    exportSave,
    importSave,
};
sincronizarCatalogo();
window.EldrathGameRuntime = runtime;
window.addEventListener('eldrath:battle:requested', (event) => {
    try {
        const config = event.detail;
        const estado = iniciarBatalha(config);
        window.dispatchEvent(new CustomEvent('eldrath:battle:started', { detail: { state: estado } }));
    }
    catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        window.dispatchEvent(new CustomEvent('eldrath:battle:error', { detail: { message } }));
    }
});

    },
    'ui/combat-animations.js': function (module, exports, require) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const animation_controller_js_1 = require("../animations/animation-controller.js");
const animation_config_js_1 = require("../animations/animation-config.js");
const sprite_sheet_js_1 = require("../animations/sprite-sheet.js");
const EFFECT_METRICS = {
    "effect-slash": { size: 54, duration: 420 },
    "effect-impact": { size: 64, duration: 450 },
    "effect-heal": { size: 80, duration: 900 },
    "effect-arcane": { size: 34, duration: 520 },
    "effect-ice": { size: 42, duration: 520 },
    "effect-poison": { size: 72, duration: 560 },
    "effect-bleed": { size: 58, duration: 480 },
    "effect-stun": { size: 62, duration: 520 },
    "effect-holy": { size: 72, duration: 620 },
    "effect-ward": { size: 76, duration: 700 },
    "effect-battlecry": { size: 100, duration: 620 },
    "effect-spin": { size: 90, duration: 520 },
    "effect-meteor": { size: 78, duration: 600 },
};
(function () {
    "use strict";
    const DATA = window.EldrathGameData;
    const heroes = new Map(DATA.characters.map(function (hero) { return [hero.id, hero]; }));
    const controllers = new Map();
    function controllerFor(node, actor) {
        const existing = controllers.get(node);
        if (existing && node.dataset.animationActor === actor.id)
            return existing;
        if (existing)
            existing.destroy();
        const controller = new animation_controller_js_1.AnimationController(node, (0, animation_config_js_1.getAnimationProfile)(actor));
        node.dataset.animationActor = actor.id;
        controllers.set(node, controller);
        return controller;
    }
    function attachHero(node, hero, defeated = false) {
        const controller = controllerFor(node, hero);
        if (defeated)
            controller.setDeadPose();
    }
    function attachEnemy(node, enemy, defeated = false) {
        const controller = controllerFor(node, enemy);
        if (defeated)
            controller.setDeadPose();
    }
    function release(root) {
        controllers.forEach(function (controller, node) {
            if (node === root || root.contains(node)) {
                controller.destroy();
                controllers.delete(node);
            }
        });
    }
    function getStage(source, target) {
        const stage = (source && source.closest(".flow-animation-scene, .flow-battle-board")) ||
            (target && target.closest(".flow-animation-scene, .flow-battle-board"));
        return stage instanceof HTMLElement ? stage : null;
    }
    function wait(milliseconds) {
        return new Promise(function (resolve) { window.setTimeout(resolve, milliseconds); });
    }
    // Resolve quando a animação termina ou, no máximo, após o limite: o combate nunca fica
    // preso esperando um evento que o navegador suspendeu (aba em segundo plano).
    function settleWithin(promise, limit) {
        return new Promise(function (resolve) {
            const timer = window.setTimeout(resolve, limit);
            promise.catch(function () { }).then(function () { window.clearTimeout(timer); resolve(); });
        });
    }
    function normalizedActionName(actionName) {
        return actionName.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    }
    function actionVisual(heroId, actionName) {
        const name = normalizedActionName(actionName);
        if (name.includes("bola de fogo"))
            return "fireball";
        if (name.includes("raio arcano"))
            return "arcane";
        if (name.includes("chuva de meteoros"))
            return "meteor";
        if (name.includes("raio de gelo"))
            return "ice";
        if (name.includes("cura") || name.includes("purificar"))
            return "heal";
        if (name.includes("luz sagrada") || name.includes("martelo do julgamento") || name.includes("chamado sagrado"))
            return "holy";
        if (name.includes("muralha") || name.includes("frenesi") || name.includes("intocavel") ||
            name.includes("aura protetora") || name.includes("passo sombrio"))
            return "ward";
        if (name.includes("grito de guerra"))
            return "battlecry";
        if (name.includes("redemoinho"))
            return "spin";
        if (name.includes("venenada"))
            return "poison";
        if (name.includes("dilacerante"))
            return "bleed";
        if (name.includes("atordoante"))
            return "stun";
        return heroId === "mago" ? "fireball" : "slash";
    }
    function effectClass(visual) {
        if (visual === "fireball")
            return "effect-impact";
        if (visual === "arcane" || visual === "ice" || visual === "poison" || visual === "bleed" ||
            visual === "stun" || visual === "holy" || visual === "ward" || visual === "battlecry" ||
            visual === "spin" || visual === "meteor" || visual === "heal")
            return "effect-" + visual;
        return "effect-slash";
    }
    // Sprites vivos do mesmo lado (aliados) ou do lado oposto (inimigos) de quem age.
    // Usa o lado da unidade, não o tipo do sprite: no Duelo o adversário também é um herói.
    function sideSelector(source, allies) {
        const unit = source.closest(".flow-battle-unit");
        const side = unit instanceof HTMLElement && unit.dataset.side === "enemy" ? "enemy" : "hero";
        const wanted = allies ? side : (side === "hero" ? "enemy" : "hero");
        return ".flow-battle-unit." + wanted + ":not(.is-defeated) :is(.hero-sprite, .enemy-sprite)";
    }
    function targetsIn(stage, selector, fallback) {
        if (!stage)
            return fallback ? [fallback] : [];
        const targets = Array.from(stage.querySelectorAll(selector));
        return targets.length ? targets : (fallback ? [fallback] : []);
    }
    function showEffects(stage, targets, className) {
        targets.forEach(function (target) { placeEffect(stage, target, className); });
    }
    function placeEffect(stage, target, className) {
        if (!stage || !target)
            return null;
        const stageRect = stage.getBoundingClientRect();
        const targetRect = target.getBoundingClientRect();
        const effect = document.createElement("span");
        effect.className = className;
        const metrics = EFFECT_METRICS[className] || { size: 60, duration: 500 };
        effect.style.left = (targetRect.left - stageRect.left + targetRect.width / 2 - metrics.size / 2) + "px";
        effect.style.top = (targetRect.top - stageRect.top + targetRect.height / 2 - metrics.size / 2) + "px";
        stage.appendChild(effect);
        const cleanup = function () { effect.remove(); };
        effect.addEventListener("animationend", cleanup, { once: true });
        window.setTimeout(cleanup, metrics.duration + 80);
        return effect;
    }
    function dash(source, target, duration) {
        if (!target || typeof source.animate !== "function")
            return Promise.resolve();
        const stage = getStage(source, target);
        if (!stage)
            return Promise.resolve();
        const stageRect = stage.getBoundingClientRect();
        const sourceRect = source.getBoundingClientRect();
        const targetRect = target.getBoundingClientRect();
        const deltaX = targetRect.left + targetRect.width / 2 - sourceRect.left - sourceRect.width / 2;
        const deltaY = targetRect.top + targetRect.height / 2 - sourceRect.top - sourceRect.height / 2;
        const distance = Math.hypot(deltaX, deltaY);
        if (distance < 1)
            return Promise.resolve();
        const sourceRadius = Math.hypot(sourceRect.width * .32, sourceRect.height * .24);
        const targetRadius = Math.hypot(targetRect.width * .32, targetRect.height * .24);
        const travel = Math.min(460, Math.max(0, distance - sourceRadius - targetRadius));
        if (travel < 1)
            return Promise.resolve();
        const requestedX = deltaX / distance * travel;
        const requestedY = deltaY / distance * travel;
        const safeInset = 12;
        const minX = stageRect.left + safeInset - sourceRect.left;
        const maxX = stageRect.right - safeInset - sourceRect.right;
        const minY = stageRect.top + safeInset - sourceRect.top;
        const maxY = stageRect.bottom - safeInset - sourceRect.bottom;
        const offsetX = maxX < minX ? 0 : Math.min(maxX, Math.max(minX, requestedX));
        const offsetY = maxY < minY ? 0 : Math.min(maxY, Math.max(minY, requestedY));
        // Um sprite espelhado por `scale: -1 1` inverte o eixo X do `transform` animado.
        const mirrored = /^-/.test(source.style.scale || "");
        const offset = "translate(" + (mirrored ? -offsetX : offsetX) + "px, " + offsetY + "px)";
        const movement = source.animate([
            { transform: "translate(0, 0)" },
            { transform: offset, offset: .58 },
            { transform: "translate(0, 0)" },
        ], { duration: duration, easing: "cubic-bezier(.2,.72,.22,1)" });
        return settleWithin(movement.finished, duration + 300).then(function () { movement.cancel(); });
    }
    function animateProjectile(stage, source, target, projectileClass = "effect-fireball", impactClass = "effect-impact") {
        return new Promise(function (resolve) {
            if (!stage) {
                resolve();
                return;
            }
            const stageRect = stage.getBoundingClientRect();
            const fromRect = source.getBoundingClientRect();
            const toRect = target.getBoundingClientRect();
            const mouth = /^-/.test(source.style.scale || "") ? .32 : .68;
            const fromX = fromRect.left - stageRect.left + fromRect.width * mouth;
            const fromY = fromRect.top - stageRect.top + fromRect.height * .36;
            const toX = toRect.left - stageRect.left + toRect.width * .47;
            const toY = toRect.top - stageRect.top + toRect.height * .43;
            const projectileSize = projectileClass === "effect-fireball" ? 24 : projectileClass === "effect-ice" ? 42 :
                projectileClass === "effect-poison-projectile" ? 26 : 34;
            const fireball = document.createElement("span");
            fireball.className = projectileClass;
            fireball.style.left = (fromX - projectileSize / 2) + "px";
            fireball.style.top = (fromY - projectileSize / 2) + "px";
            stage.appendChild(fireball);
            let settled = false;
            const finish = function () {
                if (settled)
                    return;
                settled = true;
                fireball.remove();
                placeEffect(stage, target, impactClass);
                resolve();
            };
            if (typeof fireball.animate !== "function") {
                window.setTimeout(finish, 760);
                return;
            }
            const movement = fireball.animate([
                { transform: "translate(0, 0) scale(.72)" },
                { transform: "translate(" + (toX - fromX) + "px, " + (toY - fromY) + "px) scale(1.2)" },
            ], { duration: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 350 : 760, easing: "linear", fill: "forwards" });
            movement.onfinish = finish;
            movement.oncancel = function () { if (settled)
                return; settled = true; fireball.remove(); resolve(); };
            window.setTimeout(finish, 760 + 300);
        });
    }
    async function play(heroId, source, target, actionName = "") {
        const hero = heroes.get(heroId);
        if (!hero || !source)
            return false;
        const controller = controllerFor(source, hero);
        const stage = getStage(source, target);
        const targetUnit = target && target.closest(".flow-battle-unit, .demo-unit");
        const targetIsAlly = targetUnit instanceof HTMLElement && targetUnit.classList.contains("hero");
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const visual = actionVisual(heroId, actionName);
        const holyProjectile = visual === "holy" && hero.id === "curandeiro" && normalizedActionName(actionName).includes("luz sagrada");
        if (visual === "fireball" || visual === "arcane" || visual === "ice" || holyProjectile) {
            controller.playLoop("cast", target);
            if (target) {
                await wait(reduced ? 90 : 230);
                const projectileClass = visual === "fireball" ? "effect-fireball" : holyProjectile ? "effect-holy-projectile" : "effect-" + visual;
                await animateProjectile(stage, source, target, projectileClass);
            }
            else {
                await controller.playOnce("cast", target);
            }
            controller.returnToIdle();
            return true;
        }
        if (visual === "meteor") {
            controller.playLoop("cast", target);
            await wait(reduced ? 80 : 220);
            const targets = targetsIn(stage, sideSelector(source, false), target);
            showEffects(stage, targets, "effect-meteor");
            // Mantém o cast até os meteoros atingirem, para o dano não aparecer antes do impacto.
            await wait(reduced ? 120 : Math.round(EFFECT_METRICS["effect-meteor"].duration * .6));
            controller.returnToIdle();
            return true;
        }
        if (visual === "heal" || (hero.id === "curandeiro" && targetIsAlly)) {
            await controller.playOnce("cast", target);
            const recipients = normalizedActionName(actionName).includes("grupo")
                ? targetsIn(stage, sideSelector(source, true), target)
                : (target ? [target] : [source]);
            showEffects(stage, recipients, "effect-heal");
            return true;
        }
        if (visual === "ward" || visual === "battlecry") {
            await controller.playOnce("cast", target || source);
            if (visual === "battlecry") {
                placeEffect(stage, source, "effect-battlecry");
                showEffects(stage, targetsIn(stage, sideSelector(source, false), target), "effect-impact");
            }
            else {
                const recipients = normalizedActionName(actionName).includes("aura protetora")
                    ? targetsIn(stage, sideSelector(source, true), source)
                    : [source];
                showEffects(stage, recipients, "effect-ward");
            }
            return true;
        }
        if (visual === "spin") {
            await controller.playOnce("attack", target);
            placeEffect(stage, source, "effect-spin");
            showEffects(stage, targetsIn(stage, sideSelector(source, false), target), "effect-slash");
            await wait(reduced ? 100 : Math.round(EFFECT_METRICS["effect-slash"].duration * .6));
            return true;
        }
        const movementDuration = reduced ? 350 : 880;
        const impactClass = effectClass(visual);
        const movement = dash(source, target, movementDuration);
        const impact = wait(movementDuration * .58).then(function () { placeEffect(stage, target, impactClass); });
        await Promise.all([controller.playOnce("attack", target), movement, impact]);
        return true;
    }
    async function playEnemy(source, target, enemy, areaTargets) {
        if (!source || !target)
            return false;
        // Golpes em área (Sopro Flamejante, Pancada Sísmica) marcam todos os alvos atingidos.
        const extraTargets = (areaTargets || []).filter(function (node) { return node !== target; });
        const controller = controllerFor(source, enemy);
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const stage = getStage(source, target);
        if (enemy.id === "eldrath" || enemy.id === "aranha") {
            await controller.playOnce("attack", target);
            await wait(reduced ? 90 : 180);
            await animateProjectile(stage, source, target, enemy.id === "eldrath" ? "effect-fireball" : "effect-poison-projectile", enemy.id === "eldrath" ? "effect-impact" : "effect-poison");
            showEffects(stage, extraTargets, enemy.id === "eldrath" ? "effect-impact" : "effect-poison");
            return true;
        }
        const movementDuration = reduced ? 300 : 620;
        const movement = dash(source, target, movementDuration);
        const impact = wait(movementDuration * .58).then(function () {
            placeEffect(stage, target, "effect-impact");
            showEffects(stage, extraTargets, "effect-impact");
        });
        await Promise.all([controller.playOnce("attack", target), movement, impact]);
        return true;
    }
    function playHit(node) {
        const controller = controllers.get(node);
        return controller ? controller.playHit() : Promise.resolve();
    }
    function playDeath(node) {
        const controller = controllers.get(node);
        return controller ? controller.playDeath() : Promise.resolve();
    }
    function setFrame(node, actor, row, column) {
        new sprite_sheet_js_1.SpriteSheet(actor).setFrame(node, { row: row, column: column });
    }
    function createSprite(hero, className = "hero-sprite") {
        const sprite = document.createElement("div");
        sprite.className = className + (hero.spriteCols === 12 ? " cols-12" : "");
        attachHero(sprite, hero);
        return sprite;
    }
    window.EldrathCombatAnimations = {
        attachHero: attachHero,
        attachEnemy: attachEnemy,
        release: release,
        play: play,
        playEnemy: playEnemy,
        playHit: playHit,
        playDeath: playDeath,
        createSprite: createSprite,
        setFrame: setFrame,
    };
}());

    },
    'ui/navigation.js': function (module, exports, require) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const saves_js_1 = require("../game/saves.js");
const trilhas_js_1 = require("./trilhas.js");
(function () {
    "use strict";
    const DATA = window.EldrathGameData;
    const sceneFrameNode = document.getElementById("sceneFrame");
    if (!(sceneFrameNode instanceof HTMLElement))
        throw new Error("A área principal do jogo não foi encontrada.");
    const sceneFrame = sceneFrameNode;
    const flow = document.createElement("section");
    flow.id = "eldrathFlow";
    flow.className = "eldrath-flow";
    flow.setAttribute("aria-live", "polite");
    sceneFrame.appendChild(flow);
    let iraAtivaNaRaid = false;
    const state = {
        screen: "menu",
        modeId: null,
        mapId: null,
        selectedHeroIds: [],
        focusedHeroId: "guerreiro",
        message: "",
        battleState: null,
        battleBusy: false,
        battleError: "",
        saveError: "",
        battleCommand: "attack",
        profileId: null,
        campaignId: null,
        resumeCampaign: false,
        outcomeHidden: false
    };
    function esc(value) {
        return String(value == null ? "" : value)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }
    function asset(path) { return encodeURI(path); }
    function isCharacterId(value) { return value !== null && DATA.characters.some(function (hero) { return hero.id === value; }); }
    function isEnemyId(value) { return value !== null && DATA.enemies.some(function (enemy) { return enemy.id === value; }); }
    function isMapId(value) { return value !== null && Object.prototype.hasOwnProperty.call(DATA.maps, value); }
    function isModeId(value) { return value !== null && Object.prototype.hasOwnProperty.call(DATA.modes, value); }
    function heroById(id) { return id ? DATA.characters.find(function (hero) { return hero.id === id; }) : undefined; }
    function enemyById(id) { return id ? DATA.enemies.find(function (enemy) { return enemy.id === id; }) : undefined; }
    function currentMode() { return state.modeId ? DATA.modes[state.modeId] : null; }
    function currentMap() { return state.mapId ? DATA.maps[state.mapId] : null; }
    function selectedHeroes() { return state.selectedHeroIds.flatMap(function (id) { const hero = heroById(id); return hero ? [hero] : []; }); }
    function musicControlsMarkup() {
        return "<div class='flow-music-controls' aria-label='Controles da trilha sonora'>" +
            "<button type='button' class='flow-music-toggle' data-music-toggle aria-pressed='" + trilhas_js_1.trilhaSonora.mudo + "' title='Ativar ou silenciar a música'>" + (trilhas_js_1.trilhaSonora.mudo ? "MÚSICA OFF" : "MÚSICA ON") + "</button>" +
            "<span class='flow-music-state' data-music-state role='status' aria-live='polite'></span>" +
            "<input type='range' min='0' max='100' step='1' value='" + Math.round(trilhas_js_1.trilhaSonora.volume * 100) + "' data-music-volume aria-label='Volume da música' title='Volume da música'>" +
            "<output data-music-volume-label>" + Math.round(trilhas_js_1.trilhaSonora.volume * 100) + "%</output>" +
            "</div>";
    }
    function header(title, step, extraMarkup = "") {
        return "<header class='flow-topbar'>" +
            "<button type='button' class='flow-back' data-action='back' aria-label='Voltar à etapa anterior'>VOLTAR</button>" +
            "<div><div class='flow-brand'>ABISMO DE ELDRATH</div><div class='flow-step'>" + esc(step) + "</div></div>" +
            "<div class='flow-topbar-right'><div class='flow-topbar-title'><h1>" + esc(title) + "</h1>" + extraMarkup + "</div>" + musicControlsMarkup() + "</div>" +
            "</header>";
    }
    function atualizarControlesDeMusica() {
        const nomes = {
            "portoes": "PORTÕES", "arena": "ARENA", "cripta": "CRIPTA",
            "cripta-chefe": "GUARDIÃO", "covil": "COVIL", "covil-ira": "IRA",
        };
        const musicState = trilhas_js_1.trilhaSonora.erro ? "ÁUDIO INDISPONÍVEL"
            : trilhas_js_1.trilhaSonora.mudo ? "MÚSICA OFF"
                : trilhas_js_1.trilhaSonora.areaAtual ? "♪ " + nomes[trilhas_js_1.trilhaSonora.areaAtual]
                    : "AGUARDANDO ÁUDIO";
        flow.querySelectorAll("[data-music-volume]").forEach(function (input) {
            input.value = String(Math.round(trilhas_js_1.trilhaSonora.volume * 100));
        });
        flow.querySelectorAll("[data-music-volume-label]").forEach(function (label) {
            label.value = Math.round(trilhas_js_1.trilhaSonora.volume * 100) + "%";
            label.textContent = label.value;
        });
        flow.querySelectorAll("[data-music-toggle]").forEach(function (button) {
            button.textContent = trilhas_js_1.trilhaSonora.mudo ? "MÚSICA OFF" : "MÚSICA ON";
            button.setAttribute("aria-pressed", String(trilhas_js_1.trilhaSonora.mudo));
        });
        flow.querySelectorAll("[data-music-state]").forEach(function (status) {
            status.textContent = musicState;
            status.title = trilhas_js_1.trilhaSonora.erro || (trilhas_js_1.trilhaSonora.areaAtual ? "Trilha atual: " + nomes[trilhas_js_1.trilhaSonora.areaAtual] : "A trilha começa após a primeira interação.");
        });
    }
    function areaSonoraAtual() {
        if (["menu", "profiles", "new-profile", "campaigns", "modes"].includes(state.screen))
            return "portoes";
        if (state.mapId === "arena")
            return "arena";
        if (state.mapId === "cripta") {
            return state.screen === "battle" && state.battleState?.estagio?.atual === 3 ? "cripta-chefe" : "cripta";
        }
        if (state.mapId === "covil" && state.modeId === "raid") {
            const battle = state.battleState;
            const boss = battle?.equipes.flatMap(function (team) { return team.membros; }).find(function (unit) {
                return unit.id === "eldrath" || normalizeName(unit.tipo) === "chefe da raid";
            });
            if (state.screen === "battle" && !battle?.resultado && boss && boss.vidaMaxima > 0 && boss.vida / boss.vidaMaxima < 0.5) {
                iraAtivaNaRaid = true;
            }
            if (state.screen === "battle" && !battle?.resultado && iraAtivaNaRaid)
                return "covil-ira";
            return "covil";
        }
        return "portoes";
    }
    function atualizarTrilhaDaArea() {
        trilhas_js_1.trilhaSonora.tocar(areaSonoraAtual());
    }
    function heroSprite(hero, extraClass = "") {
        return "<div class='hero-sprite" + (hero.spriteCols === 12 ? " cols-12" : "") + " " + (extraClass || "") + "' data-hero-sprite='" + esc(hero.id) + "' aria-label='" + esc(hero.name) + "'></div>";
    }
    function enemySprite(enemy, extraClass = "") {
        return "<div class='enemy-sprite" + (enemy.spriteCols === 12 ? " cols-12" : "") + " " + (extraClass || "") + "' data-enemy-sprite='" + esc(enemy.id) + "' aria-label='" + esc(enemy.name) + "'></div>";
    }
    function image(src, alt, className = "") {
        const loading = className.split(/\s+/).includes("board-bg") ? "eager" : "lazy";
        return "<img class='" + esc(className || "") + "' src='" + esc(asset(src)) + "' alt='" + esc(alt) + "' loading='" + loading + "'>";
    }
    function skillList(hero) {
        return "<div class='flow-skill-list'>" + hero.skills.map(function (skill) {
            return "<article class='flow-skill'><h4>" + esc(skill.name) + "</h4>" +
                "<p><b>Desbloqueio:</b> " + esc(skill.unlock) + " · <b>Recarga:</b> " + esc(skill.cooldown) + " turnos</p>" +
                "<p><b>Valor/alvo:</b> " + esc(skill.value) + " · " + esc(skill.target) + "</p>" +
                "<p><b>Efeito:</b> " + esc(skill.effect) + "</p>" +
                (skill.note ? "<p><b>Nota:</b> " + esc(skill.note) + "</p>" : "") +
                "</article>";
        }).join("") + "</div>";
    }
    function rosterValidation() {
        if (!state.modeId)
            return { valid: false, message: "Escolha um modo para continuar." };
        const runtime = window.EldrathGameRuntime;
        return runtime ? runtime.validateRoster(state.modeId, state.selectedHeroIds) :
            { valid: false, message: "O sistema de regras ainda não foi carregado." };
    }
    function isTeamValid() {
        return rosterValidation().valid;
    }
    function teamMessage() {
        return rosterValidation().message;
    }
    function partySlots() {
        const mode = currentMode();
        if (!mode)
            return "";
        const labels = mode.id === "duelo" ? ["Campeão 1", "Campeão 2"] :
            (mode.id === "raid" ? ["Tank", "Curandeiro", "Dano 1", "Dano 2"] : ["Aventureiro 1", "Aventureiro 2"]);
        const slots = labels.map(function (label, index) {
            const hero = heroById(state.selectedHeroIds[index]);
            if (!hero)
                return "<div class='flow-party-slot'><b>" + esc(label) + "</b><br>Vazio</div>";
            return "<div class='flow-party-slot filled'><b>" + esc(label) + "</b><br>" + esc(hero.name) +
                " <button type='button' class='flow-small-btn secondary' data-action='remove-hero' data-id='" + esc(hero.id) + "' aria-label='Remover " + esc(hero.name) + "'>×</button></div>";
        }).join("");
        const valid = isTeamValid();
        return "<section class='flow-panel flow-party'><h2 class='flow-section-title'>EQUIPE · " + state.selectedHeroIds.length + "/" + mode.slots + "</h2>" +
            "<div class='flow-party-slots'>" + slots + "</div>" +
            "<div class='flow-validation " + (valid ? "good" : (state.selectedHeroIds.length >= mode.slots ? "bad" : "")) + "'>" + esc(teamMessage()) + "</div></section>";
    }
    function renderModes() {
        const modeList = [DATA.modes.duelo, DATA.modes.raid, DATA.modes.masmorra];
        const cards = modeList.map(function (mode) {
            const map = DATA.maps[mode.mapId];
            return "<article class='flow-card flow-mode-card'>" +
                "<div class='flow-card-head'><h2>" + esc(mode.name) + "</h2><p>" + mode.slots + " personagem(ns) · 30 rodadas" + (mode.id === "masmorra" ? " por estágio" : "") + "</p></div>" +
                "<div class='flow-map-preview'>" + image(map.image, map.name, "") + "</div>" +
                "<div class='flow-mode-copy'>" + esc(mode.description) + "</div>" +
                "<ul class='flow-list'>" + mode.details.map(function (detail) { return "<li>" + esc(detail) + "</li>"; }).join("") + "</ul>" +
                "<div class='flow-mode-copy'><b>Vitória:</b> " + esc(mode.victory) + "<br><b>Derrota/limite:</b> " + esc(mode.defeat) + "<br><b>Cenário:</b> " + esc(mode.hazard) + "</div>" +
                "<div class='flow-mode-foot'><span class='flow-tag'>" + esc(mode.id === "raid" ? "BOSS" : (mode.id === "duelo" ? "1V1" : "CAMPANHA")) + "</span>" +
                "<button type='button' class='flow-btn gold' data-action='select-mode' data-id='" + esc(mode.id) + "'>SELECIONAR</button></div></article>";
        }).join("");
        return header("SELEÇÃO DO MODO", "ETAPA 1 · MODO DE JOGO") +
            "<div class='flow-body'><div class='flow-wrap'><h2 class='flow-page-title'>ESCOLHA SEU DESAFIO</h2>" +
            "<p class='flow-lead'>Leia as regras, a equipe exigida e as condições antes de entrar na jornada.</p><div class='flow-mode-grid'>" + cards + "</div></div></div>";
    }
    function formatSaveDate(value) {
        const date = new Date(value);
        return Number.isNaN(date.getTime()) ? "Data indisponível" : date.toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
    }
    function renderProfiles() {
        const runtime = window.EldrathGameRuntime;
        let profiles = [];
        let storageError = "";
        try {
            profiles = runtime.listSaveProfiles();
        }
        catch (error) {
            storageError = error instanceof Error ? error.message : String(error);
        }
        const cards = profiles.map(function (profile) {
            const latest = profile.campaigns.slice().sort(function (a, b) { return b.updatedAt.localeCompare(a.updatedAt); })[0];
            return "<article class='flow-save-profile'><div><h3>" + esc(profile.nickname) + "</h3><p>" + profile.campaigns.length + (profile.campaigns.length === 1 ? " campanha" : " campanhas") +
                " · salvo em " + esc(latest ? formatSaveDate(latest.updatedAt) : formatSaveDate(profile.updatedAt)) + "</p></div><button type='button' class='flow-btn gold' data-action='open-profile' data-id='" + esc(profile.id) + "'>ABRIR</button></article>";
        }).join("");
        return header("CARREGAR JOGO", "PERFIS SALVOS") +
            "<div class='flow-body'><div class='flow-wrap flow-save-wrap'><h2 class='flow-page-title'>ESCOLHA SEU APELIDO</h2>" +
            "<p class='flow-lead'>Cada apelido guarda seus próprios personagens e campanhas neste navegador.</p>" +
            (storageError ? "<div class='flow-error'>" + esc(storageError) + "</div>" : "") +
            (!runtime.savesArePersistent() ? "<div class='flow-save-notice'>O armazenamento persistente não está disponível; este progresso será mantido apenas enquanto a página estiver aberta.</div>" : "") +
            (state.message ? "<div class='flow-save-notice'>" + esc(state.message) + "</div>" : "") +
            (profiles.length ? "<div class='flow-save-list'>" + cards + "</div>" : "<div class='flow-empty'>Ainda não há jogos salvos. Crie um novo jogo para começar.</div>") +
            "<div class='flow-save-actions'><button type='button' class='flow-btn gold' data-action='new-profile'>CRIAR NOVO JOGO</button>" +
            "<button type='button' class='flow-btn secondary' data-action='trigger-import'>IMPORTAR SAVE</button>" +
            "<input id='save-import-file' class='flow-file-input' type='file' accept='.json,application/json' aria-label='Selecionar arquivo de save'>" +
            "</div><p class='flow-save-note'>Os saves ficam neste navegador e dispositivo. O apelido identifica o save e não é protegido por senha.</p></div></div>";
    }
    function renderNewProfile() {
        return header("NOVO JOGO", "CRIE SEU PERFIL LOCAL") +
            "<div class='flow-body'><div class='flow-wrap flow-save-wrap'><section class='flow-panel flow-save-form-panel'>" +
            "<h2 class='flow-section-title'>ESCOLHA UM APELIDO</h2><p class='flow-detail-copy'>Seu apelido será o ID do perfil. Você poderá criar várias campanhas dentro dele.</p>" +
            (state.message ? "<div class='flow-error'>" + esc(state.message) + "</div>" : "") +
            "<form id='new-profile-form' class='flow-save-form'><label for='nickname-input'>APELIDO</label><input id='nickname-input' name='nickname' maxlength='24' autocomplete='nickname' required placeholder='Ex.: Eldrath' autofocus>" +
            "<button type='submit' class='flow-btn gold'>CRIAR PERFIL E JOGAR</button></form></section></div></div>";
    }
    function renderCampaignCard(campaign) {
        const mode = campaign.mode ? DATA.modes[campaign.mode].name : "Nova campanha";
        const stage = campaign.mode === "masmorra" ? "Estágio " + campaign.currentStage + "/" + campaign.totalStages : (campaign.mode ? "Encontro" : "Ainda não iniciada");
        const outcomeLabel = campaign.outcome === "victory" ? "Vitória" : campaign.outcome === "defeat" ? "Derrota" : campaign.outcome === "draw" ? "Empate" : "Concluída";
        const reward = campaign.status === "completed" && typeof campaign.rewardXp === "number" && campaign.mode !== "duelo" ? " · +" + campaign.rewardXp + " XP por herói" : "";
        const status = campaign.status === "completed" ? outcomeLabel + reward : campaign.status === "in-progress" ? "Em andamento" : "Nova";
        const action = campaign.status === "completed" ? "<span class='flow-save-completed'>CONCLUÍDA</span>" :
            "<button type='button' class='flow-btn gold' data-action='continue-campaign' data-id='" + esc(campaign.id) + "'>" + (campaign.mode ? "CONTINUAR" : "PREPARAR") + "</button>";
        return "<article class='flow-save-campaign'><div class='flow-save-campaign-copy'><h3>" + esc(mode) + "</h3><p>" + esc(stage) + " · " + status + "</p><p>Salvo em " + esc(formatSaveDate(campaign.updatedAt)) + "</p>" +
            (campaign.result ? "<p class='flow-save-result'>" + esc(campaign.result) + "</p>" : "") + "</div>" + action + "</article>";
    }
    function renderCampaigns() {
        if (!state.profileId)
            return renderProfiles();
        const runtime = window.EldrathGameRuntime;
        let profile;
        try {
            profile = runtime.getSaveProfile(state.profileId);
        }
        catch (error) {
            state.message = error instanceof Error ? error.message : String(error);
            state.screen = "profiles";
            return renderProfiles();
        }
        const latest = profile.campaigns.filter(function (campaign) { return campaign.status !== "completed"; })
            .slice().sort(function (a, b) { return b.updatedAt.localeCompare(a.updatedAt); })[0];
        const latestButton = latest ? "<button type='button' class='flow-btn secondary' data-action='continue-campaign' data-id='" + esc(latest.id) + "'>CONTINUAR MAIS RECENTE</button>" : "";
        const campaignCards = profile.campaigns.slice().sort(function (a, b) { return b.updatedAt.localeCompare(a.updatedAt); })
            .map(renderCampaignCard).join("");
        return header("JOGOS DE " + profile.nickname.toUpperCase(), "PERFIL · " + profile.campaigns.length + (profile.campaigns.length === 1 ? " CAMPANHA" : " CAMPANHAS")) +
            "<div class='flow-body'><div class='flow-wrap flow-save-wrap'><h2 class='flow-page-title'>SUAS CAMPANHAS</h2>" +
            (state.message ? "<div class='flow-save-notice'>" + esc(state.message) + "</div>" : "") +
            (campaignCards || "<div class='flow-empty'>Este perfil ainda não tem campanhas.</div>") +
            "<div class='flow-save-actions'><button type='button' class='flow-btn gold' data-action='create-campaign' data-id='" + esc(profile.id) + "'>NOVA CAMPANHA</button>" + latestButton +
            "<button type='button' class='flow-btn secondary' data-action='export-save' data-id='" + esc(profile.id) + "'>EXPORTAR SAVE</button></div>" +
            "<p class='flow-save-note'>Cada campanha tem progresso e personagens próprios. Os dados não são sincronizados entre dispositivos.</p></div></div>";
    }
    function renderMaps() {
        const mode = currentMode();
        if (!mode)
            return header("SELEÇÃO DO MAPA", "Escolha um modo primeiro.");
        let cards = "";
        if (mode.id === "masmorra") {
            cards = DATA.dungeons.map(function (entry) {
                const map = DATA.maps[entry.mapId];
                if (!entry.available || !map.available) {
                    return "<article class='flow-card flow-map-card is-disabled'><div class='flow-empty'><div class='flow-section-title'>" + esc(entry.title) + "</div><div>EM BREVE</div><p>" + esc(map.description) + "</p><p>Adicione o mapa, seus estágios e um registro em DATA.dungeons para expandir esta lista.</p></div></article>";
                }
                const stages = entry.stageIds.flatMap(function (stageId) {
                    const stage = DATA.stages.find(function (item) { return item.id === stageId; });
                    return stage ? ["Estágio " + stage.id + " · " + stage.title] : [];
                }).join(" · ");
                return "<article class='flow-card flow-map-card " + (state.mapId === map.id ? "is-selected" : "") + "'>" +
                    image(map.image, map.name, "") + "<div class='map-info'><h3>" + esc(entry.title.toUpperCase()) + "</h3>" +
                    "<p>" + esc(map.description) + "</p><p class='flow-inline-rule'>" + esc(stages) + "</p>" +
                    "<button type='button' class='flow-small-btn' data-action='select-map' data-id='" + esc(map.id) + "'>" + (state.mapId === map.id ? "SELECIONADO" : "SELECIONAR MAPA") + "</button></div></article>";
            }).join("");
        }
        else {
            const map = DATA.maps[mode.mapId];
            cards = "<article class='flow-card flow-map-card is-selected'>" + image(map.image, map.name, "") +
                "<div class='map-info'><h3>" + esc(map.name.toUpperCase()) + "</h3><p>" + esc(map.description) + "</p>" +
                (mode.id === "raid" ? "<p class='flow-inline-rule'><b>Eldrath, o Devorador:</b> " + esc(requireEnemy("eldrath").lore) + "</p>" : "") +
                "<button type='button' class='flow-small-btn' data-action='select-map' data-id='" + esc(map.id) + "'>" + (state.mapId === map.id ? "SELECIONADO" : "SELECIONAR MAPA") + "</button></div></article>";
        }
        const selected = state.mapId ? DATA.maps[state.mapId] : null;
        return header("SELEÇÃO DO MAPA", "ETAPA 2 · " + mode.name.toUpperCase()) +
            "<div class='flow-body flow-body-maps flow-body-maps-" + esc(mode.id) + "'><div class='flow-wrap flow-wrap-maps'><h2 class='flow-page-title'>" + esc(mode.id === "masmorra" ? "ESCOLHA UMA MASMORRA" : "CENÁRIO DO MODO") + "</h2>" +
            "<p class='flow-lead'>" + esc(mode.id === "masmorra" ? "Enfrente os três estágios da Cripta Sombria até o Guardião Caído." : "Este modo usa o cenário original indicado abaixo.") + "</p>" +
            "<div class='flow-map-grid'>" + cards + "</div><div class='flow-action-row'><span class='flow-hint'>" + esc(selected ? "Mapa selecionado: " + selected.name : "Selecione um mapa para continuar.") + "</span>" +
            "<button type='button' class='flow-btn gold' data-action='continue-maps' " + (selected && selected.available ? "" : "disabled") + ">CONTINUAR</button></div></div></div>";
    }
    function renderCharacterDetail(hero) {
        if (!hero)
            return "<aside class='flow-detail'><div class='flow-empty'>Selecione um campeão para ver a descrição completa.</div></aside>";
        const selected = state.selectedHeroIds.indexOf(hero.id) !== -1;
        return "<aside class='flow-detail'>" + heroSprite(hero, "") +
            "<h2>" + esc(hero.name) + "</h2><p class='role-line'>" + esc(hero.role) + "</p>" +
            "<div class='flow-stat-grid'><div class='flow-stat'><b>VIDA</b><span>" + hero.stats.hp + "</span></div><div class='flow-stat'><b>ATAQUE</b><span>" + hero.stats.atk + "</span></div><div class='flow-stat'><b>DEFESA</b><span>" + hero.stats.def + "</span></div><div class='flow-stat'><b>VEL.</b><span>" + hero.stats.speed + "</span></div></div>" +
            "<p class='flow-detail-copy'>" + esc(hero.lore) + "</p><div class='flow-passive'><b>PASSIVA:</b> " + esc(hero.passive) + "</div>" +
            "<h3 class='flow-section-title'>HABILIDADES E DESBLOQUEIOS</h3>" + skillList(hero) +
            "<button type='button' class='flow-btn " + (selected ? "secondary" : "gold") + "' data-action='toggle-hero' data-id='" + esc(hero.id) + "' style='width:100%;margin-top:14px'>" + (selected ? "REMOVER DA EQUIPE" : "ADICIONAR À EQUIPE") + "</button></aside>";
    }
    function renderCharacters() {
        const mode = currentMode();
        if (!mode)
            return header("SELEÇÃO DE PERSONAGENS", "Escolha um modo primeiro.");
        const selected = new Set(state.selectedHeroIds);
        const roster = DATA.characters.map(function (hero) {
            const flags = (state.focusedHeroId === hero.id ? " is-focused" : "") + (selected.has(hero.id) ? " is-selected" : "");
            return "<article class='flow-card flow-character-card" + flags + "'>" + heroSprite(hero, "") +
                "<h3>" + esc(hero.name) + "</h3><p>" + esc(hero.role) + "</p>" +
                "<button type='button' class='flow-small-btn secondary' data-action='inspect-hero' data-id='" + esc(hero.id) + "'>VER DETALHES</button></article>";
        }).join("");
        const focus = heroById(state.focusedHeroId) || DATA.characters[0];
        const valid = isTeamValid();
        return header("SELEÇÃO DE PERSONAGENS", "ETAPA 3 · " + mode.name.toUpperCase()) +
            "<div class='flow-body'><div class='flow-wrap'><h2 class='flow-page-title'>ESCOLHA SEUS CAMPEÕES</h2>" +
            "<p class='flow-lead'>" + (mode.id === "raid" ? "Monte 1 Tank, 1 Curandeiro e 2 personagens de dano. Cada personagem só pode entrar uma vez." : "Escolha " + mode.slots + " personagens diferentes. Consulte atributos e habilidades antes de confirmar.") + "</p>" +
            partySlots() + "<div class='flow-character-layout'><div class='flow-roster'>" + roster + "</div>" + renderCharacterDetail(focus) + "</div>" +
            "<div class='flow-action-row'><span class='flow-hint'>" + esc(teamMessage()) + "</span>" +
            "<button type='button' class='flow-btn gold' data-action='continue-characters' " + (valid ? "" : "disabled") + ">PREPARAR BATALHA</button></div></div></div>";
    }
    function requireEnemy(id) {
        const enemy = enemyById(id);
        if (!enemy)
            throw new Error("O inimigo " + id + " não está cadastrado.");
        return enemy;
    }
    function enemyCard(enemy) {
        return "<article class='flow-enemy-card'>" + enemySprite(enemy, "") + "<div><h4>" + esc(enemy.name) + "</h4>" +
            "<p>" + esc(enemy.lore) + "</p><p><b>Habilidade:</b> " + esc(enemy.ability) + "</p><p><b>Comportamento:</b> " + esc(enemy.behavior) + "</p>" +
            "<p class='flow-hint'>VIDA " + enemy.stats.hp + " · ATAQUE " + enemy.stats.atk + " · DEFESA " + enemy.stats.def + " · VEL. " + enemy.stats.speed + (enemy.stats.initiative ? " · INICIATIVA " + enemy.stats.initiative : "") + "</p></div></article>";
    }
    function miniParty() {
        return "<div class='flow-party-mini'>" + selectedHeroes().map(function (hero) {
            return "<div class='mini-hero'>" + heroSprite(hero, "") + "<span>" + esc(hero.name) + "<br>" + esc(hero.role) + "</span></div>";
        }).join("") + "</div>";
    }
    function currentDungeonStages() {
        const entry = DATA.dungeons.find(function (item) { return item.mapId === state.mapId && item.available; });
        return entry ? entry.stageIds.flatMap(function (stageId) { const stage = DATA.stages.find(function (item) { return item.id === stageId; }); return stage ? [stage] : []; }) : [];
    }
    function stageCards() {
        return currentDungeonStages().map(function (stage) {
            const list = stage.enemyIds.map(function (id) { return enemyCard(requireEnemy(id)); }).join("");
            return "<article class='flow-stage-card'><h3>ESTÁGIO " + esc(stage.id) + " · " + esc(stage.title.toUpperCase()) + "</h3><div class='flow-stage-enemies'>" + list + "</div></article>";
        }).join("");
    }
    function animationPreview() {
        const first = selectedHeroes()[0];
        if (!first)
            return "";
        const second = selectedHeroes()[1] || first;
        const target = state.modeId === "duelo" ? null : (state.modeId === "raid" ? requireEnemy("eldrath") : requireEnemy("guardiao"));
        const duelTarget = selectedHeroes()[1] || selectedHeroes()[0];
        const targetMarkup = target ? enemySprite(target, "demo-target") : heroSprite(duelTarget, "demo-target");
        return "<section class='flow-animation-box'><h3 class='flow-section-title'>TESTAR ANIMAÇÕES</h3><p class='flow-hint'>A animação usa os sprites originais. Combatentes de curta distância avançam, atacam e retornam; o Mago lança a Bola de Fogo em linha reta.</p>" +
            "<div class='flow-animation-controls'>" + selectedHeroes().map(function (hero) {
            return "<button type='button' class='flow-small-btn secondary' data-action='play-preview' data-id='" + esc(hero.id) + "'>ANIMAR " + esc(hero.name.toUpperCase()) + "</button>";
        }).join("") + "</div>" +
            "<div class='flow-animation-scene' id='animation-preview'><div class='demo-unit hero' data-demo-unit='" + esc(first.id) + "'>" + heroSprite(first, "demo-source") + "</div>" +
            (second && second.id !== first.id ? "<div class='demo-unit hero' style='left:29%;transform:scale(.78)' data-demo-unit='" + esc(second.id) + "'>" + heroSprite(second, "") + "</div>" : "") +
            "<div class='demo-unit enemy' data-demo-unit='target'>" + targetMarkup + "</div><span class='demo-label'>" + esc(target ? target.name : duelTarget.name) + "</span></div></section>";
    }
    function renderPreparation() {
        const mode = currentMode();
        const map = currentMap();
        if (!mode || !map)
            return header("PREPARAÇÃO DA BATALHA", "Escolha um modo e um mapa primeiro.");
        let content = "";
        if (mode.id === "duelo") {
            content = "<section class='flow-panel'><h2 class='flow-section-title'>CONFRONTO</h2>" + miniParty() +
                "<p class='flow-detail-copy'>Dois campeões diferentes disputam a Arena de Areia Negra. Vence quem derrotar o adversário; o limite é de 30 rodadas. Não há XP.</p>" +
                "<div class='flow-risk'>" + esc(mode.hazard) + "</div></section>";
        }
        else if (mode.id === "raid") {
            const boss = requireEnemy("eldrath");
            content = "<section class='flow-panel'><h2 class='flow-section-title'>E L D R A T H — O DEVORADOR</h2><p class='flow-detail-copy'>" + esc(boss.lore) + "</p>" + enemyCard(boss) +
                "<div class='flow-risk'><b>PERIGOS CONHECIDOS</b><br>• " + esc(boss.ability) + "<br>• Marca da Cinza: contagem de 2 turnos antes de explodir.<br>• Crias surgem durante o combate e atacam os heróis mais vulneráveis.<br>• Sopro Flamejante: dano em área ligado a fogo e Queimadura.</div>" +
                "<h3 class='flow-section-title' style='margin-top:16px'>EQUIPE</h3>" + miniParty() +
                "<p class='flow-detail-copy'>A composição precisa ter 1 Tank, 1 Curandeiro e 2 personagens de dano. Limite: 30 rodadas. A vitória concede XP.</p></section>";
        }
        else {
            content = "<section class='flow-panel'><h2 class='flow-section-title'>CAMPANHA · 3 ESTÁGIOS CONSECUTIVOS</h2><p class='flow-detail-copy'>A equipe enfrenta todos os estágios sem voltar à seleção de personagens. A vida é mantida entre lutas: sobreviventes recuperam 15% da vida máxima e personagens derrotados retornam com 25% da vida no estágio seguinte.</p>" +
                stageCards() + "<div class='flow-risk'><b>GUARDIÃO CAÍDO — GOLPE DEVASTADOR</b><br>O ataque é anunciado antes de ser executado, dando tempo para preparar a defesa. Stun cancela o golpe anunciado.</div>" +
                "<p class='flow-detail-copy'>Vitória: concluir os três estágios. Limite: 30 rodadas por estágio. XP de campanha: 1 no estágio 1-1, 2 no 1-2 e 2 no chefe final, conforme a ficha de progressão.</p></section>";
        }
        const prepImage = image(map.image, map.name, "flow-scene-image");
        return header("PREPARAÇÃO DA BATALHA", "ETAPA 4 · REVISE MAPA, EQUIPE E ADVERSÁRIOS") +
            "<div class='flow-body'><div class='flow-wrap'><h2 class='flow-page-title'>" + esc(mode.name.toUpperCase()) + " · " + esc(map.name.toUpperCase()) + "</h2>" +
            "<div class='flow-prep-grid'><div>" + prepImage + "<p class='flow-detail-copy'>" + esc(map.description) + "</p>" + miniParty() + "</div><div>" + content + "</div></div>" +
            animationPreview() +
            "<div class='flow-action-row'><span class='flow-hint'>Confira os adversários antes de entrar.</span><button type='button' class='flow-btn gold' data-action='start-battle'>INICIAR BATALHA</button></div></div></div>";
    }
    function normalizeName(value) {
        return String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    }
    function battleUnitSprite(unit) {
        const hero = DATA.characters.find(function (item) { return normalizeName(item.name) === normalizeName(unit.tipo); });
        if (hero)
            return heroSprite(hero, "");
        const normalizedType = normalizeName(unit.tipo);
        const enemy = DATA.enemies.find(function (item) {
            return normalizeName(item.name) === normalizedType || (normalizedType === "chefe da raid" && item.id === "eldrath");
        });
        return enemy ? enemySprite(enemy, "") : "<div class='flow-unknown-sprite' aria-hidden='true'>?</div>";
    }
    function formationPoint(teamIndex, index, total, boss) {
        // Coordenadas são âncoras dos pés na arte original; todas ficam dentro do piso de combate.
        if (state.modeId === "duelo")
            return teamIndex === 0 ? [30, 28] : [70, 28];
        if (state.modeId === "masmorra") {
            const dungeonHeroes = [[30, 46], [40, 34]];
            const dungeonEnemies = [[68, 46], [78, 34]];
            const positions = teamIndex === 0 ? dungeonHeroes : dungeonEnemies;
            return positions[Math.min(index, positions.length - 1)];
        }
        if (teamIndex === 0) {
            const raidHeroes = [[25, 54], [44, 54], [25, 38], [44, 38]];
            const pair = [[29, 47], [38, 37]];
            const solo = [[32, 42]];
            return (total >= 4 ? raidHeroes : total === 2 ? pair : solo)[Math.min(index, total >= 4 ? 3 : total === 2 ? 1 : 0)];
        }
        if (boss)
            return state.modeId === "raid" ? [72, 42] : [65, 40];
        if (total >= 4) {
            const enemies = [[54, 50], [60, 42], [66, 34], [72, 26]];
            return enemies[Math.min(index, enemies.length - 1)];
        }
        if (total === 2) {
            const pair = [[55, 46], [62, 35]];
            return pair[Math.min(index, pair.length - 1)];
        }
        return [68, 40];
    }
    function battleUnitMarkup(unit, teamIndex, index, total) {
        const teamClass = teamIndex === 0 ? "hero" : "enemy";
        const normalizedType = normalizeName(unit.tipo);
        const isBoss = normalizedType.includes("guardiao") || normalizedType.includes("chefe da raid");
        const isRival = state.modeId === "duelo" && teamIndex === 1;
        const [left, bottom] = formationPoint(teamIndex, index, total, isBoss);
        const scale = isBoss ? 1.08 : state.modeId === "duelo" ? 1.12 : 1.08 + (100 - bottom) * 0.001;
        const hp = Math.max(0, Math.min(100, unit.vidaMaxima ? unit.vida / unit.vidaMaxima * 100 : 0));
        const classes = "flow-battle-unit " + teamClass + (isRival ? " rival" : "") + (isBoss ? " boss" : "") +
            (unit.ehDaVez ? " is-active" : "") + (!unit.estaVivo ? " is-defeated" : "");
        const zIndex = 10 + Math.round((100 - bottom) / 10);
        const sprite = battleUnitSprite(unit);
        return "<div class='" + classes + "' style='--unit-left:" + left + "%;--unit-bottom:" + bottom +
            "%;--unit-scale:" + scale + ";--unit-z:" + zIndex + ";--unit-hp:" + hp +
            "%;' data-map-left='" + left + "' data-map-bottom='" + bottom + "' data-battle-unit='" + esc(unit.id) + "' data-side='" + teamClass + "'>" +
            "<div class='unit-hud'><span class='unit-name'>" + esc(unit.nome) + "</span>" +
            "<span class='unit-health-bar' role='progressbar' aria-label='Vida de " + esc(unit.nome) + "' aria-valuemin='0' aria-valuemax='" + unit.vidaMaxima + "' aria-valuenow='" + unit.vida + "'><i></i></span></div>" +
            "<div class='unit-sprite'>" + sprite + "</div></div>";
    }
    function battleMapCleanupMarkup(mapId, mapImage) {
        if (mapId !== "cripta")
            return "";
        const source = esc(asset(mapImage));
        const patch = function (className) {
            return "<div class='flow-map-cleanup-patch " + className + "'><img src='" + source + "' alt='' aria-hidden='true' draggable='false' loading='eager'></div>";
        };
        return "<div class='flow-map-cleanup' aria-hidden='true'>" +
            patch("patch-legacy-hud") + patch("patch-static-party-warrior") +
            patch("patch-static-party-assassin") + "</div>";
    }
    // Texto da recarga no cartão da ação: o jogo não usa mana, cada habilidade volta depois de N turnos.
    function cooldownText(action) {
        if (action.recargaTotal === 0)
            return "Sem recarga · sempre disponível";
        const total = "recarga de " + action.recargaTotal + " turno" + (action.recargaTotal > 1 ? "s" : "");
        if (action.recargaRestante > 0)
            return "Volta em " + action.recargaRestante + " turno" + (action.recargaRestante > 1 ? "s" : "") + " · " + total;
        return "Pronta · " + total + " ao usar";
    }
    // Quantas habilidades do herói estão prontas, com a recarga de cada uma no título.
    function readySkillsMarkup(unit) {
        if (!unit.recargas.length)
            return "";
        const ready = unit.recargas.filter(function (skill) { return skill.restante === 0; }).length;
        const detail = unit.recargas.map(function (skill) {
            return skill.nome + ": " + (skill.restante === 0 ? "pronta" : skill.restante + " turno(s)");
        }).join(" · ");
        return "<span class='flow-party-cooldowns' title='" + esc(detail) + "'>PRONTAS " + ready + "/" + unit.recargas.length + "</span>";
    }
    // Posição de quem age na fila da rodada (ex.: " · TURNO 2/5").
    function turnPositionText(engineState) {
        if (!engineState || !engineState.idDaVez)
            return "";
        const position = engineState.filaDeTurnos.indexOf(engineState.idDaVez);
        return position < 0 ? "" : " · TURNO " + (position + 1) + "/" + engineState.filaDeTurnos.length;
    }
    function battleActionMarkup(action) {
        const needsTarget = action.tipoAlvo === "inimigo" || action.tipoAlvo === "aliado";
        const choices = action.alvosValidos || [];
        const targetSelect = needsTarget ? "<label class='flow-target-label'>Alvo<select data-target-for='" + esc(action.nome) + "'>" +
            choices.map(function (target) { return "<option value='" + esc(target.id) + "'>" + esc(target.nome) + "</option>"; }).join("") +
            "</select></label>" : "";
        const disabled = !action.disponivel || !state.battleState || !state.battleState.aguardandoJogador || state.battleBusy || (needsTarget && choices.length === 0);
        const reason = action.motivo || (choices.length === 0 && needsTarget ? "Nenhum alvo válido." : action.recargaRestante ? "Recarga: " + action.recargaRestante + " turno(s)." : "");
        const metadata = "<span class='flow-action-meta'>" + esc(cooldownText(action)) + "</span>";
        return "<article class='flow-action-card'><div><h4>" + esc(action.nome) + "</h4><p>" + esc(action.descricao) + "</p>" +
            metadata + (reason ? "<span class='flow-action-reason'>" + esc(reason) + "</span>" : "") + "</div>" + targetSelect +
            "<button type='button' class='flow-small-btn' data-action='execute-battle-action' data-skill='" + esc(action.nome) + "' " + (disabled ? "disabled" : "") + ">USAR</button></article>";
    }
    function battleCommandButton(command, label, disabled) {
        return "<button type='button' class='flow-command-button " + (state.battleCommand === command ? "is-selected" : "") + "' data-action='battle-command' data-id='" + command + "' aria-pressed='" + (state.battleCommand === command) + "' " + (disabled ? "disabled" : "") + ">" + label + "</button>";
    }
    function partyCardMarkup(unit) {
        const hp = Math.max(0, Math.min(100, unit.vidaMaxima ? unit.vida / unit.vidaMaxima * 100 : 0));
        const effects = unit.efeitos.length ? unit.efeitos.map(function (effect) {
            return "<span class='flow-status-chip' title='" + esc(effect.turnosRestantes + " turno(s) restantes") + "'>" + esc(effect.nome) + (effect.cargas > 1 ? " ×" + effect.cargas : "") + "</span>";
        }).join("") : "<span class='flow-status-empty'>SEM STATUS</span>";
        const classes = "flow-party-member" + (unit.ehDaVez ? " is-active" : "") + (!unit.estaVivo ? " is-defeated" : "");
        return "<article class='" + classes + "'><div class='flow-party-portrait'>" + battleUnitSprite(unit) + "</div>" +
            "<div class='flow-party-details'><div class='flow-party-name'><strong>" + esc(unit.nome) + "</strong><span>NV " + (unit.nivel === null ? "—" : unit.nivel) + "</span></div>" +
            "<span class='flow-party-health-text'>PV " + unit.vida + "/" + unit.vidaMaxima + "</span>" +
            "<span class='flow-party-health-bar' role='progressbar' aria-label='Vida de " + esc(unit.nome) + "' aria-valuemin='0' aria-valuemax='" + unit.vidaMaxima + "' aria-valuenow='" + unit.vida + "'><i style='width:" + hp + "%'></i></span>" +
            "<div class='flow-party-statuses'>" + effects + "</div>" + readySkillsMarkup(unit) + "</div></article>";
    }
    function outcomeKind(engineState) {
        if (engineState.resultado) {
            if (engineState.resultado.ladoVencedor === 0)
                return "victory";
            return engineState.resultado.ladoVencedor === null ? "draw" : "defeat";
        }
        return engineState.estagioPendente ? "stage" : null;
    }
    function heroProgressMarkup(progress, xpPerHero) {
        if (!progress.length)
            return "";
        return "<ul class='flow-outcome-heroes'>" + progress.map(function (item) {
            const hero = DATA.characters.find(function (entry) { return normalizeName(entry.name) === normalizeName(item.classe); });
            const leveledUp = item.nivel > item.nivelAnterior;
            const nextLevel = item.xpProximoNivel === null ? "NÍVEL MÁXIMO" : "PRÓXIMO NÍVEL: " + item.xp + "/" + item.xpProximoNivel + " XP";
            return "<li class='flow-outcome-hero" + (leveledUp ? " leveled" : "") + "'>" +
                "<div class='flow-outcome-portrait'>" + (hero ? heroSprite(hero, "") : "") + "</div>" +
                "<div class='flow-outcome-hero-copy'><strong>" + esc(item.nome) + "</strong>" +
                "<span class='flow-outcome-xp-gain'>+" + xpPerHero + " XP</span>" +
                "<span>NV " + item.nivelAnterior + (leveledUp ? " → " + item.nivel : "") + " · " + esc(nextLevel) + "</span>" +
                (leveledUp ? "<em>SUBIU DE NÍVEL!</em>" : "") + "</div></li>";
        }).join("") + "</ul>";
    }
    function renderOutcome(engineState, mode) {
        const kind = outcomeKind(engineState);
        if (!kind || state.outcomeHidden)
            return "";
        const runtime = window.EldrathGameRuntime;
        const stageInfo = engineState.estagio;
        const pending = engineState.estagioPendente;
        const result = engineState.resultado;
        const titles = { victory: "VITÓRIA", defeat: "DERROTA", draw: "EMPATE", stage: "ESTÁGIO CONCLUÍDO" };
        let subtitle = mode.name.toUpperCase();
        if (pending)
            subtitle += " · ESTÁGIO 1-" + pending.estagioConcluido + " DE " + (stageInfo ? stageInfo.total : 3);
        else if (stageInfo)
            subtitle += " · ESTÁGIO 1-" + stageInfo.atual + " DE " + stageInfo.total;
        subtitle += " · RODADA " + engineState.rodada;
        const motivo = pending ? pending.motivo : (result ? result.motivo : "");
        let reward = "";
        let actions = "";
        if (kind === "stage" && pending) {
            reward = "<div class='flow-outcome-xp'><span class='flow-outcome-xp-label'>XP DO ESTÁGIO</span><strong>+" + pending.xpDoEstagio + " XP</strong>" +
                "<span class='flow-outcome-xp-note'>XP acumulado na Masmorra: " + pending.xpAcumulado + " por herói. Ele é creditado aos heróis quando a Masmorra termina.</span></div>" +
                "<p class='flow-outcome-note'>Antes do estágio 1-" + pending.proximoEstagio + ", sobreviventes recuperam 15% da vida máxima e heróis derrotados voltam com 25%.</p>";
            actions = "<button type='button' class='flow-btn gold' data-action='outcome-advance-stage'>AVANÇAR PARA O ESTÁGIO 1-" + pending.proximoEstagio + "</button>" +
                "<button type='button' class='flow-btn secondary' data-action='back-menu'>SALVAR E SAIR</button>";
        }
        else if (result) {
            const xp = result.xpPorHeroi;
            const progress = xp > 0 && runtime ? runtime.getHeroProgress(xp) : [];
            if (mode.id === "duelo") {
                reward = "<div class='flow-outcome-xp'><span class='flow-outcome-xp-label'>XP RECEBIDO</span><strong>0 XP</strong><span class='flow-outcome-xp-note'>O Duelo não concede XP.</span></div>";
            }
            else if (xp > 0) {
                const label = kind === "victory" ? "XP RECEBIDO POR HERÓI" : "XP DOS ESTÁGIOS VENCIDOS";
                const note = kind === "victory" ? "Creditado uma única vez e salvo nesta campanha." :
                    "Pela regra da Masmorra, o XP dos estágios vencidos é creditado mesmo com a derrota.";
                reward = "<div class='flow-outcome-xp'><span class='flow-outcome-xp-label'>" + label + "</span><strong>+" + xp + " XP</strong><span class='flow-outcome-xp-note'>" + note + "</span></div>" +
                    heroProgressMarkup(progress, xp);
            }
            else {
                reward = "<div class='flow-outcome-xp'><span class='flow-outcome-xp-label'>XP RECEBIDO</span><strong>0 XP</strong><span class='flow-outcome-xp-note'>" +
                    (kind === "victory" ? "Este resultado não concede XP." : "Nenhum XP é concedido nesta derrota.") + "</span></div>";
            }
            const retryLabel = kind === "victory" ? "JOGAR NOVAMENTE" : "TENTAR NOVAMENTE";
            actions = "<button type='button' class='flow-btn gold' data-action='outcome-retry'>" + retryLabel + "</button>" +
                "<button type='button' class='flow-btn secondary' data-action='outcome-change-team'>ALTERAR EQUIPE</button>" +
                "<button type='button' class='flow-btn secondary' data-action='back-menu'>CAMPANHAS</button>";
            actions += "<p class='flow-outcome-note'>Esta campanha fica registrada como concluída. Jogar de novo cria uma nova campanha no mesmo perfil.</p>";
        }
        return "<div class='flow-outcome-backdrop' data-outcome='" + kind + "'>" +
            "<section class='flow-outcome flow-panel' role='dialog' aria-modal='false' aria-labelledby='flow-outcome-title'>" +
            "<header class='flow-outcome-head'><span class='flow-outcome-kicker'>" + esc(subtitle) + "</span>" +
            "<h2 id='flow-outcome-title'>" + titles[kind] + "</h2>" +
            (motivo ? "<p>" + esc(motivo) + "</p>" : "") + "</header>" +
            reward + "<div class='flow-outcome-actions'>" + actions + "</div>" +
            "<button type='button' class='flow-outcome-dismiss' data-action='outcome-toggle'>VER ARENA E REGISTRO</button>" +
            "</section></div>";
    }
    function renderBattle() {
        const mode = currentMode();
        const map = currentMap();
        if (!mode || !map)
            return header("BATALHA", "Selecione um modo e um mapa para iniciar.");
        const engineState = state.battleState;
        const stageText = engineState && engineState.estagio ? " · ESTÁGIO " + engineState.estagio.atual + "/" + engineState.estagio.total : "";
        const activeUnit = engineState ? engineState.equipes.flatMap(function (team) { return team.membros; }).find(function (unit) { return unit.ehDaVez; }) : null;
        const statusText = state.battleError ? "ERRO: " + state.battleError : (!engineState ? "Iniciando o motor de combate…" :
            (engineState.resultado ? engineState.resultado.motivo : engineState.estagioPendente ? engineState.estagioPendente.motivo : (state.battleBusy ? "Resolvendo a ação…" :
                (!engineState.aguardandoJogador ? "A máquina está executando seus turnos…" : "Sua vez: " + (activeUnit ? activeUnit.nome : "escolha uma ação.")))));
        const unitMarkup = engineState ? engineState.equipes.map(function (team, teamIndex) {
            return team.membros.map(function (unit, index) { return battleUnitMarkup(unit, teamIndex, index, team.membros.length); }).join("");
        }).join("") : "";
        const actions = engineState && engineState.aguardandoJogador && window.EldrathGameRuntime ? window.EldrathGameRuntime.getActions() : [];
        const visibleActions = actions.filter(function (action) {
            return state.battleCommand === "attack" ? normalizeName(action.nome) === "ataque basico" : normalizeName(action.nome) !== "ataque basico";
        });
        const outcomeOpen = engineState ? outcomeKind(engineState) : null;
        const actionPanel = engineState && outcomeOpen ? "<div class='flow-result'><h3>" + esc(engineState.resultado ? (engineState.resultado.vencedor || "Empate") : "Estágio concluído") + "</h3><p>" +
            esc(engineState.resultado ? engineState.resultado.motivo : engineState.estagioPendente ? engineState.estagioPendente.motivo : "") + "</p>" +
            "<button type='button' class='flow-small-btn' data-action='outcome-toggle'>VER RESULTADO</button></div>" :
            (visibleActions.length ? "<div class='flow-action-list'>" + visibleActions.map(battleActionMarkup).join("") + "</div>" :
                "<p class='flow-detail-copy'>" + esc(actions.length ? "Esta classe não possui outras ações liberadas." : statusText) + "</p>");
        const recentEvents = window.EldrathGameRuntime ? window.EldrathGameRuntime.getEvents().slice(-8).reverse() : [];
        const eventLog = recentEvents.length ? "<ol class='flow-combat-log'>" + recentEvents.map(function (item) {
            return "<li class='event-" + esc(item.tipo) + "'><span>R" + item.rodada + "</span> " + esc(item.mensagem) + "</li>";
        }).join("") + "</ol>" : "<p class='flow-hint'>O registro do combate aparecerá aqui.</p>";
        const party = engineState ? (mode.id === "duelo" ? engineState.equipes.flatMap(function (team) { return team.membros; }) : engineState.equipes[0].membros) : [];
        const partyMarkup = party.map(partyCardMarkup).join("");
        const partyColumns = Math.max(1, party.length);
        const errorNotice = state.saveError ? "<div class='flow-battle-inline-notice' role='status'>Falha ao salvar: " + esc(state.saveError) + " O save anterior foi preservado.</div>" : "";
        const warningMarkup = engineState && engineState.avisos.length ? "<div class='flow-battle-warnings-inline'><strong>AVISOS</strong>" + engineState.avisos.slice(0, 3).map(function (warning) { return "<p>" + esc(warning) + "</p>"; }).join("") + "</div>" : "";
        const battleStatus = "<div class='flow-battle-status' aria-live='polite'><strong>" + esc(activeUnit ? "VEZ DE " + activeUnit.nome : engineState && (engineState.resultado || engineState.estagioPendente) ? "COMBATE ENCERRADO" : "AGUARDANDO COMBATE") + "</strong>" +
            "<span>RODADA " + (engineState ? engineState.rodada : "—") + turnPositionText(engineState) + "</span></div>" +
            "<button type='button' class='flow-small-btn secondary flow-battle-menu' data-action='back-menu'>MENU</button>";
        return header("BATALHA", "ETAPA 5 · " + esc(mode.name.toUpperCase()) + stageText + " · RODADA " + (engineState ? engineState.rodada : "—"), battleStatus) +
            "<main class='flow-body flow-body-battle'><div class='flow-wrap flow-wrap-battle'>" +
            "<div class='flow-battle-stage'><div class='flow-battle-board' id='battle-board' data-map='" + esc(map.id) + "' style='--arena-ratio:" + (map.width / map.height) + ";--arena-inverse-ratio:" + (map.height / map.width) + "'>" + image(map.image, map.name, "board-bg") + battleMapCleanupMarkup(map.id, map.image) + "<div class='flow-battle-actors'>" + unitMarkup + "</div>" +
            "</div></div><section class='flow-battle-hud' aria-label='Painel de combate'><div class='flow-hud-main'>" +
            "<nav class='flow-command-menu' aria-label='Comandos de combate'><span class='flow-command-caption'>COMANDOS</span>" +
            battleCommandButton("attack", "ATAQUE", !engineState || !engineState.aguardandoJogador || state.battleBusy || !!engineState.resultado) +
            battleCommandButton("actions", "AÇÕES", !engineState || !engineState.aguardandoJogador || state.battleBusy || !!engineState.resultado) + "</nav>" +
            "<section class='flow-hud-skills'>" + errorNotice + "<h2 class='flow-section-title'>" + (state.battleCommand === "attack" ? "ATAQUE" : "AÇÕES E HABILIDADES") + "</h2>" + actionPanel + "</section>" +
            "<section class='flow-hud-log'><h2 class='flow-section-title'>REGISTRO DO COMBATE</h2><div class='flow-log-scroll'>" + warningMarkup + eventLog + "</div></section></div>" +
            "<div class='flow-party-strip' style='--party-columns:" + partyColumns + "' aria-label='Personagens participantes'>" + partyMarkup + "</div></section>" +
            "</div></div>" + (engineState ? renderOutcome(engineState, mode) : "") + "</main>";
    }
    function hydrateSprites(root) {
        root.querySelectorAll("[data-hero-sprite]").forEach(function (node) {
            const heroId = node.getAttribute("data-hero-sprite");
            if (!isCharacterId(heroId))
                return;
            const hero = heroById(heroId);
            if (!hero)
                return;
            const unit = node.closest(".flow-battle-unit");
            if (unit || node.closest(".demo-unit")) {
                window.EldrathCombatAnimations.attachHero(node, hero, !!unit && unit.classList.contains("is-defeated"));
            }
            else {
                window.EldrathCombatAnimations.setFrame(node, hero, 0, 0);
            }
        });
        root.querySelectorAll("[data-enemy-sprite]").forEach(function (node) {
            const enemyId = node.getAttribute("data-enemy-sprite");
            if (!isEnemyId(enemyId))
                return;
            const enemy = enemyById(enemyId);
            if (!enemy)
                return;
            const unit = node.closest(".flow-battle-unit");
            if (unit || node.closest(".demo-unit")) {
                window.EldrathCombatAnimations.attachEnemy(node, enemy, !!unit && unit.classList.contains("is-defeated"));
            }
            else {
                window.EldrathCombatAnimations.setFrame(node, enemy, 0, 0);
            }
        });
    }
    function objectPositionFactor(value, freeSpace) {
        const token = value.toLowerCase();
        if (token === "left" || token === "top")
            return 0;
        if (token === "right" || token === "bottom")
            return 1;
        if (token === "center")
            return .5;
        if (token.endsWith("%")) {
            const percentage = Number.parseFloat(token);
            return Number.isFinite(percentage) ? percentage / 100 : .5;
        }
        if (token.endsWith("px")) {
            const pixels = Number.parseFloat(token);
            return Number.isFinite(pixels) && freeSpace !== 0 ? pixels / freeSpace : 0;
        }
        return .5;
    }
    function clamp(value, minimum, maximum) {
        if (maximum < minimum)
            return (minimum + maximum) / 2;
        return Math.min(maximum, Math.max(minimum, value));
    }
    function layoutBattleUnits() {
        const board = document.getElementById("battle-board");
        const image = board && board.querySelector("img.board-bg");
        if (!board || !image)
            return;
        if (!image.complete || !image.naturalWidth || !image.naturalHeight) {
            image.addEventListener("load", function () { window.requestAnimationFrame(layoutBattleUnits); }, { once: true });
            return;
        }
        const boardRect = board.getBoundingClientRect();
        if (!boardRect.width || !boardRect.height)
            return;
        const fit = window.getComputedStyle(image).objectFit;
        const containScale = Math.min(boardRect.width / image.naturalWidth, boardRect.height / image.naturalHeight);
        const coverScale = Math.max(boardRect.width / image.naturalWidth, boardRect.height / image.naturalHeight);
        const scale = fit === "contain" ? containScale
            : fit === "none" ? 1
                : fit === "scale-down" ? Math.min(1, containScale)
                    : Math.max(coverScale, 0);
        const renderedWidth = fit === "fill" ? boardRect.width : image.naturalWidth * scale;
        const renderedHeight = fit === "fill" ? boardRect.height : image.naturalHeight * scale;
        const freeX = boardRect.width - renderedWidth;
        const freeY = boardRect.height - renderedHeight;
        const position = window.getComputedStyle(image).objectPosition.trim().split(/\s+/);
        const offsetX = freeX * objectPositionFactor(position[0] || "50%", freeX);
        const offsetY = freeY * objectPositionFactor(position[1] || position[0] || "50%", freeY);
        const cleanup = board.querySelector(".flow-map-cleanup");
        if (cleanup) {
            cleanup.style.left = offsetX + "px";
            cleanup.style.top = offsetY + "px";
            cleanup.style.width = renderedWidth + "px";
            cleanup.style.height = renderedHeight + "px";
            cleanup.dataset.aligned = "true";
        }
        board.querySelectorAll(".flow-battle-unit[data-map-left][data-map-bottom]").forEach(function (unit) {
            const mapLeft = Number.parseFloat(unit.dataset.mapLeft || "50");
            const mapBottom = Number.parseFloat(unit.dataset.mapBottom || "50");
            const sourceX = mapLeft / 100 * renderedWidth;
            const sourceY = (100 - mapBottom) / 100 * renderedHeight;
            const projectedLeft = (sourceX + offsetX) / boardRect.width * 100;
            const viewY = (sourceY + offsetY) / boardRect.height * 100;
            const projectedBottom = 100 - viewY;
            const unitRect = unit.getBoundingClientRect();
            const visualSafety = 24;
            const halfWidth = (unitRect.width / 2 + visualSafety) / boardRect.width * 100;
            const unitHeight = (unitRect.height + visualSafety) / boardRect.height * 100;
            const bottomSafety = visualSafety / boardRect.height * 100;
            const viewLeft = clamp(projectedLeft, halfWidth, 100 - halfWidth);
            const viewBottom = clamp(projectedBottom, bottomSafety, 100 - unitHeight);
            unit.style.setProperty("--unit-left", viewLeft + "%");
            unit.style.setProperty("--unit-bottom", viewBottom + "%");
            unit.style.setProperty("--unit-z", String(10 + Math.round((100 - viewBottom) / 10)));
            if (Math.abs(viewLeft - projectedLeft) > .01 || Math.abs(viewBottom - projectedBottom) > .01) {
                unit.dataset.positionClamped = "true";
            }
            else {
                delete unit.dataset.positionClamped;
            }
        });
    }
    function scheduleBattleUnitLayout() {
        window.requestAnimationFrame(layoutBattleUnits);
    }
    function render() {
        atualizarTrilhaDaArea();
        if (state.screen === "menu") {
            window.EldrathCombatAnimations.release(flow);
            flow.classList.remove("is-open");
            sceneFrame.classList.remove("navigation-active");
            return;
        }
        sceneFrame.classList.add("navigation-active");
        flow.classList.add("is-open");
        let markup = "";
        if (state.screen === "profiles")
            markup = renderProfiles();
        if (state.screen === "new-profile")
            markup = renderNewProfile();
        if (state.screen === "campaigns")
            markup = renderCampaigns();
        if (state.screen === "modes")
            markup = renderModes();
        if (state.screen === "maps")
            markup = renderMaps();
        if (state.screen === "characters")
            markup = renderCharacters();
        if (state.screen === "preparation")
            markup = renderPreparation();
        if (state.screen === "battle")
            markup = renderBattle();
        window.EldrathCombatAnimations.release(flow);
        flow.innerHTML = markup;
        hydrateSprites(flow);
        bindSaveInputs();
        atualizarControlesDeMusica();
        scheduleBattleUnitLayout();
    }
    function goBack() {
        state.message = "";
        if (state.screen === "profiles")
            state.screen = "menu";
        else if (state.screen === "new-profile" || state.screen === "campaigns")
            state.screen = "profiles";
        else if (state.screen === "modes")
            state.screen = state.profileId ? "campaigns" : "profiles";
        else if (state.screen === "maps")
            state.screen = "modes";
        else if (state.screen === "characters")
            state.screen = "maps";
        else if (state.screen === "preparation")
            state.screen = "characters";
        else if (state.screen === "battle")
            state.screen = "preparation";
        render();
    }
    function toggleHero(id) {
        const mode = currentMode();
        if (!mode)
            return;
        const current = state.selectedHeroIds.indexOf(id);
        if (current !== -1) {
            state.selectedHeroIds.splice(current, 1);
            state.message = "";
        }
        else if (state.selectedHeroIds.length >= mode.slots) {
            state.message = "A equipe já tem o máximo de personagens para este modo.";
        }
        else {
            state.selectedHeroIds.push(id);
            state.message = "";
        }
        render();
    }
    function buildBattleConfig() {
        const mode = currentMode();
        if (!mode || !currentMap())
            throw new Error("Selecione um modo e um mapa para iniciar.");
        return {
            mode: mode.id,
            characters: selectedHeroes(),
        };
    }
    function beginBattle() {
        if (!isTeamValid() || !currentMap())
            return;
        iraAtivaNaRaid = false;
        state.screen = "battle";
        state.battleState = null;
        state.battleBusy = false;
        state.battleError = "";
        state.saveError = "";
        state.battleCommand = "attack";
        state.outcomeHidden = false;
        render();
        const config = { ...buildBattleConfig(), resume: state.resumeCampaign };
        window.dispatchEvent(new CustomEvent("eldrath:battle:requested", { detail: config }));
    }
    function continueCampaign(campaignId) {
        if (!state.profileId || !campaignId)
            return;
        try {
            const campaign = window.EldrathGameRuntime.selectCampaign(state.profileId, campaignId);
            state.campaignId = campaign.id;
            state.message = "";
            if (campaign.status === "completed") {
                state.message = "Esta campanha foi concluída. Crie uma nova para começar outra jornada.";
                render();
                return;
            }
            if (!campaign.mode) {
                state.modeId = null;
                state.mapId = null;
                state.selectedHeroIds = [];
                state.resumeCampaign = false;
                state.screen = "modes";
                render();
                return;
            }
            state.modeId = campaign.mode;
            state.mapId = DATA.modes[campaign.mode].mapId;
            state.selectedHeroIds = campaign.selectedCharacterIds.filter(isCharacterId);
            state.resumeCampaign = campaign.status === "in-progress";
            if (state.selectedHeroIds.length === DATA.modes[campaign.mode].slots && isTeamValid()) {
                beginBattle();
                return;
            }
            state.screen = "characters";
            render();
        }
        catch (error) {
            state.message = error instanceof Error ? error.message : String(error);
            state.screen = "campaigns";
            render();
        }
    }
    function exportProfileSave(profileId) {
        if (!profileId)
            return;
        try {
            const raw = window.EldrathGameRuntime.exportSave(profileId);
            const profile = window.EldrathGameRuntime.getSaveProfile(profileId);
            const url = URL.createObjectURL(new Blob([raw], { type: "application/json" }));
            const anchor = document.createElement("a");
            anchor.href = url;
            anchor.download = "eldrath-" + (0, saves_js_1.normalizeNickname)(profile.nickname).replace(/[^a-z0-9_-]+/g, "-") + ".json";
            anchor.click();
            window.setTimeout(function () { URL.revokeObjectURL(url); }, 0);
            state.message = "Save exportado.";
        }
        catch (error) {
            state.message = error instanceof Error ? error.message : String(error);
        }
        render();
    }
    function bindSaveInputs() {
        const form = flow.querySelector("#new-profile-form");
        if (form)
            form.addEventListener("submit", function (event) {
                event.preventDefault();
                const input = form.querySelector("#nickname-input");
                if (!input)
                    return;
                const nickname = input.value.normalize("NFKC").trim();
                try {
                    const profile = window.EldrathGameRuntime.createSaveProfile(nickname);
                    const campaign = window.EldrathGameRuntime.createCampaign(profile.id);
                    state.profileId = profile.id;
                    state.campaignId = campaign.id;
                    state.modeId = null;
                    state.mapId = null;
                    state.selectedHeroIds = [];
                    state.resumeCampaign = false;
                    state.message = "";
                    state.screen = "modes";
                    render();
                }
                catch (error) {
                    const existing = window.EldrathGameRuntime.listSaveProfiles().find(function (profile) {
                        return profile.id === (0, saves_js_1.normalizeNickname)(nickname);
                    });
                    if (existing) {
                        state.profileId = existing.id;
                        state.message = "Esse apelido já existe. O perfil foi carregado; escolha uma campanha ou crie outra.";
                        state.screen = "campaigns";
                    }
                    else {
                        state.message = error instanceof Error ? error.message : String(error);
                    }
                    render();
                }
            });
        const input = flow.querySelector("#save-import-file");
        if (input)
            input.addEventListener("change", function () {
                const file = input.files && input.files[0];
                if (!file)
                    return;
                const reader = new FileReader();
                reader.onerror = function () { state.message = "Não foi possível ler o arquivo selecionado."; render(); };
                reader.onload = function () {
                    try {
                        const profile = window.EldrathGameRuntime.importSave(String(reader.result || ""));
                        state.profileId = profile.id;
                        state.message = "Save de " + profile.nickname + " importado.";
                        state.screen = "campaigns";
                    }
                    catch (error) {
                        state.message = error instanceof Error ? error.message : String(error);
                        state.screen = "profiles";
                    }
                    render();
                };
                reader.readAsText(file);
            });
    }
    async function runAnimation(heroId, preview, actorId, targetId, actionName) {
        const hero = heroById(heroId);
        if (!hero)
            return false;
        const root = preview ? document.getElementById("animation-preview") : document.getElementById("battle-board");
        if (!(root instanceof HTMLElement))
            return false;
        let source = null;
        let target = null;
        if (preview) {
            source = root.querySelector("[data-demo-unit='" + hero.id + "'] [data-hero-sprite]");
            target = root.querySelector(".demo-unit.enemy .demo-target") || root.querySelector(".demo-unit.enemy [data-hero-sprite]");
        }
        else {
            const units = Array.from(root.querySelectorAll("[data-battle-unit]"));
            const sourceUnit = units.find(function (node) { return node.getAttribute("data-battle-unit") === actorId; });
            const targetUnit = units.find(function (node) { return node.getAttribute("data-battle-unit") === targetId; });
            source = sourceUnit ? sourceUnit.querySelector(".hero-sprite") : null;
            target = targetUnit ? targetUnit.querySelector(".hero-sprite, .enemy-sprite") : null;
        }
        if (source)
            return window.EldrathCombatAnimations.play(hero.id, source, target, actionName);
        return false;
    }
    function currentActor() {
        const battleState = state.battleState;
        if (!battleState || !battleState.idDaVez)
            return null;
        for (let teamIndex = 0; teamIndex < battleState.equipes.length; teamIndex += 1) {
            const unit = battleState.equipes[teamIndex].membros.find(function (item) { return item.id === battleState.idDaVez; });
            if (unit)
                return { unit: unit, teamIndex: teamIndex };
        }
        return null;
    }
    function defaultOpponent(actor) {
        if (!actor || !state.battleState)
            return null;
        const otherTeam = state.battleState.equipes[actor.teamIndex === 0 ? 1 : 0];
        return otherTeam?.membros.find(function (unit) { return unit.estaVivo; }) || null;
    }
    function changedCombatants(before, after) {
        if (!before || !after)
            return [];
        const previous = new Map();
        before.equipes.forEach(function (team) {
            team.membros.forEach(function (unit) { previous.set(unit.id, unit); });
        });
        return after.equipes.flatMap(function (team) {
            return team.membros.filter(function (unit) {
                const oldUnit = previous.get(unit.id);
                return !!oldUnit && unit.vida < oldUnit.vida;
            });
        });
    }
    async function animateCombatChanges(before, after) {
        const board = document.getElementById("battle-board");
        if (!(board instanceof HTMLElement))
            return;
        const changed = changedCombatants(before, after);
        const tasks = changed.map(function (unit) {
            const element = Array.from(board.querySelectorAll("[data-battle-unit]"))
                .find(function (node) { return node.getAttribute("data-battle-unit") === unit.id; });
            const sprite = element && element.querySelector(".hero-sprite, .enemy-sprite");
            if (!sprite)
                return Promise.resolve();
            return unit.estaVivo ? window.EldrathCombatAnimations.playHit(sprite) : window.EldrathCombatAnimations.playDeath(sprite);
        });
        await Promise.all(tasks);
    }
    async function animateBattleActor(actorId, targetId, actionName, targetIds) {
        const battleState = state.battleState;
        if (!battleState || !actorId)
            return;
        const units = battleState.equipes.flatMap(function (team) { return team.membros; });
        const actor = units.find(function (unit) { return unit.id === actorId; });
        if (!actor)
            return;
        const hero = DATA.characters.find(function (item) { return normalizeName(item.name) === normalizeName(actor.tipo); });
        const target = units.find(function (unit) { return unit.id === targetId; }) || null;
        if (hero) {
            await runAnimation(hero.id, false, actor.id, target ? target.id : undefined, actionName);
            return;
        }
        const board = document.getElementById("battle-board");
        if (!(board instanceof HTMLElement))
            return;
        const nodes = Array.from(board.querySelectorAll("[data-battle-unit]"));
        const sourceUnit = nodes.find(function (node) { return node.getAttribute("data-battle-unit") === actor.id; });
        const targetUnit = target && nodes.find(function (node) { return node.getAttribute("data-battle-unit") === target.id; });
        const source = sourceUnit && sourceUnit.querySelector(".hero-sprite, .enemy-sprite");
        const targetSprite = targetUnit && targetUnit.querySelector(".hero-sprite, .enemy-sprite");
        const areaSprites = (targetIds || []).flatMap(function (id) {
            const node = nodes.find(function (item) { return item.getAttribute("data-battle-unit") === id; });
            const sprite = node && node.querySelector(".hero-sprite, .enemy-sprite");
            return sprite ? [sprite] : [];
        });
        const enemy = DATA.enemies.find(function (item) {
            return normalizeName(item.name) === normalizeName(actor.tipo) || normalizeName(item.name) === normalizeName(actor.nome) ||
                (normalizeName(actor.tipo) === "chefe da raid" && item.id === "eldrath");
        });
        if (source && targetSprite && enemy)
            await window.EldrathCombatAnimations.playEnemy(source, targetSprite, enemy, areaSprites.length > 1 ? areaSprites : undefined);
    }
    function battleIsPaused(battleState) {
        return !battleState || battleState.aguardandoJogador || !!battleState.resultado || !!battleState.estagioPendente;
    }
    async function advanceMachineTurns() {
        const runtime = window.EldrathGameRuntime;
        if (!runtime)
            return;
        state.battleBusy = true;
        render();
        try {
            while (!battleIsPaused(state.battleState)) {
                const actor = currentActor();
                const fallbackTarget = defaultOpponent(actor);
                const actorId = actor && actor.unit.id;
                const before = state.battleState;
                state.battleState = runtime.advanceAI();
                const performed = state.battleState.ultimaAcao && state.battleState.ultimaAcao.atorId === actorId ? state.battleState.ultimaAcao : null;
                const changes = changedCombatants(before, state.battleState);
                const hitTarget = changes.find(function (unit) { return unit.id !== actorId; });
                const targetIds = performed && performed.alvosIds.length ? performed.alvosIds :
                    [(hitTarget && hitTarget.id) || (fallbackTarget && fallbackTarget.id) || ""].filter(Boolean);
                // A ação já foi resolvida pelo motor; a arena ainda mostra o estado anterior,
                // então a animação toca antes do dano e das barras de vida serem atualizados.
                if (actorId)
                    await animateBattleActor(actorId, targetIds[0] || null, performed ? performed.habilidadeNome : undefined, targetIds);
                await animateCombatChanges(before, state.battleState);
                render();
                await new Promise(function (resolve) { window.setTimeout(resolve, 230); });
            }
        }
        catch (error) {
            state.battleError = error instanceof Error ? error.message : String(error);
        }
        state.battleBusy = false;
        render();
    }
    async function advanceStage() {
        const runtime = window.EldrathGameRuntime;
        if (!runtime || state.battleBusy || !state.battleState || !state.battleState.estagioPendente)
            return;
        try {
            state.battleError = "";
            state.outcomeHidden = false;
            state.battleState = runtime.advanceStage();
        }
        catch (error) {
            state.battleError = error instanceof Error ? error.message : String(error);
        }
        render();
        if (state.battleState && !battleIsPaused(state.battleState))
            await advanceMachineTurns();
    }
    function restartWithNewCampaign(startNow) {
        if (!state.profileId || state.battleBusy)
            return;
        try {
            const campaign = window.EldrathGameRuntime.createCampaign(state.profileId);
            state.campaignId = campaign.id;
            state.resumeCampaign = false;
            state.message = "";
            state.outcomeHidden = false;
            state.battleState = null;
            if (startNow && isTeamValid() && currentMap()) {
                beginBattle();
                return;
            }
            state.screen = "characters";
        }
        catch (error) {
            state.battleError = error instanceof Error ? error.message : String(error);
        }
        render();
    }
    async function executeBattleAction(skillName) {
        if (!skillName || state.battleBusy || !window.EldrathGameRuntime || !state.battleState)
            return;
        const runtime = window.EldrathGameRuntime;
        const actor = currentActor();
        const action = runtime.getActions().find(function (item) { return item.nome === skillName; });
        if (!actor || !action || !action.disponivel)
            return;
        const selector = Array.from(flow.querySelectorAll("[data-target-for]"))
            .find(function (node) { return node.getAttribute("data-target-for") === skillName; });
        const targetId = selector ? selector.value : null;
        state.battleBusy = true;
        state.battleError = "";
        render();
        try {
            const chosenTarget = (action.alvosValidos || []).find(function (target) { return target.id === targetId; });
            const before = state.battleState;
            await animateBattleActor(actor.unit.id, chosenTarget ? chosenTarget.id : null, skillName);
            state.battleState = runtime.execute(skillName, targetId);
            await animateCombatChanges(before, state.battleState);
            render();
            if (!battleIsPaused(state.battleState)) {
                await advanceMachineTurns();
                return;
            }
        }
        catch (error) {
            state.battleError = error instanceof Error ? error.message : String(error);
        }
        state.battleBusy = false;
        render();
    }
    async function runTeamAnimations() {
        const heroes = selectedHeroes();
        for (let i = 0; i < heroes.length; i += 1) {
            const root = document.getElementById("battle-board");
            const unit = root instanceof HTMLElement && Array.from(root.querySelectorAll("[data-battle-unit]"))
                .find(function (node) { return node.querySelector("[data-hero-sprite='" + heroes[i].id + "']"); });
            const opponent = root instanceof HTMLElement ? root.querySelector(".flow-battle-unit.enemy .hero-sprite, .flow-battle-unit.enemy .enemy-sprite") : null;
            const opponentUnit = opponent?.closest("[data-battle-unit]");
            if (unit && opponentUnit)
                await runAnimation(heroes[i].id, false, unit.getAttribute("data-battle-unit") || undefined, opponentUnit.getAttribute("data-battle-unit") || undefined);
        }
    }
    flow.addEventListener("input", function (event) {
        const input = event.target;
        if (!(input instanceof HTMLInputElement) || !input.matches("[data-music-volume]"))
            return;
        trilhas_js_1.trilhaSonora.volume = Number(input.value) / 100;
        atualizarControlesDeMusica();
    });
    flow.addEventListener("click", function (event) {
        const musicButton = event.target?.closest("[data-music-toggle]");
        if (musicButton) {
            trilhas_js_1.trilhaSonora.alternarMudo();
            atualizarControlesDeMusica();
            return;
        }
        const button = event.target?.closest("[data-action]");
        if (!button)
            return;
        const action = button.getAttribute("data-action");
        const id = button.getAttribute("data-id");
        if (action === "back") {
            goBack();
            return;
        }
        if (action === "back-menu") {
            state.screen = state.profileId ? "campaigns" : "profiles";
            render();
            return;
        }
        if (action === "back-preparation") {
            state.screen = "preparation";
            render();
            return;
        }
        if (action === "outcome-toggle") {
            state.outcomeHidden = !state.outcomeHidden;
            render();
            return;
        }
        if (action === "outcome-advance-stage") {
            void advanceStage();
            return;
        }
        if (action === "outcome-retry") {
            restartWithNewCampaign(true);
            return;
        }
        if (action === "outcome-change-team") {
            restartWithNewCampaign(false);
            return;
        }
        if (action === "battle-command" && (id === "attack" || id === "actions")) {
            state.battleCommand = id;
            render();
            return;
        }
        if (action === "open-profile" && id) {
            try {
                const profile = window.EldrathGameRuntime.getSaveProfile(id);
                state.profileId = profile.id;
                state.message = "";
                state.screen = "campaigns";
            }
            catch (error) {
                state.message = error instanceof Error ? error.message : String(error);
                state.screen = "profiles";
            }
            render();
            return;
        }
        if (action === "new-profile") {
            state.message = "";
            state.screen = "new-profile";
            render();
            return;
        }
        if (action === "create-campaign" && id) {
            try {
                const campaign = window.EldrathGameRuntime.createCampaign(id);
                state.profileId = id;
                state.campaignId = campaign.id;
                state.modeId = null;
                state.mapId = null;
                state.selectedHeroIds = [];
                state.resumeCampaign = false;
                state.message = "";
                state.screen = "modes";
            }
            catch (error) {
                state.message = error instanceof Error ? error.message : String(error);
                state.screen = "campaigns";
            }
            render();
            return;
        }
        if (action === "continue-campaign") {
            continueCampaign(id);
            return;
        }
        if (action === "export-save") {
            exportProfileSave(id);
            return;
        }
        if (action === "trigger-import") {
            flow.querySelector("#save-import-file")?.click();
            return;
        }
        if (action === "select-mode" && isModeId(id)) {
            state.modeId = id;
            state.mapId = null;
            state.selectedHeroIds = [];
            state.resumeCampaign = false;
            state.focusedHeroId = "guerreiro";
            state.screen = "maps";
            render();
            return;
        }
        if (action === "select-map" && isMapId(id)) {
            const map = DATA.maps[id];
            if (map && map.available) {
                state.mapId = id;
                state.message = "";
                render();
            }
            return;
        }
        if (action === "continue-maps") {
            const map = currentMap();
            if (map && map.available) {
                state.screen = "characters";
                render();
            }
            return;
        }
        if (action === "inspect-hero" && isCharacterId(id)) {
            state.focusedHeroId = id;
            render();
            return;
        }
        if (action === "toggle-hero" && isCharacterId(id)) {
            toggleHero(id);
            return;
        }
        if (action === "remove-hero" && isCharacterId(id)) {
            toggleHero(id);
            return;
        }
        if (action === "continue-characters") {
            if (isTeamValid()) {
                state.screen = "preparation";
                render();
            }
            return;
        }
        if (action === "play-preview" && isCharacterId(id)) {
            void runAnimation(id, true);
            return;
        }
        if (action === "start-battle") {
            beginBattle();
            return;
        }
        if (action === "execute-battle-action") {
            void executeBattleAction(button.getAttribute("data-skill"));
            return;
        }
        if (action === "play-team") {
            void runTeamAnimations();
        }
    });
    window.addEventListener("eldrath:music:state", atualizarControlesDeMusica);
    window.addEventListener("eldrath:battle:started", function (event) {
        const battleState = event.detail.state;
        state.battleState = battleState;
        state.battleError = "";
        render();
        if (!battleIsPaused(battleState))
            void advanceMachineTurns();
    });
    window.addEventListener("eldrath:battle:error", function (event) {
        state.battleError = event.detail.message || "Não foi possível iniciar a batalha.";
        state.battleBusy = false;
        render();
    });
    window.addEventListener("eldrath:save:error", function (event) {
        state.saveError = event.detail.message || "O progresso não foi salvo.";
        render();
    });
    window.addEventListener("resize", scheduleBattleUnitLayout);
    document.addEventListener("click", function (event) {
        const target = event.target;
        const play = target instanceof Element ? target.closest("#btnPlay") : null;
        if (!play)
            return;
        event.preventDefault();
        event.stopImmediatePropagation();
        state.message = "";
        state.screen = "profiles";
        render();
    }, true);
    window.EldrathNavigation = {
        getState: function () {
            return { screen: state.screen, modeId: state.modeId, mapId: state.mapId, selectedHeroIds: state.selectedHeroIds.slice(), battleState: state.battleState };
        },
        getBattleConfig: buildBattleConfig,
        openModes: function () { state.screen = "modes"; render(); }
    };
}());

    },
    'ui/app.js': function (module, exports, require) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("../data/game-data.js");
require("./main-scene.js");
require("./game-engine.js");
require("./combat-animations.js");
require("./navigation.js");

    }
  };
  const cache = Object.create(null);
  function resolveModule(from, request) {
    const parts = request.startsWith(".") ? from.split("/").slice(0, -1) : [];
    for (const segment of request.split("/")) {
      if (!segment || segment === ".") continue;
      if (segment === "..") parts.pop();
      else parts.push(segment);
    }
    const resolved = parts.join("/");
    return resolved.endsWith(".js") ? resolved : resolved + ".js";
  }
  function load(id, from) {
    const key = from ? resolveModule(from, id) : id;
    if (cache[key]) return cache[key].exports;
    const factory = factories[key];
    if (!factory) throw new Error("Módulo TypeScript compilado não encontrado: " + key);
    const module = { exports: {} };
    cache[key] = module;
    factory(module, module.exports, function (request) { return load(request, key); });
    return module.exports;
  }
  load("ui/app.js");
}());

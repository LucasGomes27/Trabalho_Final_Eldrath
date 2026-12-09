// Batalha: turnos, equipes, log e modos de jogo.
import { REGRAS, CLASSES, type ClasseHeroi, type Papel, MASMORRA, PROGRESSAO } from './balanceamento.js';
import { AcaoInvalidaError, BatalhaInvalidaError } from './excecoes.js';
import type { Habilidade } from './habilidades.js';
import type { EstrategiaCombate } from './ia.js';
import { type Jogador, type Personagem, type Inimigo, AranhaVenenosa, Esqueleto, GolemDePedra, GuardiaoCaido, ChefeDaRaid } from './personagens.js';
import { type Cenario, ArenaNeutra, CovilDeBrasas, CriptaSombria } from './cenarios.js';

// Uma ação escolhida para o turno: qual habilidade e em quem.
export interface Acao {
    habilidade:Habilidade;
    // Alvo escolhido; null quando a habilidade não exige alvo.
    alvo:Jogador | null;
}

// O que um combatente, uma habilidade ou um efeito pode saber da luta em andamento.
export interface ContextoDeCombate {
    // Ambiente do modo, que ajusta durações e dano.
    readonly cenario:Cenario;
    // Registro onde tudo que acontece é anotado.
    readonly registro:RegistroDeCombate;
    // Rodada atual, começando em 1.
    readonly rodada:number;
    // Quem está agindo agora, ou null entre turnos.
    readonly combatenteDaVez:Jogador | null;

    // Aliados vivos do combatente, incluindo ele mesmo.
    aliadosDe(combatente:Jogador):Jogador[];

    // Inimigos vivos do combatente.
    inimigosDe(combatente:Jogador):Jogador[];

    // Avisa os inimigos do curador que ele curou, para gerar ameaça.
    notificarCura(curador:Jogador, quantidade:number):void;
}

// Um lado da batalha: seus membros e quem os controla.
export class Equipe {
    private readonly _nome:string;
    private readonly _membros:Jogador[];
    private readonly _estrategia:EstrategiaCombate | null;

    // Cria a equipe.
    constructor(nome:string, membros:Jogador[], estrategia:EstrategiaCombate | null = null) {
        this._nome = nome;
        this._membros = [...membros];
        this._estrategia = estrategia;
    }

    // Nome exibido do lado.
    public get nome():string {
        return this._nome;
    }

    // Todos os membros, vivos ou não, na ordem de cadastro.
    public get membros():readonly Jogador[] {
        return this._membros;
    }

    // Membros ainda de pé.
    public get vivos():Jogador[] {
        return this._membros.filter((membro) => membro.estaVivo());
    }

    // Se todos caíram.
    public get foiDerrotada():boolean {
        return this.vivos.length === 0;
    }

    // Se o combatente pertence a esta equipe.
    public contem(combatente:Jogador):boolean {
        return this._membros.includes(combatente);
    }

    // Posição de cadastro do membro, usada no desempate da iniciativa.
    public posicaoDe(combatente:Jogador):number {
        return this._membros.indexOf(combatente);
    }

    // Estratégia que decide pelo membro, ou null se o jogador controla.
    public estrategiaDe(combatente:Jogador):EstrategiaCombate | null {
        return this._estrategia ?? combatente.estrategiaPropria();
    }
}

// Resultado de uma luta.
export interface ResultadoLuta {
    vencedora:Equipe | null;
    motivo:string;
}

// Regras de fim de luta, fornecidas pelo modo de batalha.
export interface RegrasDeFimDeLuta {
    limiteDeRodadas:number;
    // Diz se alguém venceu agora; null se a luta continua.
    avaliarVitoria(equipeA:Equipe, equipeB:Equipe):ResultadoLuta | null;
    // Resultado quando o limite de rodadas é atingido.
    resultadoNoLimite(equipeA:Equipe, equipeB:Equipe):ResultadoLuta;
}

// Última ação executada no motor, usada pela interface para sincronizar animações.
export interface RegistroDeAcao {
    atorId:string;
    habilidadeNome:string;
    tipoAlvo:Habilidade['tipoAlvo'];
    alvoId:string | null;
    alvosIds:string[];
}

// Controla os turnos de uma luta, passo a passo, como no PDF de ciclo de turno.
export class MotorDeTurnos implements ContextoDeCombate {
    private readonly _equipeA:Equipe;
    private readonly _equipeB:Equipe;
    private readonly _cenario:Cenario;
    private readonly _registro:RegistroDeCombate;
    private readonly _regras:RegrasDeFimDeLuta;
    private readonly _aoTerminar:(resultado:ResultadoLuta) => void;
    private _rodada = 0;
    private _filaDaRodada:Jogador[] = [];
    private _indiceNaFila = -1;
    private _combatenteDaVez:Jogador | null = null;
    private _resultado:ResultadoLuta | null = null;
    private _ultimaAcao:RegistroDeAcao | null = null;

    // Cria o motor de uma luta.
    constructor(
        equipeA:Equipe,
        equipeB:Equipe,
        cenario:Cenario,
        registro:RegistroDeCombate,
        regras:RegrasDeFimDeLuta,
        aoTerminar:(resultado:ResultadoLuta) => void,
    ) {
        this._equipeA = equipeA;
        this._equipeB = equipeB;
        this._cenario = cenario;
        this._registro = registro;
        this._regras = regras;
        this._aoTerminar = aoTerminar;
    }

    // Ambiente da luta.
    public get cenario():Cenario {
        return this._cenario;
    }

    // Registro de combate.
    public get registro():RegistroDeCombate {
        return this._registro;
    }

    // Rodada atual.
    public get rodada():number {
        return this._rodada;
    }

    // Quem age agora, ou null se a luta acabou.
    public get combatenteDaVez():Jogador | null {
        return this._combatenteDaVez;
    }

    // Os dois lados, A primeiro.
    public get equipes():readonly [Equipe, Equipe] {
        return [this._equipeA, this._equipeB];
    }

    // Ordem da rodada atual (inclui quem já caiu, para a fila de turnos).
    public get filaDaRodada():readonly Jogador[] {
        return this._filaDaRodada;
    }

    // Resultado, quando a luta termina.
    public get resultado():ResultadoLuta | null {
        return this._resultado;
    }

    // Última ação executada nesta luta.
    public get ultimaAcao():RegistroDeAcao | null {
        return this._ultimaAcao ? { ...this._ultimaAcao, alvosIds: [...this._ultimaAcao.alvosIds] } : null;
    }

    // Se o combatente da vez espera uma decisão do jogador.
    public get aguardandoJogador():boolean {
        return this._combatenteDaVez !== null && this.estrategiaDaVez() === null;
    }

    // Começa a luta: monta a rodada 1 e prepara o primeiro turno.
    public iniciar():void {
        this.iniciarRodada();
        this.prepararProximoTurno();
    }

    // Aliados vivos, incluindo o próprio combatente.
    public aliadosDe(combatente:Jogador):Jogador[] {
        return this.equipeDe(combatente).vivos;
    }

    // Inimigos vivos.
    public inimigosDe(combatente:Jogador):Jogador[] {
        return this.equipeAdversaria(combatente).vivos;
    }

    // Repassa a cura aos adversários do curador, que ganham ameaça.
    public notificarCura(curador:Jogador, quantidade:number):void {
        this.inimigosDe(curador).forEach((inimigo) => inimigo.perceberCura(curador, quantidade));
    }

    // Passo 5: executa a ação do combatente da vez e avança para o próximo turno.
    public executarAcao(acao:Acao):void {
        const ator = this._combatenteDaVez;
        if (!ator || this._resultado) throw new AcaoInvalidaError('a luta já terminou.');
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

    private capturarAlvosDaAcao(ator:Jogador, acao:Acao):string[] {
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
    public avancarTurnoIA():void {
        const ator = this._combatenteDaVez;
        const estrategia = this.estrategiaDaVez();
        if (!ator || !estrategia) throw new AcaoInvalidaError('é a vez do jogador, não da máquina.');
        this.executarAcao(estrategia.decidir(ator, this));
    }

    // Equipe a que o combatente pertence.
    public equipeDe(combatente:Jogador):Equipe {
        return this._equipeA.contem(combatente) ? this._equipeA : this._equipeB;
    }

    // Estratégia de quem está na vez.
    private estrategiaDaVez():ReturnType<Equipe['estrategiaDe']> {
        if (!this._combatenteDaVez) return null;
        return this.equipeDe(this._combatenteDaVez).estrategiaDe(this._combatenteDaVez);
    }

    // Lado adversário do combatente.
    private equipeAdversaria(combatente:Jogador):Equipe {
        return this._equipeA.contem(combatente) ? this._equipeB : this._equipeA;
    }

    // Começa uma rodada, dispara o evento do ambiente e ordena os vivos pela iniciativa.
    private iniciarRodada():void {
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
        if (this._resultado) return;
        const vivos = [...this._equipeA.vivos, ...this._equipeB.vivos];
        this._filaDaRodada = vivos.sort((a, b) => this.compararIniciativa(a, b));
    }

    // Iniciativa do combatente nesta rodada, já ajustada pelo ambiente.
    private iniciativaNaRodada(combatente:Jogador):number {
        return this._cenario.ajustarIniciativa(combatente, combatente.iniciativa(this._rodada), this._rodada);
    }

    // Comparação da ordem: maior iniciativa, depois lado A, depois ordem de cadastro.
    private compararIniciativa(a:Jogador, b:Jogador):number {
        const porIniciativa = this.iniciativaNaRodada(b) - this.iniciativaNaRodada(a);
        if (porIniciativa !== 0) return porIniciativa;
        const ladoA = Number(this._equipeA.contem(b)) - Number(this._equipeA.contem(a));
        if (ladoA !== 0) return ladoA;
        return this.equipeDe(a).posicaoDe(a) - this.equipeDe(b).posicaoDe(b);
    }

    // Avança pela fila até achar alguém que precise decidir uma ação.
    private prepararProximoTurno():void {
        this._combatenteDaVez = null;
        while (!this._resultado) {
            this._indiceNaFila += 1;
            if (this._indiceNaFila >= this._filaDaRodada.length) {
                this.iniciarRodada();
                continue;
            }
            const ator = this._filaDaRodada[this._indiceNaFila];
            if (!ator.estaVivo()) continue;
            this._combatenteDaVez = ator;
            this._registro.registrar('turno', `Vez de ${ator.nome}.`);
            ator.reduzirRecargas();
            ator.efeitos.aoIniciarTurno(this);
            if (!ator.estaVivo()) {
                this.verificarFim();
                continue;
            }
            this.verificarFim();
            if (this._resultado) return;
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
    private finalizarTurno(ator:Jogador):void {
        ator.efeitos.aoFinalizarTurno(this);
        ator.aoFimDoTurno(this);
        this.verificarFim();
    }

    // Pergunta ao modo se alguém venceu.
    private verificarFim():void {
        if (this._resultado) return;
        const resultado = this._regras.avaliarVitoria(this._equipeA, this._equipeB);
        if (resultado) this.encerrar(resultado);
    }

    // Fecha a luta e avisa o modo.
    private encerrar(resultado:ResultadoLuta):void {
        this._resultado = resultado;
        this._combatenteDaVez = null;
        this._registro.registrar('resultado', resultado.motivo);
        this._aoTerminar(resultado);
    }
}

// Categorias de evento, para a tela escolher ícone e cor de cada linha do log.
export type TipoDeEvento = 'rodada' | 'turno' | 'acao' | 'dano' | 'cura' | 'efeito' | 'aviso' | 'derrota' | 'resultado';

// Uma linha do registro de combate.
export interface EventoDeCombate {
    tipo:TipoDeEvento;
    mensagem:string;
    rodada:number;
}

// Função chamada a cada evento novo.
export type OuvinteDeEventos = (evento:EventoDeCombate) => void;

// Log da batalha: guarda os eventos e avisa quem estiver ouvindo.
export class RegistroDeCombate {
    private readonly _eventos:EventoDeCombate[] = [];
    private readonly _ouvintes:OuvinteDeEventos[] = [];
    private _rodada = 0;

    // Todos os eventos registrados até agora, do mais antigo ao mais novo.
    public get eventos():readonly EventoDeCombate[] {
        return this._eventos;
    }

    // Atualiza a rodada carimbada nos próximos eventos.
    public definirRodada(rodada:number):void {
        this._rodada = rodada;
    }

    // Registra um evento e repassa para todos os ouvintes.
    public registrar(tipo:TipoDeEvento, mensagem:string):void {
        const evento:EventoDeCombate = { tipo, mensagem, rodada: this._rodada };
        this._eventos.push(evento);
        this._ouvintes.forEach((ouvinte) => ouvinte(evento));
    }

    // Passa a ouvir os eventos novos.
    public assinar(ouvinte:OuvinteDeEventos):() => void {
        this._ouvintes.push(ouvinte);
        return () => {
            const indice = this._ouvintes.indexOf(ouvinte);
            if (indice >= 0) this._ouvintes.splice(indice, 1);
        };
    }
}

// Resumo de várias batalhas automáticas, para calibrar o balanceamento.
export interface RelatorioDeSimulacao {
    partidas:number;
    vitoriasDoLadoA:number;
    vitoriasDoLadoB:number;
    empates:number;
    mediaDeRodadas:number;
}

// Batalha automática: o sistema decide as ações de todos os combatentes.
export class BatalhaAutomatica {
    private readonly _criarModo:() => ModoBatalha;

    // Recebe a função que monta cada partida.
    constructor(criarModo:() => ModoBatalha) {
        this._criarModo = criarModo;
    }

    // Avança todos os turnos de um modo já iniciado até a partida acabar.
    public static executarAteOFim(modo:ModoBatalha):void {
        while (!modo.terminou) modo.motor.avancarTurnoIA();
    }

    // Executa uma partida completa e devolve o modo, para consultar resultado e registro.
    public executar():ModoBatalha {
        const modo = this._criarModo();
        modo.iniciar();
        BatalhaAutomatica.executarAteOFim(modo);
        return modo;
    }

    // Executa várias partidas e resume os resultados.
    public simular(partidas:number):RelatorioDeSimulacao {
        const relatorio:RelatorioDeSimulacao = { partidas, vitoriasDoLadoA: 0, vitoriasDoLadoB: 0, empates: 0, mediaDeRodadas: 0 };
        let somaDeRodadas = 0;
        for (let i = 0; i < partidas; i++) {
            const modo = this.executar();
            const resultado = modo.resultadoFinal;
            const [ladoA] = modo.motor.equipes;
            if (!resultado?.vencedora) relatorio.empates += 1;
            else if (resultado.vencedora === ladoA) relatorio.vitoriasDoLadoA += 1;
            else relatorio.vitoriasDoLadoB += 1;
            somaDeRodadas += modo.motor.rodada;
        }
        relatorio.mediaDeRodadas = somaDeRodadas / partidas;
        return relatorio;
    }
}

// Base abstrata dos modos de batalha.
export abstract class ModoBatalha {
    private readonly _cenario:Cenario;
    private readonly _registro:RegistroDeCombate;
    private _motor:MotorDeTurnos | null = null;
    private _resultadoFinal:ResultadoLuta | null = null;

    // Cria o modo com ambiente e registro.
    protected constructor(cenario:Cenario, registro:RegistroDeCombate) {
        this._cenario = cenario;
        this._registro = registro;
    }

    // Nome do modo exibido na tela.
    public abstract get nome():string;

    // Ambiente do modo.
    public get cenario():Cenario {
        return this._cenario;
    }

    // Registro de combate da partida.
    public get registro():RegistroDeCombate {
        return this._registro;
    }

    // Motor da luta em andamento.
    public get motor():MotorDeTurnos {
        if (!this._motor) throw new AcaoInvalidaError('a batalha ainda não começou.');
        return this._motor;
    }

    // Resultado da partida inteira, quando ela acaba.
    public get resultadoFinal():ResultadoLuta | null {
        return this._resultadoFinal;
    }

    // Se a partida acabou.
    public get terminou():boolean {
        return this._resultadoFinal !== null;
    }

    // Valida os participantes e começa a primeira luta.
    public iniciar():void {
        this.validarParticipantes();
        this._registro.registrar('aviso', `${this.nome} em ${this._cenario.nome}: ${this._cenario.descricao}`);
        this.iniciarLuta(...this.montarPrimeiraLuta());
    }

    // Regra de vitória padrão: vence quem ainda tem alguém de pé; se os dois lados caem juntos, é empate.
    public condicaoDeVitoria(equipeA:Equipe, equipeB:Equipe):ResultadoLuta | null {
        if (equipeA.foiDerrotada && equipeB.foiDerrotada) return { vencedora: null, motivo: 'Empate: os dois lados caíram.' };
        if (equipeB.foiDerrotada) return { vencedora: equipeA, motivo: `${equipeA.nome} venceu!` };
        if (equipeA.foiDerrotada) return { vencedora: equipeB, motivo: `${equipeB.nome} venceu!` };
        return null;
    }

    // Confere as regras de montagem do modo.
    protected abstract validarParticipantes():void;

    // As duas equipes da primeira luta (heróis primeiro).
    protected abstract montarPrimeiraLuta():[Equipe, Equipe];

    // Resultado quando a luta passa do limite de rodadas.
    protected abstract resultadoNoLimiteDeRodadas(equipeA:Equipe, equipeB:Equipe):ResultadoLuta;

    // O que fazer quando uma luta termina.
    protected aoTerminarLuta(resultado:ResultadoLuta):void {
        this.encerrar(resultado);
    }

    // Cria o motor de uma luta e a inicia.
    protected iniciarLuta(equipeA:Equipe, equipeB:Equipe):void {
        this._motor = new MotorDeTurnos(
            equipeA,
            equipeB,
            this._cenario,
            this._registro,
            {
                limiteDeRodadas: REGRAS.limiteDeRodadas,
                avaliarVitoria: (a, b) => this.condicaoDeVitoria(a, b),
                resultadoNoLimite: (a, b) => this.resultadoNoLimiteDeRodadas(a, b),
            },
            (resultado) => this.aoTerminarLuta(resultado),
        );
        this._motor.iniciar();
    }

    // Fecha a partida com o resultado final.
    protected encerrar(resultado:ResultadoLuta):void {
        this._resultadoFinal = resultado;
    }
}

// Duelo: dois heróis, um contra o outro, na Arena de Areia Negra.
export class Duelo extends ModoBatalha {
    private readonly _desafiante:Personagem;
    private readonly _desafiado:Personagem;
    private readonly _iaDesafiante:EstrategiaCombate | null;
    private readonly _iaDesafiado:EstrategiaCombate | null;

    // Cria o duelo entre dois heróis.
    constructor(
        desafiante:Personagem,
        desafiado:Personagem,
        registro:RegistroDeCombate,
        iaDesafiado:EstrategiaCombate | null = null,
        iaDesafiante:EstrategiaCombate | null = null,
    ) {
        super(new ArenaNeutra(), registro);
        this._desafiante = desafiante;
        this._desafiado = desafiado;
        this._iaDesafiado = iaDesafiado;
        this._iaDesafiante = iaDesafiante;
    }

    // Nome do modo.
    public get nome():string {
        return 'Duelo';
    }

    // O mesmo personagem não pode estar nos dois lados.
    protected validarParticipantes():void {
        if (this._desafiante.id === this._desafiado.id || this._desafiante === this._desafiado) {
            throw new BatalhaInvalidaError('o mesmo personagem não pode lutar dos dois lados do duelo.');
        }
    }

    // Um herói de cada lado.
    protected montarPrimeiraLuta():[Equipe, Equipe] {
        return [
            new Equipe(this._desafiante.nome, [this._desafiante], this._iaDesafiante),
            new Equipe(this._desafiado.nome, [this._desafiado], this._iaDesafiado),
        ];
    }

    // No Duelo, o limite de rodadas dá empate.
    protected resultadoNoLimiteDeRodadas():ResultadoLuta {
        return { vencedora: null, motivo: 'Empate: limite de rodadas atingido.' };
    }
}

// Exigência de composição de equipe.
export interface RegrasDeComposicao {
    quantidade:number;
    // Quantos de cada papel são obrigatórios.
    papeis:Partial<Record<Papel, number>>;
    // Classes obrigatórias.
    classesObrigatorias:ClasseHeroi[];
    // Se a equipe não pode repetir uma classe.
    classesDistintas:boolean;
}

export type ModoComposicao = 'duelo' | 'raid' | 'masmorra';

export interface ResultadoValidacaoComposicao {
    valid:boolean;
    message:string;
}

// Fonte única das regras de composição, usada pelo motor e pela tela de seleção.
export const REGRAS_DE_COMPOSICAO:Record<ModoComposicao, RegrasDeComposicao> = {
    duelo: { quantidade: 2, papeis: {}, classesObrigatorias: [], classesDistintas: false },
    raid: { quantidade: 4, papeis: { tanque: 1, dano: 2 }, classesObrigatorias: ['Curandeiro'], classesDistintas: true },
    masmorra: { quantidade: 2, papeis: {}, classesObrigatorias: [], classesDistintas: true },
};

const NOME_MODO:Record<ModoComposicao, string> = {
    duelo: 'Duelo',
    raid: 'Raid',
    masmorra: 'Masmorra',
};

function nomeDoPapel(papel:Papel):string {
    return { tanque: 'tanque', suporte: 'suporte', dano: 'dano' }[papel];
}

function avaliarComposicao(nome:string, classes:readonly ClasseHeroi[], regras:RegrasDeComposicao):ResultadoValidacaoComposicao {
    if (classes.length !== regras.quantidade) {
        return { valid: false, message: `${nome} precisa de ${regras.quantidade} heróis (você escolheu ${classes.length}).` };
    }
    if (regras.classesDistintas && new Set(classes).size !== classes.length) {
        return { valid: false, message: `${nome} não aceita classes repetidas.` };
    }
    const faltando:string[] = [];
    for (const [papel, minimo] of Object.entries(regras.papeis) as [Papel, number][]) {
        const quantos = classes.filter((classe) => CLASSES[classe].papel === papel).length;
        if (quantos < minimo) faltando.push(`${minimo} de ${nomeDoPapel(papel)}`);
    }
    for (const classe of regras.classesObrigatorias) {
        if (!classes.includes(classe)) faltando.push(`um ${CLASSES[classe].nomeExibicao}`);
    }
    if (faltando.length > 0) return { valid: false, message: `falta ${faltando.join(', ')} na equipe.` };
    return { valid: true, message: nome === 'Raid' ? 'Composição válida para a Raid.' : 'Equipe válida para este modo.' };
}

export function validarComposicaoDeClasses(modo:ModoComposicao, classes:readonly ClasseHeroi[]):ResultadoValidacaoComposicao {
    return avaliarComposicao(NOME_MODO[modo], classes, REGRAS_DE_COMPOSICAO[modo]);
}

// Função chamada no fim do encontro com o XP que cada herói ganhou.
export type AoConcluirEncontro = (xpGanho:number, herois:readonly Personagem[]) => void;

// Base abstrata dos modos de heróis contra inimigos (Raid e Masmorra).
export abstract class Encontro extends ModoBatalha {
    private readonly _herois:Personagem[];
    private readonly _iaDosHerois:EstrategiaCombate | null;
    private readonly _aoConcluir:AoConcluirEncontro;
    private _concluido = false;
    private _xpGanhoConcedido = 0;

    // Cria o encontro com os heróis do jogador.
    protected constructor(
        herois:Personagem[],
        cenario:Cenario,
        registro:RegistroDeCombate,
        aoConcluir:AoConcluirEncontro,
        iaDosHerois:EstrategiaCombate | null,
    ) {
        super(cenario, registro);
        this._herois = [...herois];
        this._aoConcluir = aoConcluir;
        this._iaDosHerois = iaDosHerois;
    }

    // Heróis do encontro.
    public get herois():readonly Personagem[] {
        return this._herois;
    }

    // XP por herói creditado ao encerrar o encontro.
    public get xpGanhoConcedido():number {
        return this._xpGanhoConcedido;
    }

    // Se o encontro já entregou a recompensa final.
    public get recompensaCreditada():boolean {
        return this._concluido && this._xpGanhoConcedido > 0;
    }

    // Regras de composição do modo.
    protected abstract get regrasDeComposicao():RegrasDeComposicao;

    // Confere quantidade, classes repetidas, papéis e classes obrigatórias.
    protected validarParticipantes():void {
        const classes = this._herois.map((heroi) => heroi.classe);
        const resultado = avaliarComposicao(this.nome, classes, this.regrasDeComposicao);
        if (!resultado.valid) throw new BatalhaInvalidaError(resultado.message);
    }

    // Equipe dos heróis para uma luta.
    protected criarEquipeDosHerois():Equipe {
        return new Equipe('Heróis', this._herois, this._iaDosHerois);
    }

    // Equipe de inimigos para uma luta.
    protected criarEquipeDeInimigos(nome:string, inimigos:Inimigo[]):Equipe {
        return new Equipe(nome, inimigos);
    }

    // Passar do limite de rodadas é derrota dos heróis.
    protected resultadoNoLimiteDeRodadas(_herois:Equipe, inimigos:Equipe):ResultadoLuta {
        return { vencedora: inimigos, motivo: 'Derrota: os heróis não venceram dentro do limite de rodadas.' };
    }

    // Encerra a partida e entrega o XP uma única vez.
    protected concluir(resultado:ResultadoLuta, xpGanho:number):void {
        if (this._concluido) return;
        this._concluido = true;
        this._xpGanhoConcedido = xpGanho;
        this.encerrar(resultado);
        if (xpGanho > 0) this.registro.registrar('aviso', `Cada herói ganhou ${xpGanho} de XP.`);
        this._aoConcluir(xpGanho, this._herois);
    }

    // Se a equipe vencedora é a dos heróis.
    protected heroisVenceram(resultado:ResultadoLuta):boolean {
        return resultado.vencedora !== null && resultado.vencedora.membros.some((membro) => this._herois.includes(membro as Personagem));
    }

}

// Um estágio da Masmorra: nome e quem aparece.
interface Estagio {
    nome:string;
    criarInimigos():Inimigo[];
}

// Resultado intermediário ao concluir um estágio da Masmorra antes de avançar ao próximo.
export interface ResultadoDeEstagio {
    estagioConcluido:number;
    proximoEstagio:number;
    xpDoEstagio:number;
    xpAcumulado:number;
    motivo:string;
}

// Masmorra: 2 heróis enfrentam 3 estágios seguidos, o último com o chefe.
export class Masmorra extends Encontro {
    // Inimigos de cada estágio. A CALIBRAR.
    private static readonly ESTAGIOS:Estagio[] = [
        { nome: 'Estágio 1-1', criarInimigos: () => [new Esqueleto('esqueleto-1'), new AranhaVenenosa('aranha-1')] },
        { nome: 'Estágio 1-2', criarInimigos: () => [new Esqueleto('esqueleto-2'), new GolemDePedra('golem-1')] },
        { nome: 'Estágio 1-3 (chefe)', criarInimigos: () => [new GuardiaoCaido('guardiao')] },
    ];

    private _indiceDoEstagio:number;
    private _xpAcumulado:number;
    private readonly _pausarEntreEstagios:boolean;
    private _estagioPendente:ResultadoDeEstagio | null = null;

    // Cria a Masmorra.
    constructor(
        herois:Personagem[],
        registro:RegistroDeCombate,
        aoConcluir:AoConcluirEncontro,
        iaDosHerois:EstrategiaCombate | null = null,
        estagioInicial = 1,
        xpAcumulado = 0,
        pausarEntreEstagios = false,
    ) {
        super(herois, new CriptaSombria(), registro, aoConcluir, iaDosHerois);
        if (!Number.isInteger(estagioInicial) || estagioInicial < 1 || estagioInicial > Masmorra.ESTAGIOS.length) {
            throw new BatalhaInvalidaError('O estágio salvo da Masmorra é inválido.');
        }
        if (!Number.isFinite(xpAcumulado) || xpAcumulado < 0) throw new BatalhaInvalidaError('O XP salvo da Masmorra é inválido.');
        this._indiceDoEstagio = estagioInicial - 1;
        this._xpAcumulado = xpAcumulado;
        this._pausarEntreEstagios = pausarEntreEstagios;
    }

    // Nome do modo.
    public get nome():string {
        return 'Masmorra';
    }

    // Estágio atual, começando em 1.
    public get estagioAtual():number {
        return this._indiceDoEstagio + 1;
    }

    // Total de estágios.
    public get totalDeEstagios():number {
        return Masmorra.ESTAGIOS.length;
    }

    // XP acumulado até o momento nesta incursão da Masmorra.
    public get xpAcumulado():number {
        return this._xpAcumulado;
    }

    // Resultado do estágio recém-concluído aguardando o jogador avançar.
    public get estagioPendente():ResultadoDeEstagio | null {
        return this._estagioPendente ? { ...this._estagioPendente } : null;
    }

    // Avança ao próximo estágio após a pausa de vitória intermediária.
    public avancarParaProximoEstagio():void {
        if (!this._estagioPendente || this.terminou) {
            throw new AcaoInvalidaError('não há próximo estágio aguardando avanço.');
        }
        this._estagioPendente = null;
        this._indiceDoEstagio += 1;
        this.recuperarHerois();
        this.iniciarLuta(...this.montarEstagio());
    }

    // Dois heróis de classes distintas, sem papel ou classe obrigatórios.
    protected get regrasDeComposicao():RegrasDeComposicao {
        return REGRAS_DE_COMPOSICAO.masmorra;
    }

    // Heróis contra o primeiro estágio.
    protected montarPrimeiraLuta():[Equipe, Equipe] {
        return this.montarEstagio();
    }

    // Vitória avança de estágio; derrota ou último estágio encerram e entregam o XP.
    protected override aoTerminarLuta(resultado:ResultadoLuta):void {
        if (!this.heroisVenceram(resultado)) {
            this._estagioPendente = null;
            this.concluir({ vencedora: resultado.vencedora, motivo: `Derrota na Masmorra: ${resultado.motivo}` }, this._xpAcumulado);
            return;
        }
        const xpDoEstagio = PROGRESSAO.xpPorEstagioDaMasmorra[this._indiceDoEstagio];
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
    private montarEstagio():[Equipe, Equipe] {
        const estagio = Masmorra.ESTAGIOS[this._indiceDoEstagio];
        this.registro.registrar('aviso', `${estagio.nome} começa.`);
        return [this.criarEquipeDosHerois(), this.criarEquipeDeInimigos(estagio.nome, estagio.criarInimigos())];
    }

    // Recuperação entre estágios: vivos ganham 15%; caídos voltam com 25%.
    private recuperarHerois():void {
        for (const heroi of this.herois) {
            const fracao = heroi.estaVivo() ? MASMORRA.recuperacaoAoVencerEstagio : MASMORRA.vidaAoReviver;
            heroi.recuperarFracaoDaVida(fracao);
            heroi.prepararNovaLuta();
        }
        this.registro.registrar('cura', 'Os heróis se recuperam antes do próximo estágio.');
    }
}

// Raid: 4 heróis contra o Chefe da Raid.
export class Raid extends Encontro {
    // Cria a Raid.
    constructor(herois:Personagem[], registro:RegistroDeCombate, aoConcluir:AoConcluirEncontro, iaDosHerois:EstrategiaCombate | null = null) {
        super(herois, new CovilDeBrasas(), registro, aoConcluir, iaDosHerois);
    }

    // Nome do modo.
    public get nome():string {
        return 'Raid';
    }

    // 4 heróis: 1 tanque, 1 Curandeiro e 2 de dano.
    protected get regrasDeComposicao():RegrasDeComposicao {
        return REGRAS_DE_COMPOSICAO.raid;
    }

    // Heróis contra o chefe.
    protected montarPrimeiraLuta():[Equipe, Equipe] {
        return [this.criarEquipeDosHerois(), this.criarEquipeDeInimigos('Covil de Brasas', [new ChefeDaRaid('chefe-raid')])];
    }

    // Vitória dá XP; derrota não.
    protected override aoTerminarLuta(resultado:ResultadoLuta):void {
        this.concluir(resultado, this.heroisVenceram(resultado) ? PROGRESSAO.xpPorRaidVencida : 0);
    }
}

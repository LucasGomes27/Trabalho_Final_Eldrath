// Ambientes de batalha: a base Cenario, seus ganchos e cada ambiente do jogo.
import { AMBIENTES, type ClasseHeroi } from './balanceamento.js';
import type { NomeEfeito } from './efeitos.js';
import { type Jogador, Personagem, Chefe } from './personagens.js';
import type { ContextoDeCombate } from './batalha.js';

// Ambiente de um modo de batalha: cada gancho tem um padrão neutro e cada ambiente sobrescreve só o que muda.
export abstract class Cenario {
    private readonly _nome:string;
    private readonly _descricao:string;

    // Cria o ambiente com nome e descrição.
    protected constructor(nome:string, descricao:string) {
        this._nome = nome;
        this._descricao = descricao;
    }

    // Nome exibido na tela.
    public get nome():string {
        return this._nome;
    }

    // Regra do ambiente em uma linha.
    public get descricao():string {
        return this._descricao;
    }

    // Ajusta a duração de um efeito antes de ele ser guardado no alvo.
    public ajustarDuracao(_efeito:NomeEfeito, turnos:number):number {
        return turnos;
    }

    // Ajusta o dano do atacante depois do `calcularDano()` da classe.
    public ajustarDano(_atacante:Jogador, dano:number):number {
        return dano;
    }

    // Ajusta a iniciativa usada para ordenar a rodada.
    public ajustarIniciativa(_combatente:Jogador, iniciativa:number, _rodada:number):number {
        return iniciativa;
    }

    // Evento do ambiente no começo da rodada, antes do primeiro turno.
    public aoIniciarRodada(_combatentes:readonly Jogador[], _contexto:ContextoDeCombate):void {}

    // Aviso do ambiente para a faixa da tela, ou null se não há nada a avisar.
    public avisoAtual(_rodada:number):string | null {
        return null;
    }

    // Se a rodada é múltipla do intervalo (rodadas de evento do ambiente).
    protected static ehRodadaDeEvento(rodada:number, intervalo:number):boolean {
        return rodada > 0 && rodada % intervalo === 0;
    }
}

// Ambiente temático: um efeito dura mais e uma classe causa mais dano.
export abstract class CenarioTematico extends Cenario {
    private readonly _efeitoProlongado:NomeEfeito;
    private readonly _turnosExtras:number;
    private readonly _classeFavorecida:ClasseHeroi;
    private readonly _bonusDeDano:number;

    // Cria o ambiente com o efeito prolongado e a classe favorecida.
    protected constructor(
        nome:string,
        descricao:string,
        efeitoProlongado:NomeEfeito,
        turnosExtras:number,
        classeFavorecida:ClasseHeroi,
        bonusDeDano:number,
    ) {
        super(nome, descricao);
        this._efeitoProlongado = efeitoProlongado;
        this._turnosExtras = turnosExtras;
        this._classeFavorecida = classeFavorecida;
        this._bonusDeDano = bonusDeDano;
    }

    // O efeito do ambiente ganha turnos extras; os outros não mudam.
    public override ajustarDuracao(efeito:NomeEfeito, turnos:number):number {
        return efeito === this._efeitoProlongado ? turnos + this._turnosExtras : turnos;
    }

    // A classe favorecida causa dano extra.
    public override ajustarDano(atacante:Jogador, dano:number):number {
        return this.ehFavorecido(atacante) ? dano * (1 + this._bonusDeDano) : dano;
    }

    // Se o atacante é um herói da classe favorecida.
    private ehFavorecido(atacante:Jogador):boolean {
        return atacante instanceof Personagem && atacante.classe === this._classeFavorecida;
    }
}

// Ambiente do Duelo: nada muda.
export class ArenaNeutra extends Cenario {
    // Cria a Arena de Areia Negra.
    constructor() {
        super(AMBIENTES.arenaNeutra.nome, AMBIENTES.arenaNeutra.descricao);
    }
}

// Ambiente da Raid: erupções periódicas ferem todos; Queimadura dura mais e o Mago causa mais dano.
export class CovilDeBrasas extends CenarioTematico {
    // Cria o Covil de Brasas.
    constructor() {
        const dados = AMBIENTES.covilDeBrasas;
        super(dados.nome, dados.descricao, 'Queimadura', dados.turnosExtrasDeQueimadura, 'Mago', dados.bonusMago);
    }

    // Anuncia a erupção uma rodada antes e a dispara na rodada certa.
    public override aoIniciarRodada(combatentes:readonly Jogador[], contexto:ContextoDeCombate):void {
        if (CovilDeBrasas.haveraErupcao(contexto.rodada + 1)) {
            contexto.registro.registrar('aviso', 'O chão do Covil treme: uma erupção vem na próxima rodada!');
        }
        if (CovilDeBrasas.haveraErupcao(contexto.rodada)) this.entrarEmErupcao(combatentes, contexto);
    }

    // Faixa de aviso: erupção agora ou na próxima rodada.
    public override avisoAtual(rodada:number):string | null {
        const dano = AMBIENTES.covilDeBrasas.danoDaErupcao;
        if (CovilDeBrasas.haveraErupcao(rodada)) return `Erupção nesta rodada: ${dano} de dano em todos.`;
        if (CovilDeBrasas.haveraErupcao(rodada + 1)) return `Erupção na próxima rodada: ${dano} de dano em todos.`;
        return null;
    }

    // Se há erupção na rodada.
    private static haveraErupcao(rodada:number):boolean {
        return Cenario.ehRodadaDeEvento(rodada, AMBIENTES.covilDeBrasas.intervaloDaErupcao);
    }

    // Causa o dano em área da erupção em todos os combatentes vivos.
    private entrarEmErupcao(combatentes:readonly Jogador[], contexto:ContextoDeCombate):void {
        contexto.registro.registrar('aviso', 'Erupção! Brasas jorram do chão do Covil.');
        for (let combatente of combatentes) {
            if (combatente.estaVivo()) combatente.receberDano(AMBIENTES.covilDeBrasas.danoDaErupcao, null, contexto, 'area');
        }
    }
}

// Ambiente da Masmorra: nas rodadas de escuridão a ordem se inverte; Sangramento dura mais e o Assassino causa mais dano.
export class CriptaSombria extends CenarioTematico {
    // Cria a Cripta Sombria.
    constructor() {
        const dados = AMBIENTES.criptaSombria;
        super(dados.nome, dados.descricao, 'Sangramento', dados.turnosExtrasDeSangramento, 'Assassino', dados.bonusAssassino);
    }

    // Na escuridão a iniciativa se inverte (os mais lentos agem primeiro); o chefe, senhor da cripta, não é afetado.
    public override ajustarIniciativa(combatente:Jogador, iniciativa:number, rodada:number):number {
        if (!CriptaSombria.estaEscuro(rodada) || combatente instanceof Chefe) return iniciativa;
        return -iniciativa;
    }

    // Avisa no log quando a escuridão cai.
    public override aoIniciarRodada(_combatentes:readonly Jogador[], contexto:ContextoDeCombate):void {
        if (CriptaSombria.estaEscuro(contexto.rodada)) {
            contexto.registro.registrar('aviso', 'As tochas se apagam: na escuridão, os mais lentos agem primeiro (o chefe enxerga no escuro).');
        }
    }

    // Faixa de aviso: escuridão agora ou na próxima rodada.
    public override avisoAtual(rodada:number):string | null {
        if (CriptaSombria.estaEscuro(rodada)) return 'Escuridão: os mais lentos agem primeiro nesta rodada (o chefe enxerga no escuro).';
        if (CriptaSombria.estaEscuro(rodada + 1)) return 'Escuridão na próxima rodada: a ordem dos turnos vai se inverter.';
        return null;
    }

    // Se a rodada é de escuridão.
    private static estaEscuro(rodada:number):boolean {
        return Cenario.ehRodadaDeEvento(rodada, AMBIENTES.criptaSombria.intervaloDaEscuridao);
    }
}

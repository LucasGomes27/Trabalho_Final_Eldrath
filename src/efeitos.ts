// Efeitos de status (venenos, bônus, provocação...) e quem cuida deles em cada combatente.
import { EFEITOS } from './balanceamento.js';
import type { Jogador } from './personagens.js';
import type { ContextoDeCombate } from './batalha.js';

// Nomes de todos os efeitos, usados como chave e exibidos nos ícones de status.
export type NomeEfeito =
    | 'Veneno'
    | 'Queimadura'
    | 'Sangramento'
    | 'Atordoado'
    | 'Provocado'
    | 'Redução de dano'
    | 'Intocável'
    | 'Frenesi'
    | 'Esquiva'
    | 'Marca da Cinza';

// Efeito temporário sobre um combatente (status negativo ou bônus).
export abstract class Efeito {
    private _duracao:number;
    private _aplicador:Jogador | null;
    private _ignorarProximaReducao = false;

    // Cria o efeito com duração e quem aplicou.
    protected constructor(duracao:number, aplicador:Jogador | null) {
        this._duracao = duracao;
        this._aplicador = aplicador;
    }

    // Nome do efeito.
    public abstract get nome():NomeEfeito;

    // Turnos restantes.
    public get duracao():number {
        return this._duracao;
    }

    // Define os turnos restantes, respeitando o máximo do efeito.
    public set duracao(turnos:number) {
        this._duracao = Math.min(turnos, this.duracaoMaxima);
    }

    // Quem aplicou o efeito.
    public get aplicador():Jogador | null {
        return this._aplicador;
    }

    // Troca quem aplicou o efeito (ex.: o provocador mais recente vence).
    protected trocarAplicador(combatente:Jogador | null):void {
        this._aplicador = combatente;
    }

    // Quantidade de cargas acumuladas.
    public get cargas():number {
        return 1;
    }

    // Se o efeito causa dano no início do turno (Veneno, Queimadura, Sangramento).
    public get ehDanoContinuo():boolean {
        return false;
    }

    // Se o Purificar remove este efeito.
    public get removivelPorPurificar():boolean {
        return false;
    }

    // Se o efeito ainda vale.
    public get estaAtivo():boolean {
        return this._duracao > 0;
    }

    // Teto de duração do efeito.
    protected get duracaoMaxima():number {
        return Number.POSITIVE_INFINITY;
    }

    // Marca que o efeito foi aplicado no turno do próprio portador, que não conta para a duração.
    public marcarAplicadoNoProprioTurno():void {
        this._ignorarProximaReducao = true;
    }

    // Tira 1 turno de duração no fim do turno do portador.
    public reduzirDuracao():void {
        if (this._ignorarProximaReducao) {
            this._ignorarProximaReducao = false;
            return;
        }
        this._duracao -= 1;
    }

    // Regra ao aplicar o mesmo efeito de novo.
    public reaplicar(novo:Efeito):void {
        this.duracao = Math.max(this._duracao, novo.duracao);
    }

    // Ação no início do turno do portador (passo 2 do turno).
    public aoIniciarTurno(_portador:Jogador, _contexto:ContextoDeCombate):void {}

    // Ação quando a duração acaba naturalmente, sem ter sido removido.
    public aoExpirar(_portador:Jogador, _contexto:ContextoDeCombate):void {}

    // Bônus de ataque concedido, como fração (0,3 = +30%).
    public bonusDeAtaque():number {
        return 0;
    }

    // Redução do dano recebido, como fração (0,15 = −15%).
    public reducaoDeDano():number {
        return 0;
    }

    // Multiplicador da cura recebida (1 = sem mudança).
    public modificadorDeCura():number {
        return 1;
    }
}

// Stun: o portador perde a próxima ação.
export class Atordoamento extends Efeito {
    // Cria o Stun.
    constructor(aplicador:Jogador | null) {
        super(EFEITOS.atordoamento.duracao, aplicador);
    }

    // Nome do efeito.
    public get nome():NomeEfeito {
        return 'Atordoado';
    }

    // Reaplicar não acumula nem renova.
    public override reaplicar():void {}
}

// Base dos efeitos que causam dano no início do turno do portador.
export abstract class EfeitoDeDanoContinuo extends Efeito {
    // Dano causado a cada início de turno do portador.
    public abstract danoPorTurno():number;

    // Efeitos de dano contínuo sempre se identificam como tal.
    public override get ehDanoContinuo():boolean {
        return true;
    }

    // O Purificar remove qualquer dano contínuo.
    public override get removivelPorPurificar():boolean {
        return true;
    }

    // Causa o dano do turno no portador (passo 2 do turno).
    public override aoIniciarTurno(portador:Jogador, contexto:ContextoDeCombate):void {
        contexto.registro.registrar('dano', `${this.nome} causa dano em ${portador.nome}.`);
        portador.receberDano(this.danoPorTurno(), this.aplicador, contexto, 'continuo');
    }
}

// Frenesi: ataque +30% enquanto durar.
export class EfeitoFrenesi extends Efeito {
    // Cria o Frenesi.
    constructor(aplicador:Jogador | null) {
        super(EFEITOS.frenesi.duracao, aplicador);
    }

    // Nome do efeito.
    public get nome():NomeEfeito {
        return 'Frenesi';
    }

    // Bônus de ataque do Frenesi.
    public override bonusDeAtaque():number {
        return EFEITOS.frenesi.bonusDeAtaque;
    }
}

// Intocável: o portador não sofre dano de ataques (diretos ou em área) enquanto durar.
export class EfeitoIntocavel extends Efeito {
    // Cria o Intocável.
    constructor(aplicador:Jogador | null) {
        super(EFEITOS.intocavel.duracao, aplicador);
    }

    // Nome do efeito.
    public get nome():NomeEfeito {
        return 'Intocável';
    }
}

// Marca da Cinza: se não for purificada, explode em todo o grupo do herói.
export class EfeitoMarcaDaCinza extends Efeito {
    // Cria a Marca da Cinza.
    constructor(aplicador:Jogador | null) {
        super(EFEITOS.marcaDaCinza.duracao, aplicador);
    }

    // Nome do efeito.
    public get nome():NomeEfeito {
        return 'Marca da Cinza';
    }

    // Só o Purificar salva o grupo.
    public override get removivelPorPurificar():boolean {
        return true;
    }

    // A marca explode em todo o grupo do portador.
    public override aoExpirar(portador:Jogador, contexto:ContextoDeCombate):void {
        contexto.registro.registrar('aviso', `A Marca da Cinza em ${portador.nome} explode!`);
        for (const aliado of contexto.aliadosDe(portador)) {
            aliado.receberDano(EFEITOS.marcaDaCinza.dano, this.aplicador, contexto, 'area');
        }
    }
}

// Esquiva (Passo Sombrio): desvia do próximo ataque direto e então some.
export class Esquiva extends Efeito {
    // Cria a Esquiva.
    constructor(aplicador:Jogador | null) {
        super(EFEITOS.esquiva.duracao, aplicador);
    }

    // Nome do efeito.
    public get nome():NomeEfeito {
        return 'Esquiva';
    }
}

// Guarda e administra os efeitos de um combatente.
export class GerenciadorDeEfeitos {
    private readonly _portador:Jogador;
    private _efeitos:Efeito[] = [];

    // Cria o gerenciador do combatente.
    constructor(portador:Jogador) {
        this._portador = portador;
    }

    // Efeitos que ainda valem.
    public get ativos():readonly Efeito[] {
        return this._efeitos.filter((efeito) => efeito.estaAtivo);
    }

    // Aplica um efeito no portador.
    public aplicar(efeito:Efeito, contexto:ContextoDeCombate):boolean {
        if (!this._portador.estaVivo()) return false;
        if (!this._portador.podeReceber(efeito)) {
            contexto.registro.registrar('efeito', `${this._portador.nome} é imune a ${efeito.nome}.`);
            return false;
        }
        efeito.duracao = contexto.cenario.ajustarDuracao(efeito.nome, efeito.duracao);
        const existente = this.buscar(efeito.nome);
        const alvo = existente ?? efeito;
        if (existente) {
            existente.reaplicar(efeito);
        } else {
            this.remover(efeito.nome);
            this._efeitos.push(efeito);
        }
        if (contexto.combatenteDaVez === this._portador) alvo.marcarAplicadoNoProprioTurno();
        contexto.registro.registrar('efeito', `${this._portador.nome} recebe ${efeito.nome} (${alvo.duracao} turno(s)).`);
        return true;
    }

    // Se o portador tem o efeito ativo.
    public possui(nome:NomeEfeito):boolean {
        return this.buscar(nome) !== undefined;
    }

    // Busca um efeito ativo pelo nome.
    public buscar(nome:NomeEfeito):Efeito | undefined {
        return this.ativos.find((efeito) => efeito.nome === nome);
    }

    // Remove um efeito sem disparar a ação de expirar.
    public remover(nome:NomeEfeito):void {
        this._efeitos = this._efeitos.filter((efeito) => efeito.nome !== nome);
    }

    // Remove todos os efeitos que o Purificar alcança.
    public purificar():NomeEfeito[] {
        const removidos = this.ativos.filter((efeito) => efeito.removivelPorPurificar).map((efeito) => efeito.nome);
        this._efeitos = this._efeitos.filter((efeito) => !efeito.removivelPorPurificar);
        return removidos;
    }

    // Quem está provocando o portador agora, se alguém estiver.
    public provocadorAtual():Jogador | null {
        return this.buscar('Provocado')?.aplicador ?? null;
    }

    // Soma dos bônus de ataque de todos os efeitos.
    public bonusDeAtaque():number {
        let soma = 0;
        for (let efeito of this.ativos) {
            soma += efeito.bonusDeAtaque();
        }
        return soma;
    }

    // Soma das reduções de dano de todos os efeitos.
    public reducaoDeDano():number {
        let soma = 0;
        for (let efeito of this.ativos) {
            soma += efeito.reducaoDeDano();
        }
        return soma;
    }

    // Produto dos modificadores de cura de todos os efeitos.
    public modificadorDeCura():number {
        let produto = 1;
        for (let efeito of this.ativos) {
            produto *= efeito.modificadorDeCura();
        }
        return produto;
    }

    // Passo 2 do turno: cada efeito age no início do turno (dano contínuo).
    public aoIniciarTurno(contexto:ContextoDeCombate):void {
        for (const efeito of [...this.ativos]) {
            if (!this._portador.estaVivo()) return;
            efeito.aoIniciarTurno(this._portador, contexto);
        }
    }

    // Passo 6 do turno: reduz a duração de todos e dispara a ação de quem expirou.
    public aoFinalizarTurno(contexto:ContextoDeCombate):void {
        const expirados:Efeito[] = [];
        for (const efeito of this.ativos) {
            efeito.reduzirDuracao();
            if (!efeito.estaAtivo) expirados.push(efeito);
        }
        this._efeitos = this._efeitos.filter((efeito) => efeito.estaAtivo);
        for (const efeito of expirados) {
            contexto.registro.registrar('efeito', `${efeito.nome} expirou em ${this._portador.nome}.`);
            efeito.aoExpirar(this._portador, contexto);
        }
    }

    // Remove todos os efeitos (entre estágios da Masmorra).
    public limpar():void {
        this._efeitos = [];
    }
}

// Provocado: o portador só pode atacar quem o provocou, em ataques de alvo único.
export class Provocacao extends Efeito {
    // Cria a provocação.
    constructor(provocador:Jogador) {
        super(EFEITOS.provocacao.duracao, provocador);
    }

    // Nome do efeito.
    public get nome():NomeEfeito {
        return 'Provocado';
    }

    // Quem provocou o portador.
    public get provocador():Jogador | null {
        return this.aplicador;
    }

    // Deixa de valer quando o provocador morre.
    public override get estaAtivo():boolean {
        return super.estaAtivo && this.aplicador !== null && this.aplicador.estaVivo();
    }

    // O provocador mais recente assume, e a duração é renovada.
    public override reaplicar(novo:Efeito):void {
        this.trocarAplicador(novo.aplicador);
        super.reaplicar(novo);
    }
}

// Queimadura: 8 de dano por turno.
export class Queimadura extends EfeitoDeDanoContinuo {
    // Cria a Queimadura.
    constructor(aplicador:Jogador | null, duracao:number = EFEITOS.queimadura.duracao) {
        super(duracao, aplicador);
    }

    // Nome do efeito.
    public get nome():NomeEfeito {
        return 'Queimadura';
    }

    // Dano fixo por turno.
    public danoPorTurno():number {
        return EFEITOS.queimadura.dano;
    }

    // A Queimadura nunca passa do teto de turnos.
    protected override get duracaoMaxima():number {
        return EFEITOS.queimadura.duracaoMaxima;
    }
}

// Reduz o dano recebido em uma fração (Grito de Guerra, Chamado Sagrado).
export class ReducaoDeDano extends Efeito {
    private _percentual:number;

    // Cria a redução de dano.
    constructor(percentual:number, duracao:number, aplicador:Jogador | null) {
        super(duracao, aplicador);
        this._percentual = percentual;
    }

    // Nome do efeito.
    public get nome():NomeEfeito {
        return 'Redução de dano';
    }

    // Fração de dano reduzida.
    public override reducaoDeDano():number {
        return this._percentual;
    }

    // Mantém a maior redução e renova a duração.
    public override reaplicar(novo:Efeito):void {
        this._percentual = Math.max(this._percentual, novo.reducaoDeDano());
        super.reaplicar(novo);
    }
}

// Sangramento: 6 de dano por turno e corta pela metade a cura recebida enquanto durar.
export class Sangramento extends EfeitoDeDanoContinuo {
    // Cria o Sangramento.
    constructor(aplicador:Jogador | null) {
        super(EFEITOS.sangramento.duracao, aplicador);
    }

    // Nome do efeito.
    public get nome():NomeEfeito {
        return 'Sangramento';
    }

    // Dano fixo por turno.
    public danoPorTurno():number {
        return EFEITOS.sangramento.dano;
    }

    // A cura recebida cai pela metade.
    public override modificadorDeCura():number {
        return EFEITOS.sangramento.modificadorDeCura;
    }
}

// Veneno: dano por turno igual a 5 × cargas, até 3 cargas.
export class Veneno extends EfeitoDeDanoContinuo {
    private _cargas = 1;

    // Cria o Veneno.
    constructor(aplicador:Jogador | null) {
        super(EFEITOS.veneno.duracao, aplicador);
    }

    // Nome do efeito.
    public get nome():NomeEfeito {
        return 'Veneno';
    }

    // Cargas acumuladas.
    public override get cargas():number {
        return this._cargas;
    }

    // Dano do turno, proporcional às cargas.
    public danoPorTurno():number {
        return EFEITOS.veneno.danoPorCarga * this._cargas;
    }

    // Soma uma carga (até o máximo) e renova a duração.
    public override reaplicar(novo:Efeito):void {
        this._cargas = Math.min(EFEITOS.veneno.cargasMaximas, this._cargas + 1);
        super.reaplicar(novo);
    }
}

// Jogadores da arena: heróis e inimigos.
import { REGRAS, type Atributos, CLASSES, PROGRESSAO, type ClasseHeroi, type Papel, PASSIVAS, EFEITOS, AMEACA, INIMIGOS, CHEFES } from './balanceamento.js';
import { JogadorDerrotadoError, AcaoInvalidaError } from './excecoes.js';
import { type Efeito, GerenciadorDeEfeitos } from './efeitos.js';
import { AtaqueBasico, type Habilidade, GolpePelasCostas, LaminaEnvenenada, PassoSombrio, Frenesi, GolpeBrutal, Redemoinho, Cura, CuraEmGrupo, Purificar, GolpeAtordoante, GolpeDilacerante, GritoDeGuerra, BolaDeFogo, ChuvaDeMeteoros, RaioArcano, ChamadoSagrado, Intocavel, MarteloDoJulgamento, Picada, type GolpeTelegrafado, GolpeEsmagador, MarcaDaCinza, SoproFlamejante, LaminaEnferrujada, PancadaSismica, GolpeDevastador } from './habilidades.js';
import { type EstrategiaCombate, EstrategiaPorAmeaca, TabelaAmeaca, EstrategiaMenorVida, EstrategiaChefe } from './ia.js';
import type { ContextoDeCombate } from './batalha.js';

// Tipo do dano: direto (alvo único), area, continuo (DoT) ou reflexo (Contra-ataque).
export type TipoDeDano = 'direto' | 'area' | 'continuo' | 'reflexo';

// Opções de um ataque.
export interface OpcoesDeAtaque {
    // Se o dano ignora a defesa do alvo (ex.: Martelo do Julgamento).
    ignoraDefesa?:boolean;
    // Se o ataque é de alvo único ou em área.
    tipo?:'direto' | 'area';
    // Habilidade usada, para passivas que dependem dela (Pavio Curto, Pelas Costas).
    habilidade?:Habilidade;
}

// Golpe forte anunciado por um chefe para o turno seguinte.
export interface GolpeAnunciado {
    habilidade:Habilidade;
    alvo:Jogador;
}

// Base abstrata de tudo que luta: heróis e inimigos.
export abstract class Jogador {
    private readonly _id:string;
    private readonly _nome:string;
    private _vidaMaxima:number;
    private _vida:number;
    private _ataque:number;
    private _defesa:number;
    private _velocidade:number;
    private readonly _efeitos:GerenciadorDeEfeitos;
    private readonly _ataqueBasico = new AtaqueBasico();
    private _habilidades:Habilidade[] = [];
    private _alvoAtual:Jogador | null = null;

    // Cria o combatente com seus atributos.
    protected constructor(id:string, nome:string, atributos:Atributos) {
        this._id = id;
        this._nome = nome;
        this._vidaMaxima = atributos.vida;
        this._vida = atributos.vida;
        this._ataque = atributos.ataque;
        this._defesa = atributos.defesa;
        this._velocidade = atributos.velocidade;
        this._efeitos = new GerenciadorDeEfeitos(this);
    }

    // Classe do herói ou espécie do inimigo.
    public abstract get tipo():string;

    // Identificador único na batalha.
    public get id():string {
        return this._id;
    }

    // Nome exibido.
    public get nome():string {
        return this._nome;
    }

    // Vida atual.
    public get vida():number {
        return this._vida;
    }

    // Vida máxima.
    public get vidaMaxima():number {
        return this._vidaMaxima;
    }

    // Ataque base.
    public get ataque():number {
        return this._ataque;
    }

    // Defesa, subtraída do dano bruto recebido.
    public get defesa():number {
        return this._defesa;
    }

    // Velocidade, base da iniciativa.
    public get velocidade():number {
        return this._velocidade;
    }

    // Se ainda está de pé.
    public estaVivo():boolean {
        return this._vida > 0;
    }

    // Vida atual como fração da máxima (0 a 1).
    public get fracaoDeVida():number {
        return this._vida / this._vidaMaxima;
    }

    // Efeitos ativos sobre o combatente.
    public get efeitos():GerenciadorDeEfeitos {
        return this._efeitos;
    }

    // Ataque básico, sem recarga.
    public get ataqueBasico():Habilidade {
        return this._ataqueBasico;
    }

    // Habilidades que o combatente pode usar (sem o ataque básico).
    public get habilidades():Habilidade[] {
        return [...this._habilidades];
    }

    // Último alvo de ataque de alvo único.
    public get alvoAtual():Jogador | null {
        return this._alvoAtual;
    }

    // Golpe anunciado para o próximo turno.
    public get golpeAnunciado():GolpeAnunciado | null {
        return null;
    }

    // Atualiza o alvo atual.
    public definirAlvoAtual(alvo:Jogador):void {
        this._alvoAtual = alvo;
    }

    // Iniciativa na rodada; a ordem do turno usa este método.
    public iniciativa(_rodada:number):number {
        return this._velocidade;
    }

    // Ataca um alvo (Template Method).
    public atacar(alvo:Jogador, danoBase:number, contexto:ContextoDeCombate, opcoes:OpcoesDeAtaque = {}):number {
        if (!this.estaVivo()) throw new JogadorDerrotadoError(this.nome);
        if (!alvo.estaVivo()) throw new JogadorDerrotadoError(alvo.nome);
        let dano = this.calcularDano(danoBase, alvo, contexto, opcoes.habilidade);
        dano = contexto.cenario.ajustarDano(this, dano);
        if (!opcoes.ignoraDefesa) dano = Math.max(REGRAS.danoMinimo, dano - alvo.defesa);
        return alvo.receberDano(dano, this, contexto, opcoes.tipo ?? 'direto');
    }

    // Dano bruto do ataque, antes do ambiente e da defesa.
    public calcularDano(danoBase:number, _alvo:Jogador, _contexto:ContextoDeCombate, _habilidade?:Habilidade):number {
        return danoBase * (1 + this._efeitos.bonusDeAtaque());
    }

    // Recebe dano já descontada a defesa.
    public receberDano(dano:number, _agressor:Jogador | null, contexto:ContextoDeCombate, tipo:TipoDeDano):number {
        if (!this.estaVivo()) return 0;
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
        if (!this.estaVivo()) contexto.registro.registrar('derrota', `${this.nome} foi derrotado.`);
        return sofrido;
    }

    // Cura um aliado (ou a si mesmo) e avisa os inimigos, que ganham ameaça.
    public curar(alvo:Jogador, valor:number, contexto:ContextoDeCombate):number {
        const curado = alvo.receberCura(valor, contexto);
        contexto.notificarCura(this, curado);
        return curado;
    }

    // Recebe cura.
    public receberCura(valor:number, contexto:ContextoDeCombate):number {
        if (!this.estaVivo()) throw new JogadorDerrotadoError(this.nome);
        const ajustado = Math.ceil(valor * this._efeitos.modificadorDeCura());
        const curado = Math.min(ajustado, this._vidaMaxima - this._vida);
        this._vida += curado;
        contexto.registro.registrar('cura', `${this.nome} recupera ${curado} de vida (${this._vida}/${this._vidaMaxima}).`);
        return curado;
    }

    // Perde vida por custo de habilidade (Frenesi).
    public sacrificarVida(quantidade:number):void {
        this._vida = Math.max(1, this._vida - quantidade);
    }

    // Redução de dano que este combatente concede aos aliados vivos (aura).
    public reducaoConcedidaAosAliados():number {
        return 0;
    }

    // Se o combatente aceita o efeito.
    public podeReceber(_efeito:Efeito):boolean {
        return true;
    }

    // Estratégia própria da IA, para inimigos.
    public estrategiaPropria():EstrategiaCombate | null {
        return null;
    }

    // Reage a uma cura feita por um adversário.
    public perceberCura(_curador:Jogador, _quantidade:number):void {}

    // Chamado depois que uma habilidade termina de agir.
    public aoFinalizarAcao(_contexto:ContextoDeCombate):void {}

    // Chamado no fim do próprio turno (passo 6).
    public aoFimDoTurno(_contexto:ContextoDeCombate):void {}

    // Chamado quando o combatente perde o turno por estar atordoado (passo 3).
    public aoPerderTurnoPorAtordoamento(_contexto:ContextoDeCombate):void {}

    // Passo 1 do turno: todas as recargas caem 1.
    public reduzirRecargas():void {
        this._habilidades.forEach((habilidade) => habilidade.reduzirRecarga());
    }

    // Limpa efeitos, recargas e alvo antes de uma nova luta.
    public prepararNovaLuta():void {
        this._efeitos.limpar();
        this._habilidades.forEach((habilidade) => habilidade.reiniciarRecarga());
        this._alvoAtual = null;
    }

    // Recupera uma fração da vida máxima sem passar dela (entre estágios da Masmorra).
    public recuperarFracaoDaVida(fracao:number):void {
        this._vida = Math.min(this._vidaMaxima, this._vida + Math.ceil(this._vidaMaxima * fracao));
    }

    // Registra as habilidades do combatente.
    protected registrarHabilidades(...habilidades:Habilidade[]):void {
        this._habilidades = habilidades;
    }

    // Todas as habilidades registradas, mesmo as ainda bloqueadas por nível.
    protected get habilidadesRegistradas():Habilidade[] {
        return [...this._habilidades];
    }

    // Define a vida diretamente, dentro de 0 e da vida máxima.
    protected definirVida(vida:number):void {
        this._vida = Math.max(0, Math.min(this._vidaMaxima, vida));
    }

    // Soma das reduções: efeitos próprios mais auras de aliados vivos.
    private reducaoTotal(contexto:ContextoDeCombate):number {
        let auras = 0;
        for (let aliado of contexto.aliadosDe(this)) {
            if (aliado !== this) {
                auras += aliado.reducaoConcedidaAosAliados();
            }
        }
        return Math.min(1, this._efeitos.reducaoDeDano() + auras);
    }
}

// Base abstrata dos heróis jogáveis.
export abstract class Personagem extends Jogador {
    private readonly _classe:ClasseHeroi;
    private _nivel:number;

    // Cria o herói com classe e nível.
    protected constructor(id:string, nome:string, classe:ClasseHeroi, nivel:number) {
        super(id, nome, CLASSES[classe]);
        this._classe = classe;
        this._nivel = Personagem.validarNivel(nivel);
    }

    // Nível máximo que a progressão alcança.
    public static get nivelMaximo():number {
        return PROGRESSAO.xpPorNivel.length;
    }

    // Classe do herói.
    public get classe():ClasseHeroi {
        return this._classe;
    }

    // Nome da classe para exibição e para os ambientes.
    public get tipo():string {
        return CLASSES[this._classe].nomeExibicao;
    }

    // Papel na equipe (tanque, suporte ou dano).
    public get papel():Papel {
        return CLASSES[this._classe].papel;
    }

    // Nível atual.
    public get nivel():number {
        return this._nivel;
    }

    // Muda o nível, dentro dos limites da progressão.
    public set nivel(nivel:number) {
        this._nivel = Personagem.validarNivel(nivel);
    }

    // Só as habilidades liberadas no nível atual.
    public override get habilidades():Habilidade[] {
        return this.habilidadesRegistradas.filter((habilidade) => habilidade.nivelDeDesbloqueio <= this._nivel);
    }

    // Habilidades ainda bloqueadas por nível, para a tela mostrar o que vem pela frente.
    public get habilidadesBloqueadas():Habilidade[] {
        return this.habilidadesRegistradas.filter((habilidade) => habilidade.nivelDeDesbloqueio > this._nivel);
    }

    // Garante que o nível está entre 1 e o máximo.
    private static validarNivel(nivel:number):number {
        if (!Number.isInteger(nivel) || nivel < 1 || nivel > Personagem.nivelMaximo) {
            throw new AcaoInvalidaError(`nível ${nivel} não existe (use de 1 a ${Personagem.nivelMaximo}).`);
        }
        return nivel;
    }
}

// Assassino: dano explosivo. Passivas: Emboscada e Pelas Costas.
export class Assassino extends Personagem {
    // Cria o Assassino.
    constructor(id:string, nome:string, nivel:number) {
        super(id, nome, 'Assassino', nivel);
        this.registrarHabilidades(new GolpePelasCostas(), new LaminaEnvenenada(), new PassoSombrio());
    }

    // Emboscada na primeira rodada.
    public override iniciativa(rodada:number):number {
        return rodada === 1 ? super.iniciativa(rodada) + PASSIVAS.emboscada : super.iniciativa(rodada);
    }

    // Aplica o bônus Pelas Costas no Golpe pelas Costas.
    public override calcularDano(danoBase:number, alvo:Jogador, contexto:ContextoDeCombate, habilidade?:Habilidade):number {
        const dano = super.calcularDano(danoBase, alvo, contexto, habilidade);
        if (!(habilidade instanceof GolpePelasCostas) || !this.alvoExpostoAsCostas(alvo)) return dano;
        contexto.registro.registrar('acao', `Pelas Costas: ${alvo.nome} está exposto!`);
        return dano * PASSIVAS.pelasCostas;
    }

    // O alvo está atordoado ou atacando outro herói.
    private alvoExpostoAsCostas(alvo:Jogador):boolean {
        const focadoEmOutro = alvo.alvoAtual !== null && alvo.alvoAtual !== this;
        return alvo.efeitos.possui('Atordoado') || focadoEmOutro;
    }
}

// Bárbaro: dano físico. Passiva Dor é Poder: dano sofrido reforça o próximo ataque.
export class Barbaro extends Personagem {
    private _carga = 0;
    private _cargaUsadaNaAcao = false;

    // Cria o Bárbaro.
    constructor(id:string, nome:string, nivel:number) {
        super(id, nome, 'Barbaro', nivel);
        this.registrarHabilidades(new GolpeBrutal(), new Frenesi(), new Redemoinho());
    }

    // Carga acumulada do Dor é Poder.
    public get carga():number {
        return this._carga;
    }

    // Sofre o dano e o transforma em carga.
    public override receberDano(dano:number, agressor:Jogador | null, contexto:ContextoDeCombate, tipo:TipoDeDano):number {
        const sofrido = super.receberDano(dano, agressor, contexto, tipo);
        this._carga = Math.min(PASSIVAS.dorEPoderCargaMaxima, this._carga + sofrido);
        return sofrido;
    }

    // Reforça o ataque com a carga.
    public override calcularDano(danoBase:number, alvo:Jogador, contexto:ContextoDeCombate, habilidade?:Habilidade):number {
        const dano = super.calcularDano(danoBase, alvo, contexto, habilidade);
        if (this._carga === 0) return dano;
        this._cargaUsadaNaAcao = true;
        const bonus = PASSIVAS.dorEPoderBonusMaximo * (this._carga / PASSIVAS.dorEPoderCargaMaxima);
        return dano * (1 + bonus);
    }

    // Gasta a carga depois de uma ação que causou dano.
    public override aoFinalizarAcao(contexto:ContextoDeCombate):void {
        super.aoFinalizarAcao(contexto);
        if (!this._cargaUsadaNaAcao) return;
        this._carga = 0;
        this._cargaUsadaNaAcao = false;
    }

    // A carga não passa de uma luta para outra.
    public override prepararNovaLuta():void {
        super.prepararNovaLuta();
        this._carga = 0;
    }
}

// Curandeiro: suporte. Passiva Esperança: cura mais quem está com pouca vida.
export class Curandeiro extends Personagem {
    // Cria o Curandeiro.
    constructor(id:string, nome:string, nivel:number) {
        super(id, nome, 'Curandeiro', nivel);
        this.registrarHabilidades(new Cura(), new Purificar(), new CuraEmGrupo());
    }

    // Aplica a Esperança antes de curar.
    public override curar(alvo:Jogador, valor:number, contexto:ContextoDeCombate):number {
        if (alvo.fracaoDeVida < PASSIVAS.esperancaLimiteVida) {
            contexto.registro.registrar('cura', `Esperança: ${alvo.nome} recebe cura reforçada.`);
            return super.curar(alvo, valor * PASSIVAS.esperancaMultiplicador, contexto);
        }
        return super.curar(alvo, valor, contexto);
    }
}

// Guerreiro: tanque. Passiva Contra-ataque: revida enquanto provoca.
export class Guerreiro extends Personagem {
    // Cria o Guerreiro.
    constructor(id:string, nome:string, nivel:number) {
        super(id, nome, 'Guerreiro', nivel);
        this.registrarHabilidades(new GritoDeGuerra(), new GolpeAtordoante(), new GolpeDilacerante());
    }

    // Sofre o dano normalmente e, se estiver provocando, contra-ataca.
    public override receberDano(dano:number, agressor:Jogador | null, contexto:ContextoDeCombate, tipo:TipoDeDano):number {
        const sofrido = super.receberDano(dano, agressor, contexto, tipo);
        const foiAtaque = tipo === 'direto' || tipo === 'area';
        if (foiAtaque && agressor && agressor.estaVivo() && this.estaVivo() && this.estaProvocando(contexto)) {
            contexto.registro.registrar('acao', `Contra-ataque de ${this.nome} em ${agressor.nome}.`);
            agressor.receberDano(agressor.ataque * PASSIVAS.contraAtaque, this, contexto, 'reflexo');
        }
        return sofrido;
    }

    // Se algum inimigo vivo está provocado por este Guerreiro.
    private estaProvocando(contexto:ContextoDeCombate):boolean {
        return contexto.inimigosDe(this).some((inimigo) => inimigo.efeitos.provocadorAtual() === this);
    }
}

// Mago: dano mágico. Passiva Pavio Curto: Raio Arcano detona a Queimadura.
export class Mago extends Personagem {
    // Cria o Mago.
    constructor(id:string, nome:string, nivel:number) {
        super(id, nome, 'Mago', nivel);
        this.registrarHabilidades(new BolaDeFogo(), new RaioArcano(), new ChuvaDeMeteoros());
    }

    // Soma ao Raio Arcano o dano restante da Queimadura do alvo.
    public override calcularDano(danoBase:number, alvo:Jogador, contexto:ContextoDeCombate, habilidade?:Habilidade):number {
        const dano = super.calcularDano(danoBase, alvo, contexto, habilidade);
        const queimadura = alvo.efeitos.buscar('Queimadura');
        if (!(habilidade instanceof RaioArcano) || !queimadura) return dano;
        alvo.efeitos.remover('Queimadura');
        const restante = queimadura.duracao * EFEITOS.queimadura.dano * (1 + PASSIVAS.pavioCurtoBonus);
        contexto.registro.registrar('acao', `Pavio Curto: ${this.nome} detona a Queimadura de ${alvo.nome}.`);
        return dano + restante;
    }
}

// Paladino: tanque. Passiva Baluarte: aliados recebem menos dano.
export class Paladino extends Personagem {
    // Cria o Paladino.
    constructor(id:string, nome:string, nivel:number) {
        super(id, nome, 'Paladino', nivel);
        this.registrarHabilidades(new ChamadoSagrado(), new MarteloDoJulgamento(), new Intocavel());
    }

    // Baluarte: aura de redução de dano para os aliados.
    public override reducaoConcedidaAosAliados():number {
        return this.estaVivo() ? PASSIVAS.baluarte : 0;
    }
}

// Dados de ficha de um inimigo.
export interface DadosInimigo extends Atributos {
    nome:string;
    iniciativa:number;
}

// Base abstrata dos inimigos, controlados pela máquina.
export abstract class Inimigo extends Jogador {
    private readonly _especie:string;
    private readonly _iniciativa:number;
    private readonly _ameaca = new TabelaAmeaca();
    private readonly _estrategia:EstrategiaCombate;

    // Cria o inimigo com os dados da ficha.
    protected constructor(id:string, dados:DadosInimigo, sufixo = '') {
        super(id, sufixo ? `${dados.nome} ${sufixo}` : dados.nome, dados);
        this._especie = dados.nome;
        this._iniciativa = dados.iniciativa;
        this._estrategia = this.criarEstrategia(this._ameaca);
    }

    // Espécie do inimigo.
    public get tipo():string {
        return this._especie;
    }

    // Tabela de ameaça deste inimigo.
    public get ameaca():TabelaAmeaca {
        return this._ameaca;
    }

    // Iniciativa fixa da ficha.
    public override iniciativa(_rodada:number):number {
        return this._iniciativa;
    }

    // A IA deste inimigo.
    public override estrategiaPropria():EstrategiaCombate {
        return this._estrategia;
    }

    // Sofre o dano e anota a ameaça de quem causou.
    public override receberDano(dano:number, agressor:Jogador | null, contexto:ContextoDeCombate, tipo:TipoDeDano):number {
        const sofrido = super.receberDano(dano, agressor, contexto, tipo);
        if (agressor && sofrido > 0) this._ameaca.registrar(agressor, sofrido * AMEACA.porPontoDeDano);
        return sofrido;
    }

    // Curas dos heróis geram ameaça extra.
    public override perceberCura(curador:Jogador, quantidade:number):void {
        this._ameaca.registrar(curador, quantidade * AMEACA.porPontoDeCura);
    }

    // Cria a IA do inimigo.
    protected criarEstrategia(ameaca:TabelaAmeaca):EstrategiaCombate {
        return new EstrategiaPorAmeaca(ameaca);
    }
}

// Aranha Venenosa: ignora a ameaça e foca o herói com menos vida.
export class AranhaVenenosa extends Inimigo {
    // Cria a aranha.
    constructor(id:string, sufixo = '') {
        super(id, INIMIGOS.aranhaVenenosa, sufixo);
        this.registrarHabilidades(new Picada());
    }

    // IA que mira o herói mais fraco.
    protected override criarEstrategia(ameaca:TabelaAmeaca):EstrategiaCombate {
        return new EstrategiaMenorVida(ameaca);
    }
}

// Base dos chefes: golpe anunciado, imunidade ao Stun e Fase de Ira.
export abstract class Chefe extends Inimigo {
    private _golpeAnunciado:GolpeAnunciado | null = null;
    private _turnosImuneAoStun = 0;
    private _atordoadoNesteTurno = false;

    // Cria o chefe com os dados da ficha.
    protected constructor(id:string, dados:DadosInimigo) {
        super(id, dados);
    }

    // O golpe forte que este chefe telegrafa.
    protected abstract get golpeTelegrafado():GolpeTelegrafado;

    // Golpe anunciado para o próximo turno, se houver.
    public override get golpeAnunciado():GolpeAnunciado | null {
        return this._golpeAnunciado;
    }

    // Turnos restantes de imunidade ao Stun.
    public get turnosImuneAoStun():number {
        return this._turnosImuneAoStun;
    }

    // Entrega o golpe anunciado para ser resolvido e limpa o anúncio.
    public consumirGolpeAnunciado():GolpeAnunciado | null {
        const golpe = this._golpeAnunciado;
        this._golpeAnunciado = null;
        return golpe;
    }

    // Alvo do golpe telegrafado: quem provoca; senão, o de maior ameaça; senão, o primeiro herói.
    public escolherAlvoDoGolpe(contexto:ContextoDeCombate):Jogador | null {
        const provocador = this.efeitos.provocadorAtual();
        if (provocador && provocador.estaVivo()) return provocador;
        const herois = contexto.inimigosDe(this);
        return this.ameaca.maisAmeacador(herois) ?? herois[0] ?? null;
    }

    // Fase de Ira: mais dano com pouca vida.
    public override calcularDano(danoBase:number, alvo:Jogador, contexto:ContextoDeCombate, habilidade?:Habilidade):number {
        const dano = super.calcularDano(danoBase, alvo, contexto, habilidade);
        return this.fracaoDeVida < CHEFES.faseDeIraLimiteVida ? dano * (1 + CHEFES.faseDeIraBonus) : dano;
    }

    // Recusa o Stun durante a imunidade.
    public override podeReceber(efeito:Efeito):boolean {
        if (efeito.nome === 'Atordoado' && this._turnosImuneAoStun > 0) return false;
        return super.podeReceber(efeito);
    }

    // O Stun faz o chefe perder o turno, adiando o golpe anunciado em 1 turno e iniciando a imunidade.
    public override aoPerderTurnoPorAtordoamento(contexto:ContextoDeCombate):void {
        super.aoPerderTurnoPorAtordoamento(contexto);
        if (this._golpeAnunciado) {
            contexto.registro.registrar('aviso', `${this._golpeAnunciado.habilidade.nome} foi adiado em 1 turno pelo Stun!`);
        }
        this._turnosImuneAoStun = EFEITOS.atordoamento.imunidadeDoChefe;
        this._atordoadoNesteTurno = true;
    }

    // No fim do turno: conta a imunidade e anuncia o próximo golpe, se ele estará pronto.
    public override aoFimDoTurno(contexto:ContextoDeCombate):void {
        super.aoFimDoTurno(contexto);
        if (!this._atordoadoNesteTurno && this._turnosImuneAoStun > 0) this._turnosImuneAoStun -= 1;
        this._atordoadoNesteTurno = false;
        this.anunciarGolpeSePronto(contexto);
    }

    // Limpa anúncio e imunidade entre lutas.
    public override prepararNovaLuta():void {
        super.prepararNovaLuta();
        this._golpeAnunciado = null;
        this._turnosImuneAoStun = 0;
    }

    // IA de chefe, que resolve o golpe anunciado antes de tudo.
    protected override criarEstrategia(ameaca:TabelaAmeaca):EstrategiaCombate {
        return new EstrategiaChefe(ameaca, this);
    }

    // Anuncia o golpe se ele estiver pronto no próximo turno do chefe.
    private anunciarGolpeSePronto(contexto:ContextoDeCombate):void {
        const golpe = this.golpeTelegrafado;
        if (!this.estaVivo() || this._golpeAnunciado || golpe.recargaAtual > 1) return;
        const alvo = this.escolherAlvoDoGolpe(contexto);
        if (!alvo) return;
        this._golpeAnunciado = { habilidade: golpe, alvo };
        contexto.registro.registrar('aviso', `${this.nome} prepara ${golpe.nome} contra ${alvo.nome} (${golpe.valor} de dano)!`);
    }
}

// Chefe da Raid: Sopro Flamejante, Golpe Esmagador e Marca da Cinza.
export class ChefeDaRaid extends Chefe {
    private readonly _golpeEsmagador = new GolpeEsmagador();

    // Cria o Chefe da Raid.
    constructor(id:string) {
        super(id, INIMIGOS.chefeDaRaid);
        this.registrarHabilidades(new SoproFlamejante(), this._golpeEsmagador, new MarcaDaCinza());
    }

    // O Golpe Esmagador.
    protected get golpeTelegrafado():GolpeTelegrafado {
        return this._golpeEsmagador;
    }
}

// Esqueleto: volta uma vez com 30% da vida (Reagrupar).
export class Esqueleto extends Inimigo {
    private _jaReagrupou = false;

    // Cria o esqueleto.
    constructor(id:string, sufixo = '') {
        super(id, INIMIGOS.esqueleto, sufixo);
        this.registrarHabilidades(new LaminaEnferrujada());
    }

    // Sofre o dano e, se cair pela primeira vez, se reagrupa.
    public override receberDano(dano:number, agressor:Jogador | null, contexto:ContextoDeCombate, tipo:TipoDeDano):number {
        const sofrido = super.receberDano(dano, agressor, contexto, tipo);
        if (!this.estaVivo() && !this._jaReagrupou) {
            this._jaReagrupou = true;
            this.definirVida(Math.ceil(this.vidaMaxima * INIMIGOS.esqueleto.vidaAoReagrupar));
            contexto.registro.registrar('aviso', `${this.nome} se reagrupa com ${this.vida} de vida!`);
        }
        return sofrido;
    }
}

// Golem de Pedra: imune a Veneno, Queimadura e Sangramento.
export class GolemDePedra extends Inimigo {
    // Cria o golem.
    constructor(id:string, sufixo = '') {
        super(id, INIMIGOS.golemDePedra, sufixo);
        this.registrarHabilidades(new PancadaSismica());
    }

    // Recusa qualquer dano contínuo.
    public override podeReceber(efeito:Efeito):boolean {
        return !efeito.ehDanoContinuo;
    }
}

// Guardião Caído, chefe da Masmorra.
export class GuardiaoCaido extends Chefe {
    private readonly _golpeDevastador = new GolpeDevastador();

    // Cria o Guardião Caído.
    constructor(id:string) {
        super(id, INIMIGOS.guardiaoCaido);
        this.registrarHabilidades(this._golpeDevastador);
    }

    // O Golpe Devastador.
    protected get golpeTelegrafado():GolpeTelegrafado {
        return this._golpeDevastador;
    }

    // Mira o herói de maior ataque quando ninguém provoca.
    public override escolherAlvoDoGolpe(contexto:ContextoDeCombate):Jogador | null {
        const provocador = this.efeitos.provocadorAtual();
        if (provocador && provocador.estaVivo()) return provocador;
        let maisForte:Jogador | null = null;
        for (let heroi of contexto.inimigosDe(this)) {
            if (maisForte === null || heroi.ataque > maisForte.ataque) {
                maisForte = heroi;
            }
        }
        return maisForte;
    }
}

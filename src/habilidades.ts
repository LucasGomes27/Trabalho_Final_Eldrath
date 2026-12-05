// Habilidades dos heróis e dos inimigos.
import { type DadosHabilidade, HABILIDADES, EFEITOS } from './balanceamento.js';
import { AcaoInvalidaError, HabilidadeEmRecargaError, JogadorDerrotadoError } from './excecoes.js';
import { Veneno, Esquiva, EfeitoFrenesi, Atordoamento, Sangramento, Provocacao, ReducaoDeDano, EfeitoMarcaDaCinza, Queimadura, EfeitoIntocavel } from './efeitos.js';
import type { Jogador } from './personagens.js';
import type { ContextoDeCombate } from './batalha.js';

// Quem a habilidade pode atingir.
export type TipoAlvo = 'inimigo' | 'todosInimigos' | 'aliado' | 'todosAliados' | 'proprio';

// Para que serve a habilidade.
export type CategoriaHabilidade = 'dano' | 'controle' | 'provocacao' | 'cura' | 'purificacao' | 'defesa' | 'bonus';

// Resposta da habilidade à IA: vale a pena usar agora, e em qual alvo.
export type SugestaoDeUso = { alvo:Jogador | null } | null;

// Base abstrata das habilidades, controladas por recarga em turnos (sem energia).
export abstract class Habilidade {
    private readonly _dados:DadosHabilidade;
    private readonly _tipoAlvo:TipoAlvo;
    private _recargaAtual = 0;

    // Cria a habilidade com os dados da ficha.
    protected constructor(dados:DadosHabilidade, tipoAlvo:TipoAlvo) {
        this._dados = dados;
        this._tipoAlvo = tipoAlvo;
    }

    // Nome exibido no botão.
    public get nome():string {
        return this._dados.nome;
    }

    // Descrição exibida na tela.
    public get descricao():string {
        return this._dados.descricao;
    }

    // Dano ou cura base da habilidade.
    public get valor():number {
        return this._dados.valor;
    }

    // Recarga total, em turnos.
    public get recarga():number {
        return this._dados.recarga;
    }

    // Turnos que faltam para poder usar de novo.
    public get recargaAtual():number {
        return this._recargaAtual;
    }

    // Nível mínimo do herói para usar.
    public get nivelDeDesbloqueio():number {
        return this._dados.nivel;
    }

    // Quem a habilidade atinge.
    public get tipoAlvo():TipoAlvo {
        return this._tipoAlvo;
    }

    // Categoria para a IA.
    public get categoria():CategoriaHabilidade {
        return 'dano';
    }

    // Se o jogador precisa escolher um alvo.
    public get exigeAlvo():boolean {
        return this._tipoAlvo === 'inimigo' || this._tipoAlvo === 'aliado';
    }

    // Se a recarga já zerou.
    public get disponivel():boolean {
        return this._recargaAtual === 0;
    }

    // Usa a habilidade (Template Method).
    public executar(usuario:Jogador, alvo:Jogador | null, contexto:ContextoDeCombate):void {
        this.validar(usuario, alvo, contexto);
        const alvos = this.resolverAlvos(usuario, alvo, contexto);
        if (this._tipoAlvo === 'inimigo' && alvo) usuario.definirAlvoAtual(alvo);
        const complemento = this.exigeAlvo && alvo ? ` em ${alvo.nome}` : '';
        contexto.registro.registrar('acao', `${usuario.nome} usa ${this.nome}${complemento}.`);
        this.efetuar(usuario, alvos, contexto);
        this._recargaAtual = this.recarga;
        usuario.aoFinalizarAcao(contexto);
    }

    // Diz se vale a pena usar agora e em quem.
    public sugerirAlvo(usuario:Jogador, contexto:ContextoDeCombate):SugestaoDeUso {
        if (!this.exigeAlvo) return { alvo: null };
        if (this._tipoAlvo === 'aliado') return { alvo: usuario };
        const provocador = usuario.efeitos.provocadorAtual();
        if (provocador && provocador.estaVivo()) return { alvo: provocador };
        const inimigos = contexto.inimigosDe(usuario);
        if (inimigos.length === 0) return null;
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
    public motivoDeIndisponibilidade(usuario:Jogador):string | null {
        if (!usuario.estaVivo()) return `${usuario.nome} foi derrotado.`;
        if (!this.disponivel) return `Em recarga: ${this._recargaAtual} turno(s).`;
        return this.motivoProprioDeIndisponibilidade(usuario);
    }

    // Alvos que o jogador pode escolher agora.
    public alvosValidos(usuario:Jogador, contexto:ContextoDeCombate):Jogador[] {
        if (this._tipoAlvo === 'aliado') return contexto.aliadosDe(usuario);
        if (this._tipoAlvo !== 'inimigo') return [];
        const provocador = usuario.efeitos.provocadorAtual();
        return provocador && provocador.estaVivo() ? [provocador] : contexto.inimigosDe(usuario);
    }

    // Passo 1 do turno: a recarga cai 1, sem ficar negativa.
    public reduzirRecarga():void {
        this._recargaAtual = Math.max(0, this._recargaAtual - 1);
    }

    // Zera a recarga (nova luta).
    public reiniciarRecarga():void {
        this._recargaAtual = 0;
    }

    // Efeito da habilidade nos alvos já validados.
    protected abstract efetuar(usuario:Jogador, alvos:Jogador[], contexto:ContextoDeCombate):void;

    // Regra extra de uso da subclasse (ex.: vida mínima do Frenesi).
    protected motivoProprioDeIndisponibilidade(_usuario:Jogador):string | null {
        return null;
    }

    // Valida recarga, usuário, alvo, lado do alvo e provocação.
    private validar(usuario:Jogador, alvo:Jogador | null, contexto:ContextoDeCombate):void {
        if (!usuario.estaVivo()) throw new JogadorDerrotadoError(usuario.nome);
        if (!this.disponivel) throw new HabilidadeEmRecargaError(this.nome, this._recargaAtual);
        const motivo = this.motivoProprioDeIndisponibilidade(usuario);
        if (motivo) throw new AcaoInvalidaError(motivo);
        if (!this.exigeAlvo) return;
        if (!alvo) throw new AcaoInvalidaError(`escolha um alvo para ${this.nome}.`);
        if (!alvo.estaVivo()) throw new JogadorDerrotadoError(alvo.nome);
        const validos = this.alvosValidos(usuario, contexto);
        if (!validos.includes(alvo)) {
            const provocador = usuario.efeitos.provocadorAtual();
            throw new AcaoInvalidaError(
                provocador && this._tipoAlvo === 'inimigo'
                    ? `${usuario.nome} está provocado e só pode atacar ${provocador.nome}.`
                    : `${alvo.nome} não é um alvo válido para ${this.nome}.`,
            );
        }
    }

    // Lista os alvos reais conforme o tipo de alvo.
    private resolverAlvos(usuario:Jogador, alvo:Jogador | null, contexto:ContextoDeCombate):Jogador[] {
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

// Habilidade que causa dano em um inimigo ou em todos eles.
export class HabilidadeDeDano extends Habilidade {
    private readonly _ignoraDefesa:boolean;

    // Cria a habilidade de dano.
    constructor(dados:DadosHabilidade, tipoAlvo:'inimigo' | 'todosInimigos' = 'inimigo', ignoraDefesa = false) {
        super(dados, tipoAlvo);
        this._ignoraDefesa = ignoraDefesa;
    }

    // Ataca cada alvo e, se ele sobreviver, aplica os efeitos da habilidade.
    protected efetuar(usuario:Jogador, alvos:Jogador[], contexto:ContextoDeCombate):void {
        const tipo = this.tipoAlvo === 'todosInimigos' ? 'area' : 'direto';
        for (const alvo of alvos) {
            if (!alvo.estaVivo()) continue;
            usuario.atacar(alvo, this.danoBase(usuario), contexto, { ignoraDefesa: this._ignoraDefesa, tipo, habilidade: this });
            if (alvo.estaVivo()) this.aplicarEfeitosNoAlvo(usuario, alvo, contexto);
        }
    }

    // Dano bruto antes das passivas.
    protected danoBase(_usuario:Jogador):number {
        return this.valor;
    }

    // Status aplicado depois do dano.
    protected aplicarEfeitosNoAlvo(_usuario:Jogador, _alvo:Jogador, _contexto:ContextoDeCombate):void {}
}

// Assassino: dano alto.
export class GolpePelasCostas extends HabilidadeDeDano {
    // Cria o Golpe pelas Costas.
    constructor() {
        super(HABILIDADES.golpePelasCostas);
    }
}

// Assassino: causa dano e aplica uma carga de Veneno.
export class LaminaEnvenenada extends HabilidadeDeDano {
    // Cria a Lâmina Envenenada.
    constructor() {
        super(HABILIDADES.laminaEnvenenada);
    }

    // Aplica o Veneno.
    protected override aplicarEfeitosNoAlvo(usuario:Jogador, alvo:Jogador, contexto:ContextoDeCombate):void {
        alvo.efeitos.aplicar(new Veneno(usuario), contexto);
    }
}

// Assassino (nível 2): desvia do próximo ataque direto.
export class PassoSombrio extends Habilidade {
    // Cria o Passo Sombrio.
    constructor() {
        super(HABILIDADES.passoSombrio, 'proprio');
    }

    // Categoria para a IA.
    public override get categoria():CategoriaHabilidade {
        return 'defesa';
    }

    // A IA só usa quando está abaixo da metade da vida.
    public override sugerirAlvo(usuario:Jogador):SugestaoDeUso {
        return usuario.fracaoDeVida < 0.5 ? { alvo: null } : null;
    }

    // Aplica a Esquiva.
    protected efetuar(usuario:Jogador, _alvos:Jogador[], contexto:ContextoDeCombate):void {
        usuario.efeitos.aplicar(new Esquiva(usuario), contexto);
    }
}

// Ataque básico: sem recarga, dano bruto igual ao Ataque do combatente.
export class AtaqueBasico extends HabilidadeDeDano {
    // Cria o ataque básico.
    constructor() {
        super({ nome: 'Ataque básico', descricao: 'Ataque simples, sem recarga.', recarga: 0, valor: 0, nivel: 1 });
    }

    // O dano bruto é o Ataque de quem usa.
    protected override danoBase(usuario:Jogador):number {
        return usuario.ataque;
    }
}

// Bárbaro: custa 10 de vida e dá +30% de ataque por 2 turnos.
export class Frenesi extends Habilidade {
    // Cria o Frenesi.
    constructor() {
        super(HABILIDADES.frenesi, 'proprio');
    }

    // Categoria para a IA.
    public override get categoria():CategoriaHabilidade {
        return 'bonus';
    }

    // A IA só usa se o custo não deixar o Bárbaro perto de cair.
    public override sugerirAlvo(usuario:Jogador):SugestaoDeUso {
        return usuario.vida > EFEITOS.frenesi.custoDeVida * 3 ? { alvo: null } : null;
    }

    // Paga o custo e entra em frenesi.
    protected efetuar(usuario:Jogador, _alvos:Jogador[], contexto:ContextoDeCombate):void {
        usuario.sacrificarVida(EFEITOS.frenesi.custoDeVida);
        contexto.registro.registrar('dano', `${usuario.nome} paga ${EFEITOS.frenesi.custoDeVida} de vida pelo Frenesi.`);
        usuario.efeitos.aplicar(new EfeitoFrenesi(usuario), contexto);
    }

    // O Frenesi nunca mata: com vida igual ou menor que o custo, é recusado.
    protected override motivoProprioDeIndisponibilidade(usuario:Jogador):string | null {
        return usuario.vida <= EFEITOS.frenesi.custoDeVida
            ? `Frenesi custa ${EFEITOS.frenesi.custoDeVida} de vida e ${usuario.nome} tem só ${usuario.vida}.`
            : null;
    }
}

// Bárbaro: dano alto em um alvo.
export class GolpeBrutal extends HabilidadeDeDano {
    // Cria o Golpe Brutal.
    constructor() {
        super(HABILIDADES.golpeBrutal);
    }
}

// Bárbaro (nível 2): dano em todos os inimigos.
export class Redemoinho extends HabilidadeDeDano {
    // Cria o Redemoinho.
    constructor() {
        super(HABILIDADES.redemoinho, 'todosInimigos');
    }
}

// Fração de vida abaixo da qual a IA considera que vale curar.
const LIMITE_PARA_CURAR = 0.8;

// Habilidade que cura um aliado ou todos os aliados.
export class HabilidadeDeCura extends Habilidade {
    // Cria a habilidade de cura.
    constructor(dados:DadosHabilidade, tipoAlvo:'aliado' | 'todosAliados') {
        super(dados, tipoAlvo);
    }

    // Categoria para a IA.
    public override get categoria():CategoriaHabilidade {
        return 'cura';
    }

    // Sugere o aliado com menor fração de vida, se ele estiver ferido o bastante.
    public override sugerirAlvo(usuario:Jogador, contexto:ContextoDeCombate):SugestaoDeUso {
        let maisFerido:Jogador | null = null;
        for (let aliado of contexto.aliadosDe(usuario)) {
            if (maisFerido === null || aliado.fracaoDeVida < maisFerido.fracaoDeVida) {
                maisFerido = aliado;
            }
        }
        if (!maisFerido || maisFerido.fracaoDeVida >= LIMITE_PARA_CURAR) return null;
        return { alvo: this.exigeAlvo ? maisFerido : null };
    }

    // Cura cada alvo vivo pelo valor da ficha.
    protected efetuar(usuario:Jogador, alvos:Jogador[], contexto:ContextoDeCombate):void {
        alvos.filter((alvo) => alvo.estaVivo()).forEach((alvo) => usuario.curar(alvo, this.valor, contexto));
    }
}

// Curandeiro: cura um aliado ou a si mesmo.
export class Cura extends HabilidadeDeCura {
    // Cria a Cura.
    constructor() {
        super(HABILIDADES.cura, 'aliado');
    }
}

// Curandeiro (nível 2): cura todos os aliados.
export class CuraEmGrupo extends HabilidadeDeCura {
    // Cria a Cura em Grupo.
    constructor() {
        super(HABILIDADES.curaEmGrupo, 'todosAliados');
    }
}

// Curandeiro: remove Veneno, Queimadura, Sangramento e a Marca da Cinza.
export class Purificar extends Habilidade {
    // Cria o Purificar.
    constructor() {
        super(HABILIDADES.purificar, 'aliado');
    }

    // Categoria para a IA.
    public override get categoria():CategoriaHabilidade {
        return 'purificacao';
    }

    // Sugere o aliado marcado pela Marca da Cinza; senão, qualquer aliado com efeito removível.
    public override sugerirAlvo(usuario:Jogador, contexto:ContextoDeCombate):SugestaoDeUso {
        const aliados = contexto.aliadosDe(usuario);
        const marcado = aliados.find((aliado) => aliado.efeitos.possui('Marca da Cinza'));
        const afetado = marcado ?? aliados.find((aliado) => aliado.efeitos.ativos.some((efeito) => efeito.removivelPorPurificar));
        return afetado ? { alvo: afetado } : null;
    }

    // Remove os efeitos e registra o que saiu.
    protected efetuar(_usuario:Jogador, alvos:Jogador[], contexto:ContextoDeCombate):void {
        for (const alvo of alvos) {
            const removidos = alvo.efeitos.purificar();
            const texto = removidos.length > 0 ? removidos.join(', ') : 'nada para remover';
            contexto.registro.registrar('efeito', `Purificar em ${alvo.nome}: ${texto}.`);
        }
    }
}

// Golpe forte de chefe: é anunciado no fim do turno anterior e resolvido no turno seguinte.
export class GolpeTelegrafado extends HabilidadeDeDano {
    // Cria o golpe telegrafado.
    constructor(dados:DadosHabilidade) {
        super(dados, 'inimigo');
    }
}

// Guerreiro: causa dano e atordoa o alvo por 1 turno.
export class GolpeAtordoante extends HabilidadeDeDano {
    // Cria o Golpe Atordoante.
    constructor() {
        super(HABILIDADES.golpeAtordoante);
    }

    // Categoria para a IA.
    public override get categoria():CategoriaHabilidade {
        return 'controle';
    }

    // Aplica o Stun.
    protected override aplicarEfeitosNoAlvo(usuario:Jogador, alvo:Jogador, contexto:ContextoDeCombate):void {
        alvo.efeitos.aplicar(new Atordoamento(usuario), contexto);
    }
}

// Guerreiro (nível 2): causa dano e aplica Sangramento.
export class GolpeDilacerante extends HabilidadeDeDano {
    // Cria o Golpe Dilacerante.
    constructor() {
        super(HABILIDADES.golpeDilacerante);
    }

    // Aplica o Sangramento.
    protected override aplicarEfeitosNoAlvo(usuario:Jogador, alvo:Jogador, contexto:ContextoDeCombate):void {
        alvo.efeitos.aplicar(new Sangramento(usuario), contexto);
    }
}

// Guerreiro: provoca todos os inimigos por 2 turnos e reduz o próprio dano recebido em 15%.
export class GritoDeGuerra extends Habilidade {
    // Cria o Grito de Guerra.
    constructor() {
        super(HABILIDADES.gritoDeGuerra, 'todosInimigos');
    }

    // Categoria para a IA.
    public override get categoria():CategoriaHabilidade {
        return 'provocacao';
    }

    // Provoca cada inimigo e protege o Guerreiro.
    protected efetuar(usuario:Jogador, alvos:Jogador[], contexto:ContextoDeCombate):void {
        alvos.forEach((inimigo) => inimigo.efeitos.aplicar(new Provocacao(usuario), contexto));
        const { percentual, duracao } = EFEITOS.reducaoGritoDeGuerra;
        usuario.efeitos.aplicar(new ReducaoDeDano(percentual, duracao, usuario), contexto);
    }
}

// Guardião Caído: golpe telegrafado em um alvo.
export class GolpeDevastador extends GolpeTelegrafado {
    // Cria o Golpe Devastador.
    constructor() {
        super(HABILIDADES.golpeDevastador);
    }
}

// Chefe da Raid: golpe telegrafado em um alvo.
export class GolpeEsmagador extends GolpeTelegrafado {
    // Cria o Golpe Esmagador.
    constructor() {
        super(HABILIDADES.golpeEsmagador);
    }
}

// Esqueleto: ataque que causa Sangramento.
export class LaminaEnferrujada extends HabilidadeDeDano {
    // Cria a Lâmina Enferrujada.
    constructor() {
        super(HABILIDADES.laminaEnferrujada);
    }

    // Aplica o Sangramento.
    protected override aplicarEfeitosNoAlvo(usuario:Jogador, alvo:Jogador, contexto:ContextoDeCombate):void {
        alvo.efeitos.aplicar(new Sangramento(usuario), contexto);
    }
}

// Chefe da Raid: marca um herói; se não for purificado em 2 turnos, a marca explode no grupo.
export class MarcaDaCinza extends Habilidade {
    // Cria a Marca da Cinza.
    constructor() {
        super(HABILIDADES.marcaDaCinza, 'inimigo');
    }

    // Categoria para a IA.
    public override get categoria():CategoriaHabilidade {
        return 'controle';
    }

    // Marca o alvo.
    protected efetuar(usuario:Jogador, alvos:Jogador[], contexto:ContextoDeCombate):void {
        alvos.forEach((alvo) => alvo.efeitos.aplicar(new EfeitoMarcaDaCinza(usuario), contexto));
    }
}

// Golem de Pedra: dano em todos os heróis.
export class PancadaSismica extends HabilidadeDeDano {
    // Cria a Pancada Sísmica.
    constructor() {
        super(HABILIDADES.pancadaSismica, 'todosInimigos');
    }
}

// Aranha Venenosa: ataque que aplica Veneno.
export class Picada extends HabilidadeDeDano {
    // Cria a Picada.
    constructor() {
        super(HABILIDADES.picada);
    }

    // Aplica o Veneno.
    protected override aplicarEfeitosNoAlvo(usuario:Jogador, alvo:Jogador, contexto:ContextoDeCombate):void {
        alvo.efeitos.aplicar(new Veneno(usuario), contexto);
    }
}

// Chefe da Raid: dano em área e Queimadura.
export class SoproFlamejante extends HabilidadeDeDano {
    private _usosAnteriores = 0;

    // Cria o Sopro Flamejante.
    constructor() {
        super(HABILIDADES.soproFlamejante, 'todosInimigos');
    }

    // Conta o uso depois de atingir todos, para a Brasa Persistente crescer no próximo.
    protected override efetuar(usuario:Jogador, alvos:Jogador[], contexto:ContextoDeCombate):void {
        super.efetuar(usuario, alvos, contexto);
        this._usosAnteriores += 1;
    }

    // Aplica a Queimadura com a duração crescente.
    protected override aplicarEfeitosNoAlvo(usuario:Jogador, alvo:Jogador, contexto:ContextoDeCombate):void {
        const duracao = EFEITOS.queimadura.duracao + this._usosAnteriores;
        alvo.efeitos.aplicar(new Queimadura(usuario, duracao), contexto);
    }
}

// Mago: causa dano e aplica Queimadura.
export class BolaDeFogo extends HabilidadeDeDano {
    // Cria a Bola de Fogo.
    constructor() {
        super(HABILIDADES.bolaDeFogo);
    }

    // Aplica a Queimadura.
    protected override aplicarEfeitosNoAlvo(usuario:Jogador, alvo:Jogador, contexto:ContextoDeCombate):void {
        alvo.efeitos.aplicar(new Queimadura(usuario), contexto);
    }
}

// Mago (nível 2): dano em todos os inimigos.
export class ChuvaDeMeteoros extends HabilidadeDeDano {
    // Cria a Chuva de Meteoros.
    constructor() {
        super(HABILIDADES.chuvaDeMeteoros, 'todosInimigos');
    }
}

// Mago: dano simples.
export class RaioArcano extends HabilidadeDeDano {
    // Cria o Raio Arcano.
    constructor() {
        super(HABILIDADES.raioArcano);
    }
}

// Paladino: provoca um inimigo por 2 turnos e reduz o próprio dano recebido em 30%.
export class ChamadoSagrado extends Habilidade {
    // Cria o Chamado Sagrado.
    constructor() {
        super(HABILIDADES.chamadoSagrado, 'inimigo');
    }

    // Categoria para a IA.
    public override get categoria():CategoriaHabilidade {
        return 'provocacao';
    }

    // Provoca o alvo e protege o Paladino.
    protected efetuar(usuario:Jogador, alvos:Jogador[], contexto:ContextoDeCombate):void {
        alvos.forEach((inimigo) => inimigo.efeitos.aplicar(new Provocacao(usuario), contexto));
        const { percentual, duracao } = EFEITOS.reducaoChamadoSagrado;
        usuario.efeitos.aplicar(new ReducaoDeDano(percentual, duracao, usuario), contexto);
    }
}

// Paladino (nível 2): fica imune a ataques até o fim do próximo turno.
export class Intocavel extends Habilidade {
    // Cria o Intocável.
    constructor() {
        super(HABILIDADES.intocavel, 'proprio');
    }

    // Categoria para a IA.
    public override get categoria():CategoriaHabilidade {
        return 'defesa';
    }

    // A IA só usa quando está abaixo da metade da vida.
    public override sugerirAlvo(usuario:Jogador):SugestaoDeUso {
        return usuario.fracaoDeVida < 0.5 ? { alvo: null } : null;
    }

    // Aplica a imunidade.
    protected efetuar(usuario:Jogador, _alvos:Jogador[], contexto:ContextoDeCombate):void {
        usuario.efeitos.aplicar(new EfeitoIntocavel(usuario), contexto);
    }
}

// Paladino: dano que ignora a defesa do alvo.
export class MarteloDoJulgamento extends HabilidadeDeDano {
    // Cria o Martelo do Julgamento.
    constructor() {
        super(HABILIDADES.marteloDoJulgamento, 'inimigo', true);
    }
}

// Inteligência artificial: como a máquina escolhe a ação de cada combatente.
import { type Habilidade, GolpeTelegrafado, type CategoriaHabilidade } from './habilidades.js';
import type { Jogador, Chefe } from './personagens.js';
import type { Acao, ContextoDeCombate } from './batalha.js';

// IA padrão dos inimigos: usa a primeira habilidade disponível e, senão, o ataque básico.
export class EstrategiaPorAmeaca implements EstrategiaCombate {
    private readonly _ameaca:TabelaAmeaca;

    // Cria a IA com a tabela de ameaça do inimigo.
    constructor(ameaca:TabelaAmeaca) {
        this._ameaca = ameaca;
    }

    // Escolhe habilidade e alvo do turno.
    public decidir(ator:Jogador, contexto:ContextoDeCombate):Acao {
        const alvo = this.escolherAlvo(ator, contexto);
        for (const habilidade of this.habilidadesConsideradas(ator)) {
            if (habilidade.motivoDeIndisponibilidade(ator)) continue;
            if (habilidade.tipoAlvo === 'inimigo') return { habilidade, alvo };
            if (habilidade.tipoAlvo === 'aliado') return { habilidade, alvo: ator };
            return { habilidade, alvo: null };
        }
        return { habilidade: ator.ataqueBasico, alvo };
    }

    // Habilidades que a estratégia aceita usar, em ordem de prioridade.
    protected habilidadesConsideradas(ator:Jogador):Habilidade[] {
        return ator.habilidades;
    }

    // Quem provoca; senão, o alvo preferido da estratégia.
    protected escolherAlvo(ator:Jogador, contexto:ContextoDeCombate):Jogador | null {
        const provocador = ator.efeitos.provocadorAtual();
        if (provocador && provocador.estaVivo()) return provocador;
        const herois = contexto.inimigosDe(ator);
        if (herois.length === 0) return null;
        return this.alvoPreferido(herois);
    }

    // O herói de maior ameaça; sem ameaça, o primeiro da equipe.
    protected alvoPreferido(herois:Jogador[]):Jogador {
        return this._ameaca.maisAmeacador(herois) ?? herois[0];
    }
}

// IA dos chefes.
export class EstrategiaChefe extends EstrategiaPorAmeaca {
    private readonly _chefe:Chefe;

    // Cria a IA do chefe.
    constructor(ameaca:TabelaAmeaca, chefe:Chefe) {
        super(ameaca);
        this._chefe = chefe;
    }

    // Resolve o golpe anunciado ou escolhe outra ação.
    public override decidir(ator:Jogador, contexto:ContextoDeCombate):Acao {
        const anunciado = this._chefe.consumirGolpeAnunciado();
        if (anunciado) {
            const alvo = this.alvoDoGolpe(anunciado.alvo, contexto);
            if (alvo) return { habilidade: anunciado.habilidade, alvo };
        }
        return super.decidir(ator, contexto);
    }

    // O golpe telegrafado nunca é usado sem anúncio.
    protected override habilidadesConsideradas(ator:Jogador):Habilidade[] {
        return ator.habilidades.filter((habilidade) => !(habilidade instanceof GolpeTelegrafado));
    }

    // Quem provoca desvia o golpe; se o alvo anunciado caiu, o chefe escolhe outro.
    private alvoDoGolpe(alvoAnunciado:Jogador, contexto:ContextoDeCombate):Jogador | null {
        const provocador = this._chefe.efeitos.provocadorAtual();
        if (provocador && provocador.estaVivo()) return provocador;
        return alvoAnunciado.estaVivo() ? alvoAnunciado : this._chefe.escolherAlvoDoGolpe(contexto);
    }
}

// Quem decide a ação de um combatente controlado pela máquina (padrão Strategy).
export interface EstrategiaCombate {
    // Escolhe a ação do turno.
    decidir(ator:Jogador, contexto:ContextoDeCombate):Acao;
}

// Bot iniciante: usa a primeira habilidade disponível que faça sentido.
export class EstrategiaHeroiIniciante implements EstrategiaCombate {
    // Escolhe a ação do turno.
    public decidir(ator:Jogador, contexto:ContextoDeCombate):Acao {
        for (const habilidade of ator.habilidades) {
            if (habilidade.motivoDeIndisponibilidade(ator)) continue;
            const sugestao = habilidade.sugerirAlvo(ator, contexto);
            if (sugestao) return { habilidade, alvo: sugestao.alvo };
        }
        return { habilidade: ator.ataqueBasico, alvo: ator.ataqueBasico.sugerirAlvo(ator, contexto)?.alvo ?? null };
    }
}

// Bot atento para heróis: reage ao que a tela mostra antes de agir como o iniciante.
export class EstrategiaHeroiAtenta extends EstrategiaHeroiIniciante {
    // Tenta uma reação; se nenhuma servir, age como o iniciante.
    public override decidir(ator:Jogador, contexto:ContextoDeCombate):Acao {
        return this.reagirAoGolpeAnunciado(ator, contexto) ?? this.salvarAliadoMarcado(ator, contexto) ?? super.decidir(ator, contexto);
    }

    // Stun no chefe que anunciou; senão, provoca para tirar o golpe de um aliado.
    private reagirAoGolpeAnunciado(ator:Jogador, contexto:ContextoDeCombate):Acao | null {
        const chefe = contexto.inimigosDe(ator).find((inimigo) => inimigo.golpeAnunciado !== null);
        if (!chefe) return null;
        const atordoar = this.habilidadePronta(ator, 'controle', chefe, contexto);
        if (atordoar) return { habilidade: atordoar, alvo: chefe };
        if (chefe.golpeAnunciado?.alvo === ator) return null;
        const provocar = this.habilidadePronta(ator, 'provocacao', chefe, contexto);
        if (!provocar) return null;
        return { habilidade: provocar, alvo: provocar.exigeAlvo ? chefe : null };
    }

    // Purifica quem estiver com a Marca da Cinza.
    private salvarAliadoMarcado(ator:Jogador, contexto:ContextoDeCombate):Acao | null {
        const marcado = contexto.aliadosDe(ator).find((aliado) => aliado.efeitos.possui('Marca da Cinza'));
        if (!marcado) return null;
        const purificar = this.habilidadePronta(ator, 'purificacao', marcado, contexto);
        return purificar ? { habilidade: purificar, alvo: marcado } : null;
    }

    // Habilidade da categoria, fora de recarga e que aceita o alvo.
    private habilidadePronta(
        ator:Jogador,
        categoria:CategoriaHabilidade,
        alvo:Jogador,
        contexto:ContextoDeCombate,
    ):Habilidade | null {
        return (
            ator.habilidades.find(
                (habilidade) =>
                    habilidade.categoria === categoria &&
                    !habilidade.motivoDeIndisponibilidade(ator) &&
                    (!habilidade.exigeAlvo || habilidade.alvosValidos(ator, contexto).includes(alvo)),
            ) ?? null
        );
    }
}

// IA da Aranha Venenosa: ignora a ameaça e foca o herói com menos vida (provocação ainda vale).
export class EstrategiaMenorVida extends EstrategiaPorAmeaca {
    // O herói com menos vida.
    protected override alvoPreferido(herois:Jogador[]):Jogador {
        let menorVida = herois[0];
        for (let heroi of herois) {
            if (heroi.vida < menorVida.vida) {
                menorVida = heroi;
            }
        }
        return menorVida;
    }
}

// Lista invisível de ameaça de um inimigo: cada herói acumula pontos ao causar dano ou curar.
export class TabelaAmeaca {
    private readonly _pontos = new Map<Jogador, number>();

    // Soma pontos de ameaça a um combatente.
    public registrar(combatente:Jogador, pontos:number):void {
        this._pontos.set(combatente, this.pontosDe(combatente) + pontos);
    }

    // Pontos de ameaça acumulados pelo combatente.
    public pontosDe(combatente:Jogador):number {
        return this._pontos.get(combatente) ?? 0;
    }

    // O candidato com mais ameaça.
    public maisAmeacador(candidatos:Jogador[]):Jogador | null {
        let escolhido:Jogador | null = null;
        for (const candidato of candidatos) {
            if (this.pontosDe(candidato) > (escolhido ? this.pontosDe(escolhido) : 0)) escolhido = candidato;
        }
        return escolhido;
    }
}

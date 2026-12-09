// Porta de entrada da tela: contas, início das batalhas e turnos.
import { PROGRESSAO, CLASSES, type ClasseHeroi, type Papel } from './balanceamento.js';
import { AcaoInvalidaError, JogadorDuplicadoError, JogadorNaoEncontradoError } from './excecoes.js';
import type { Habilidade, TipoAlvo } from './habilidades.js';
import { type EstrategiaCombate, EstrategiaHeroiAtenta, EstrategiaHeroiIniciante } from './ia.js';
import { Assassino, Barbaro, Curandeiro, Guerreiro, Mago, Paladino, Personagem, type Jogador } from './personagens.js';
import { type Equipe, type MotorDeTurnos, Encontro, Masmorra, type ModoBatalha, type ModoComposicao, type ResultadoValidacaoComposicao, RegistroDeCombate, type OuvinteDeEventos, type RegistroDeAcao, type ResultadoDeEstagio, type AoConcluirEncontro, Duelo, Raid, validarComposicaoDeClasses } from './batalha.js';

// Regras de progressão: converte XP acumulado em nível.
export class Progressao {
    // Nível correspondente ao XP acumulado.
    public static nivelPorXp(xp:number):number {
        let nivel = 1;
        PROGRESSAO.xpPorNivel.forEach((minimo, indice) => {
            if (xp >= minimo) nivel = indice + 1;
        });
        return nivel;
    }
}

// Dados salvos de um personagem da conta.
export interface DadosPersonagem {
    classe:ClasseHeroi;
    nome:string;
    xp:number;
}

// Formato salvo de uma conta.
export interface DadosConta {
    id:string;
    personagens:DadosPersonagem[];
}

// Conta de jogador, identificada pelo ID digitado.
export class Conta {
    private readonly _id:string;
    private readonly _personagens:Map<ClasseHeroi, DadosPersonagem>;

    // Cria a conta com o ID digitado.
    constructor(id:string, personagens:DadosPersonagem[] = []) {
        const idLimpo = id.trim();
        if (!idLimpo) throw new AcaoInvalidaError('informe um ID para a conta.');
        this._id = idLimpo;
        this._personagens = new Map(personagens.map((dados) => [dados.classe, { ...dados }]));
    }

    // Recria uma conta a partir dos dados salvos.
    public static deDados(dados:DadosConta):Conta {
        return new Conta(dados.id, dados.personagens);
    }

    // ID da conta.
    public get id():string {
        return this._id;
    }

    // Personagens da conta, na ordem em que foram cadastrados.
    public get personagens():DadosPersonagem[] {
        return [...this._personagens.values()].map((dados) => ({ ...dados }));
    }

    // Cadastra um personagem.
    public adicionarPersonagem(classe:ClasseHeroi, nome:string):void {
        if (this._personagens.has(classe)) throw new JogadorDuplicadoError(`um ${CLASSES[classe].nomeExibicao} na conta ${this._id}`);
        const nomeLimpo = nome.trim() || CLASSES[classe].nomeExibicao;
        this._personagens.set(classe, { classe, nome: nomeLimpo, xp: 0 });
    }

    // Dados de um personagem da conta.
    public buscarPersonagem(classe:ClasseHeroi):DadosPersonagem {
        const dados = this._personagens.get(classe);
        if (!dados) throw new JogadorNaoEncontradoError(`${CLASSES[classe].nomeExibicao} da conta ${this._id}`);
        return { ...dados };
    }

    // Nível atual do personagem, derivado do XP.
    public nivelDe(classe:ClasseHeroi):number {
        return Progressao.nivelPorXp(this.buscarPersonagem(classe).xp);
    }

    // Soma XP a um personagem.
    public adicionarXp(classe:ClasseHeroi, xp:number):void {
        const dados = this._personagens.get(classe);
        if (!dados) throw new JogadorNaoEncontradoError(`${CLASSES[classe].nomeExibicao} da conta ${this._id}`);
        dados.xp += xp;
    }

    // Dados para salvar.
    public paraDados():DadosConta {
        return { id: this._id, personagens: this.personagens };
    }
}

// Cria o herói certo a partir da classe salva na conta.
export class FabricaDePersonagens {
    // Cria um herói.
    public static criar(classe:ClasseHeroi, id:string, nome:string, nivel:number):Personagem {
        switch (classe) {
            case 'Guerreiro':
                return new Guerreiro(id, nome, nivel);
            case 'Paladino':
                return new Paladino(id, nome, nivel);
            case 'Curandeiro':
                return new Curandeiro(id, nome, nivel);
            case 'Mago':
                return new Mago(id, nome, nivel);
            case 'Barbaro':
                return new Barbaro(id, nome, nivel);
            case 'Assassino':
                return new Assassino(id, nome, nivel);
        }
    }
}

// Onde as contas ficam salvas (Princípio da Inversão de Dependência).
export interface RepositorioDeContas {
    // Busca a conta pelo ID; null se não existe.
    buscar(id:string):Conta | null;
    // Salva ou atualiza a conta.
    salvar(conta:Conta):void;
}

// Repositório em memória, para testes.
export class RepositorioEmMemoria implements RepositorioDeContas {
    private readonly _dados = new Map<string, string>();

    // Busca a conta pelo ID.
    public buscar(id:string):Conta | null {
        const dados = this._dados.get(id.trim());
        return dados ? Conta.deDados(JSON.parse(dados)) : null;
    }

    // Salva uma cópia da conta.
    public salvar(conta:Conta):void {
        this._dados.set(conta.id, JSON.stringify(conta.paraDados()));
    }
}

// Repositório que salva as contas no `localStorage` do navegador.
export class RepositorioLocalStorage implements RepositorioDeContas {
    private readonly _chave:string;
    private readonly _armazenamento:Storage;

    // Cria o repositório no localStorage.
    constructor(armazenamento:Storage = globalThis.localStorage, chave = 'abismo-de-eldrath:contas') {
        this._armazenamento = armazenamento;
        this._chave = chave;
    }

    // Busca a conta pelo ID.
    public buscar(id:string):Conta | null {
        const dados = this.lerTodas()[id.trim()];
        return dados ? Conta.deDados(dados) : null;
    }

    // Salva ou atualiza a conta.
    public salvar(conta:Conta):void {
        const todas = this.lerTodas();
        todas[conta.id] = conta.paraDados();
        this._armazenamento.setItem(this._chave, JSON.stringify(todas));
    }

    // Lê todas as contas salvas.
    private lerTodas():Record<string, DadosConta> {
        try {
            return JSON.parse(this._armazenamento.getItem(this._chave) ?? '{}') as Record<string, DadosConta>;
        } catch {
            return {};
        }
    }
}

// Converte objetos do domínio nos formatos simples de `EstadoParaTela`.
export class ConversorParaTela {
    // Ficha de uma classe para o cadastro, com todas as habilidades (inclusive as de nível 2).
    public static classe(classe:ClasseHeroi):ClasseParaTela {
        const ficha = CLASSES[classe];
        const exemplo = FabricaDePersonagens.criar(classe, 'exemplo', ficha.nomeExibicao, PROGRESSAO.nivelDoDuelo);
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
    public static conta(conta:Conta):ContaParaTela {
        return {
            id: conta.id,
            personagens: conta.personagens.map((dados) => {
                const nivel = conta.nivelDe(dados.classe);
                return { classe: dados.classe, nome: dados.nome, nivel, xp: dados.xp, xpProximoNivel: PROGRESSAO.xpPorNivel[nivel] ?? null };
            }),
        };
    }

    // Estado completo da arena.
    public static estado(modo:ModoBatalha):EstadoDaBatalha {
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
            estagio: modo instanceof Masmorra ? { atual: modo.estagioAtual, total: modo.totalDeEstagios, xpAcumulado: modo.xpAcumulado } : null,
            estagioPendente: modo instanceof Masmorra ? modo.estagioPendente : null,
            resultado: resultado ? {
                vencedor: resultado.vencedora?.nome ?? null,
                motivo: resultado.motivo,
                ladoVencedor: resultado.vencedora === equipeA ? 0 : resultado.vencedora === equipeB ? 1 : null,
                // XP que cada herói recebeu ao encerrar o encontro (o Duelo não concede XP).
                xpPorHeroi: modo instanceof Encontro ? modo.xpGanhoConcedido : 0,
            } : null,
            ultimaAcao: motor.ultimaAcao,
        };
    }

    // Ações do combatente da vez: ataque básico primeiro, depois as habilidades liberadas.
    public static acoes(motor:MotorDeTurnos):AcaoParaTela[] {
        const ator = motor.combatenteDaVez;
        if (!ator) return [];
        return [ator.ataqueBasico, ...ator.habilidades].map((habilidade) => ConversorParaTela.acao(habilidade, ator, motor));
    }

    // Uma ação com disponibilidade e alvos válidos.
    private static acao(habilidade:Habilidade, ator:Jogador, motor:MotorDeTurnos):AcaoParaTela {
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
    private static equipe(equipe:Equipe, motor:MotorDeTurnos):EquipeParaTela {
        const primeiro = equipe.membros[0];
        return {
            nome: equipe.nome,
            controladaPeloJogador: primeiro !== undefined && equipe.estrategiaDe(primeiro) === null,
            membros: equipe.membros.map((membro) => ConversorParaTela.combatente(membro, motor)),
        };
    }

    // Um combatente com vida e status.
    private static combatente(combatente:Jogador, motor:MotorDeTurnos):CombatenteParaTela {
        return {
            id: combatente.id,
            nome: combatente.nome,
            tipo: combatente.tipo,
            nivel: combatente instanceof Personagem ? combatente.nivel : null,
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
    private static avisos(modo:ModoBatalha, combatentes:Jogador[]):string[] {
        const avisos:string[] = [];
        const avisoDoAmbiente = modo.cenario.avisoAtual(modo.motor.rodada);
        if (avisoDoAmbiente) avisos.push(avisoDoAmbiente);
        for (const combatente of combatentes.filter((c) => c.estaVivo())) {
            const golpe = combatente.golpeAnunciado;
            if (golpe) avisos.push(`${combatente.nome} vai usar ${golpe.habilidade.nome} em ${golpe.alvo.nome} (${golpe.habilidade.valor} de dano).`);
            const marca = combatente.efeitos.buscar('Marca da Cinza');
            if (marca) avisos.push(`Marca da Cinza em ${combatente.nome}: explode em ${marca.duracao} turno(s). Use Purificar!`);
        }
        return avisos;
    }
}

// Formatos simples que o Jogo entrega para a tela.

// Uma habilidade para exibir em cartão ou botão.
export interface HabilidadeParaTela {
    nome:string;
    descricao:string;
    recarga:number;
    nivelDeDesbloqueio:number;
}

// Uma classe disponível no cadastro.
export interface ClasseParaTela {
    classe:ClasseHeroi;
    nome:string;
    papel:Papel;
    vida:number;
    ataque:number;
    defesa:number;
    velocidade:number;
    habilidades:HabilidadeParaTela[];
}

// Um personagem cadastrado na conta.
export interface PersonagemParaTela {
    classe:ClasseHeroi;
    nome:string;
    nivel:number;
    xp:number;
    // XP total para o próximo nível, ou null no nível máximo.
    xpProximoNivel:number | null;
}

// Resumo de uma conta.
export interface ContaParaTela {
    id:string;
    personagens:PersonagemParaTela[];
}

// Um efeito ativo, para o ícone de status.
export interface EfeitoParaTela {
    nome:string;
    turnosRestantes:number;
    cargas:number;
    // Quem aplicou (ex.: quem está provocando).
    aplicadoPor:string | null;
}

// Um combatente na arena.
export interface CombatenteParaTela {
    id:string;
    nome:string;
    tipo:string;
    nivel:number | null;
    vida:number;
    vidaMaxima:number;
    estaVivo:boolean;
    ehDaVez:boolean;
    // Turnos que faltam para cada habilidade liberada voltar (0 = pronta).
    recargas:{ nome: string; restante: number }[];
    efeitos:EfeitoParaTela[];
}

// Um lado da arena.
export interface EquipeParaTela {
    nome:string;
    controladaPeloJogador:boolean;
    membros:CombatenteParaTela[];
}

// Uma ação possível para o combatente da vez.
export interface AcaoParaTela {
    nome:string;
    descricao:string;
    disponivel:boolean;
    // Por que não pode ser usada agora, ou null.
    motivo:string | null;
    recargaRestante:number;
    // Turnos de recarga que a habilidade ganha ao ser usada (0 no ataque básico).
    recargaTotal:number;
    tipoAlvo:TipoAlvo;
    // Alvos que podem ser escolhidos; vazio quando a habilidade não exige alvo.
    alvosValidos:{ id: string; nome: string }[];
}

// Tudo o que a arena precisa desenhar.
export interface EstadoDaBatalha {
    modo:string;
    ambiente:{ nome: string; descricao: string };
    rodada:number;
    // IDs na ordem da rodada atual (fila de turnos).
    filaDeTurnos:string[];
    idDaVez:string | null;
    aguardandoJogador:boolean;
    equipes:[EquipeParaTela, EquipeParaTela];
    // Faixa de aviso: golpe anunciado, Marca da Cinza etc.
    avisos:string[];
    // Progresso na Masmorra, quando for o caso.
    estagio:{ atual: number; total: number; xpAcumulado: number } | null;
    // Estágio da Masmorra vencido aguardando o jogador avançar.
    estagioPendente:ResultadoDeEstagio | null;
    resultado:{
        vencedor: string | null;
        motivo: string;
        // Índice da equipe vencedora em `equipes` (0 = heróis/desafiante), ou null no empate.
        ladoVencedor: 0 | 1 | null;
        // XP creditado a cada herói no fim do encontro.
        xpPorHeroi: number;
    } | null;
    // Última ação resolvida pelo motor, para a tela sincronizar as animações.
    ultimaAcao:RegistroDeAcao | null;
}

// Quem controla um lado: o jogador ou uma das IAs.
export type ControleDoLado = 'jogador' | 'ia-iniciante' | 'ia-atenta';

// Um herói escolhido de uma conta.
export interface EscolhaDeHeroi {
    idConta:string;
    classe:ClasseHeroi;
}

// Porta de entrada do jogo: a única classe que a tela precisa usar.
export class Jogo {
    private readonly _repositorio:RepositorioDeContas;
    private readonly _ouvintes:OuvinteDeEventos[] = [];
    private _modo:ModoBatalha | null = null;

    // Cria o jogo com o repositório de contas.
    constructor(repositorio:RepositorioDeContas) {
        this._repositorio = repositorio;
    }

    // ---------- Cadastro ----------

    // Classes disponíveis, com atributos e habilidades, para a tela de cadastro.
    public listarClasses():ClasseParaTela[] {
        return (Object.keys(CLASSES) as ClasseHeroi[]).map((classe) => ConversorParaTela.classe(classe));
    }

    // A interface consulta as mesmas regras usadas pelos modos ao iniciar uma batalha.
    public validarComposicao(modo:ModoComposicao, classes:readonly ClasseHeroi[]):ResultadoValidacaoComposicao {
        return validarComposicaoDeClasses(modo, classes);
    }

    // Cria uma conta nova.
    public criarConta(id:string):ContaParaTela {
        const conta = new Conta(id);
        if (this._repositorio.buscar(conta.id)) throw new JogadorDuplicadoError(`a conta "${conta.id}"`);
        this._repositorio.salvar(conta);
        return ConversorParaTela.conta(conta);
    }

    // Abre uma conta existente.
    public abrirConta(id:string):ContaParaTela {
        return ConversorParaTela.conta(this.buscarConta(id));
    }

    public temConta(id:string):boolean {
        return this._repositorio.buscar(id) !== null;
    }

    public exportarConta(id:string):DadosConta {
        return this.buscarConta(id).paraDados();
    }

    public importarConta(dados:DadosConta, novoId = dados.id):void {
        if (this._repositorio.buscar(novoId)) throw new JogadorDuplicadoError(`a conta "${novoId}"`);
        const conta = Conta.deDados({ ...dados, id: novoId });
        this._repositorio.salvar(conta);
    }

    // Cadastra um personagem na conta (no máximo um por classe).
    public cadastrarPersonagem(idConta:string, classe:ClasseHeroi, nome:string):ContaParaTela {
        const conta = this.buscarConta(idConta);
        conta.adicionarPersonagem(Jogo.validarClasse(classe), nome);
        this._repositorio.salvar(conta);
        return ConversorParaTela.conta(conta);
    }

    // ---------- Início das batalhas ----------

    // Começa um Duelo.
    public iniciarDuelo(
        desafiante:EscolhaDeHeroi,
        desafiado:EscolhaDeHeroi,
        controleDesafiado:ControleDoLado = 'ia-atenta',
        controleDesafiante:ControleDoLado = 'jogador',
    ):EstadoDaBatalha {
        const registro = this.novoRegistro();
        const heroiA = this.criarHeroi(desafiante, PROGRESSAO.nivelDoDuelo);
        const heroiB = this.criarHeroi(desafiado, PROGRESSAO.nivelDoDuelo);
        const duelo = new Duelo(heroiA, heroiB, registro, Jogo.estrategia(controleDesafiado), Jogo.estrategia(controleDesafiante));
        return this.comecar(duelo);
    }

    // Começa uma Raid com 4 heróis da conta.
    public iniciarRaid(idConta:string, classes:ClasseHeroi[], controle:ControleDoLado = 'jogador'):EstadoDaBatalha {
        const herois = this.heroisDaConta(idConta, classes);
        return this.comecar(new Raid(herois, this.novoRegistro(), this.salvarXp(idConta), Jogo.estrategia(controle)));
    }

    // Começa uma Masmorra com 2 heróis da conta.
    public iniciarMasmorra(
        idConta:string,
        classes:ClasseHeroi[],
        controle:ControleDoLado = 'jogador',
        estagioInicial = 1,
        xpAcumulado = 0,
        pausarEntreEstagios = false,
    ):EstadoDaBatalha {
        const herois = this.heroisDaConta(idConta, classes);
        return this.comecar(new Masmorra(
            herois, this.novoRegistro(), this.salvarXp(idConta), Jogo.estrategia(controle), estagioInicial, xpAcumulado, pausarEntreEstagios,
        ));
    }

    // Avança a Masmorra para o próximo estágio depois da tela de estágio concluído.
    public avancarEstagio():EstadoDaBatalha {
        const modo = this.modoAtual();
        if (!(modo instanceof Masmorra)) throw new AcaoInvalidaError('só a Masmorra tem estágios.');
        modo.avancarParaProximoEstagio();
        return this.estadoDaBatalha();
    }

    // ---------- Turnos ----------

    // Estado atual da arena.
    public estadoDaBatalha():EstadoDaBatalha {
        return ConversorParaTela.estado(this.modoAtual());
    }

    // Ações do combatente da vez, com motivo de bloqueio e alvos válidos.
    public acoesDisponiveis():AcaoParaTela[] {
        return ConversorParaTela.acoes(this.modoAtual().motor);
    }

    // Executa a ação do jogador.
    public executarAcao(nomeHabilidade:string, idAlvo:string | null = null):EstadoDaBatalha {
        const motor = this.modoAtual().motor;
        const ator = motor.combatenteDaVez;
        if (!ator || !motor.aguardandoJogador) throw new AcaoInvalidaError('não é a vez do jogador.');
        const habilidade = [ator.ataqueBasico, ...ator.habilidades].find((h) => h.nome === nomeHabilidade);
        if (!habilidade) throw new JogadorNaoEncontradoError(nomeHabilidade);
        const alvo = idAlvo === null ? null : this.buscarCombatente(idAlvo);
        motor.executarAcao({ habilidade, alvo });
        return this.estadoDaBatalha();
    }

    // Executa um turno da máquina.
    public avancarTurnoIA():EstadoDaBatalha {
        this.modoAtual().motor.avancarTurnoIA();
        return this.estadoDaBatalha();
    }

    // Executa turnos da máquina até ser a vez do jogador ou a partida acabar.
    public avancarAteVezDoJogador():EstadoDaBatalha {
        const modo = this.modoAtual();
        while (!modo.terminou && !modo.motor.aguardandoJogador && !(modo instanceof Masmorra && modo.estagioPendente)) modo.motor.avancarTurnoIA();
        return this.estadoDaBatalha();
    }

    // Ouve os eventos do registro de combate (log da tela).
    public aoRegistrarEvento(ouvinte:OuvinteDeEventos):() => void {
        this._ouvintes.push(ouvinte);
        return () => {
            const indice = this._ouvintes.indexOf(ouvinte);
            if (indice >= 0) this._ouvintes.splice(indice, 1);
        };
    }

    // ---------- Apoio ----------

    // Inicia o modo e devolve o primeiro estado.
    private comecar(modo:ModoBatalha):EstadoDaBatalha {
        modo.iniciar();
        this._modo = modo;
        return this.estadoDaBatalha();
    }

    // Registro novo que repassa os eventos para os ouvintes do jogo.
    private novoRegistro():RegistroDeCombate {
        const registro = new RegistroDeCombate();
        registro.assinar((evento) => this._ouvintes.forEach((ouvinte) => ouvinte(evento)));
        return registro;
    }

    // Modo em andamento.
    private modoAtual():ModoBatalha {
        if (!this._modo) throw new AcaoInvalidaError('nenhuma batalha em andamento.');
        return this._modo;
    }

    // Conta pelo ID ou erro.
    private buscarConta(id:string):Conta {
        const conta = this._repositorio.buscar(id);
        if (!conta) throw new JogadorNaoEncontradoError(`conta ${id}`);
        return conta;
    }

    // Cria o herói salvo na conta, no nível indicado.
    private criarHeroi(escolha:EscolhaDeHeroi, nivel:number):Personagem {
        const conta = this.buscarConta(escolha.idConta);
        const dados = conta.buscarPersonagem(Jogo.validarClasse(escolha.classe));
        return FabricaDePersonagens.criar(dados.classe, `${conta.id}:${dados.classe}`, dados.nome, nivel);
    }

    // Cria os heróis da conta, cada um no nível salvo.
    private heroisDaConta(idConta:string, classes:ClasseHeroi[]):Personagem[] {
        const conta = this.buscarConta(idConta);
        return classes.map((classe) => this.criarHeroi({ idConta, classe }, conta.nivelDe(Jogo.validarClasse(classe))));
    }

    // Função que soma o XP ganho e salva a conta no fim do encontro.
    private salvarXp(idConta:string):AoConcluirEncontro {
        return (xpGanho, herois) => {
            if (xpGanho <= 0) return;
            const conta = this.buscarConta(idConta);
            herois.forEach((heroi) => conta.adicionarXp(heroi.classe, xpGanho));
            this._repositorio.salvar(conta);
        };
    }

    // Busca um combatente da luta atual pelo ID.
    private buscarCombatente(id:string) {
        const [equipeA, equipeB] = this.modoAtual().motor.equipes;
        const combatente = [...equipeA.membros, ...equipeB.membros].find((membro) => membro.id === id);
        if (!combatente) throw new JogadorNaoEncontradoError(id);
        return combatente;
    }

    // Garante que a classe vinda da tela existe.
    private static validarClasse(classe:string):ClasseHeroi {
        if (!(classe in CLASSES)) throw new AcaoInvalidaError(`a classe "${classe}" não existe.`);
        return classe as ClasseHeroi;
    }

    // Estratégia correspondente ao controle escolhido.
    private static estrategia(controle:ControleDoLado):EstrategiaCombate | null {
        if (controle === 'ia-iniciante') return new EstrategiaHeroiIniciante();
        if (controle === 'ia-atenta') return new EstrategiaHeroiAtenta();
        return null;
    }
}

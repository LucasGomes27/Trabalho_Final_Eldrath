// Erros de regra do jogo, com mensagem pronta para mostrar na tela.

// Base de todas as exceções do jogo.
export abstract class ArenaError extends Error {
    // Cria a exceção com a mensagem que será exibida na tela.
    constructor(mensagem:string) {
        super(mensagem);
        this.name = new.target.name;
    }
}

// Lançada quando uma ação não pode ser feita agora (alvo errado, vida insuficiente, fora do turno).
export class AcaoInvalidaError extends ArenaError {
    // Cria o erro com o motivo da recusa.
    constructor(motivo:string) {
        super(`Ação inválida: ${motivo}`);
    }
}

// Lançada quando a equipe ou o modo de batalha não cumpre as regras de montagem.
export class BatalhaInvalidaError extends ArenaError {
    // Cria o erro com o motivo da batalha inválida.
    constructor(motivo:string) {
        super(`Batalha inválida: ${motivo}`);
    }
}

// Lançada ao usar uma habilidade que ainda está em recarga.
export class HabilidadeEmRecargaError extends ArenaError {
    private readonly _turnosRestantes:number;

    // Cria o erro com os turnos que faltam.
    constructor(habilidade:string, turnosRestantes:number) {
        super(`${habilidade} está em recarga: faltam ${turnosRestantes} turno(s).`);
        this._turnosRestantes = turnosRestantes;
    }

    // Turnos que faltam para a habilidade ficar disponível.
    public get turnosRestantes():number {
        return this._turnosRestantes;
    }
}

// Lançada quando um combatente derrotado tenta agir ou é escolhido como alvo.
export class JogadorDerrotadoError extends ArenaError {
    // Cria o erro com o nome do derrotado.
    constructor(nome:string) {
        super(`${nome} já foi derrotado. Escolha outro alvo ou outra ação.`);
    }
}

// Lançada ao cadastrar uma conta com ID já usado ou uma classe que a conta já possui.
export class JogadorDuplicadoError extends ArenaError {
    // Cria o erro dizendo o que foi duplicado.
    constructor(descricao:string) {
        super(`Cadastro duplicado: já existe ${descricao}.`);
    }
}

// Lançada quando um ID de conta, personagem ou alvo não existe.
export class JogadorNaoEncontradoError extends ArenaError {
    // Cria o erro com o ID procurado.
    constructor(identificador:string) {
        super(`Não encontramos "${identificador}". Confira o ID digitado.`);
    }
}

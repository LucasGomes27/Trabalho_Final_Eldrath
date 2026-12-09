// Todos os números do jogo, tirados da planilha. Valores ainda abertos têm "A CALIBRAR".

// Classes jogáveis disponíveis no cadastro.
export type ClasseHeroi = 'Guerreiro' | 'Paladino' | 'Curandeiro' | 'Mago' | 'Barbaro' | 'Assassino';

// Papel de cada classe, usado para validar a composição das equipes.
export type Papel = 'tanque' | 'suporte' | 'dano';

// Atributos base de qualquer combatente.
export interface Atributos {
    vida:number;
    ataque:number;
    defesa:number;
    velocidade:number;
}

// Atributos e papel de cada classe de herói (aba Classes).
export const CLASSES:Record<ClasseHeroi, Atributos & { papel: Papel; nomeExibicao: string }> = {
    Guerreiro: { nomeExibicao: 'Guerreiro', papel: 'tanque', vida: 110, ataque: 16, defesa: 6, velocidade: 5 },
    Paladino: { nomeExibicao: 'Paladino', papel: 'tanque', vida: 115, ataque: 17, defesa: 7, velocidade: 3 },
    Curandeiro: { nomeExibicao: 'Curandeiro', papel: 'suporte', vida: 95, ataque: 12, defesa: 4, velocidade: 5 },
    Mago: { nomeExibicao: 'Mago', papel: 'dano', vida: 85, ataque: 12, defesa: 3, velocidade: 6 },
    Barbaro: { nomeExibicao: 'Bárbaro', papel: 'dano', vida: 95, ataque: 16, defesa: 4, velocidade: 5 },
    Assassino: { nomeExibicao: 'Assassino', papel: 'dano', vida: 90, ataque: 19, defesa: 3, velocidade: 9 },
};

// Regras gerais (aba Regras).
export const REGRAS = {
    // Dano líquido nunca fica abaixo deste valor depois da defesa.
    danoMinimo: 1,
    // Rodadas máximas por luta (Duelo e Raid) ou por estágio (Masmorra).
    limiteDeRodadas: 30,
};

// Passivas das classes.
export const PASSIVAS = {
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
export const EFEITOS = {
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

// Definição numérica de uma habilidade (aba Habilidades).
export interface DadosHabilidade {
    nome:string;
    descricao:string;
    recarga:number;
    valor:number;
    nivel:number;
}

// Habilidades de heróis e inimigos (aba Habilidades e aba Inimigos).
export const HABILIDADES = {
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
export const INIMIGOS = {
    esqueleto: { nome: 'Esqueleto', vida: 60, ataque: 13, defesa: 4, velocidade: 5, iniciativa: 5, vidaAoReagrupar: 0.3 },
    aranhaVenenosa: { nome: 'Aranha Venenosa', vida: 45, ataque: 11, defesa: 2, velocidade: 8, iniciativa: 8 },
    golemDePedra: { nome: 'Golem de Pedra', vida: 100, ataque: 14, defesa: 8, velocidade: 2, iniciativa: 2 },
    guardiaoCaido: { nome: 'Guardião Caído', vida: 220, ataque: 18, defesa: 6, velocidade: 4, iniciativa: 10 },
    // A CALIBRAR: vida 400 (planilha) contra cerca de 500 (PDF).
    chefeDaRaid: { nome: 'Chefe da Raid', vida: 400, ataque: 20, defesa: 7, velocidade: 10, iniciativa: 10 },
};

// Regras exclusivas dos chefes.
export const CHEFES = {
    // Fase de Ira: abaixo desta fração de vida o chefe causa mais dano.
    faseDeIraLimiteVida: 0.5,
    faseDeIraBonus: 0.2,
};

// Pontos de ameaça por dano e por cura. A CALIBRAR.
export const AMEACA = {
    porPontoDeDano: 1,
    porPontoDeCura: 2,
};

// Ambientes de cada modo (aba Ambientes).
export const AMBIENTES = {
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
export const PROGRESSAO = {
    // XP acumulado mínimo de cada nível; o índice 0 é o nível 1.
    xpPorNivel: [0, 5, 10],
    // Nível usado no Duelo (todos entram no máximo jogável).
    nivelDoDuelo: 2,
    xpPorEstagioDaMasmorra: [1, 2, 2],
    xpPorRaidVencida: 5,
};

// Regras da Masmorra.
export const MASMORRA = {
    // Vida recuperada (fração da máxima) ao vencer um estágio.
    recuperacaoAoVencerEstagio: 0.15,
    // Vida com que o herói caído volta no próximo estágio. A CALIBRAR.
    vidaAoReviver: 0.25,
};

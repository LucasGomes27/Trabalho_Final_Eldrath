export type CharacterId = "guerreiro" | "mago" | "curandeiro" | "paladino" | "barbaro" | "assassino";
export type EnemyId = "esqueleto" | "aranha" | "golem" | "guardiao" | "eldrath";
export type MapId = "arena" | "covil" | "cripta";
export type ModeId = "duelo" | "raid" | "masmorra";
export type RoleType = "tank" | "healer" | "damage";

export interface CharacterStats { hp: number; atk: number; def: number; speed: number }
export interface CharacterSkill {
  name: string; unlock: string; cooldown: number; value: string; target: string;
  effect: string; note: string;
}
export interface CharacterData {
  id: CharacterId; name: string; role: string; roleType: RoleType; sprite: string;
  spriteCols: number; spriteRows: number; stats: CharacterStats; lore: string;
  passive: string; skills: CharacterSkill[];
}
export interface EnemyData {
  id: EnemyId; name: string; type: string; sprite: string; spriteCols: number; spriteRows: number;
  stats: CharacterStats & { initiative?: number }; lore: string; ability: string; behavior: string;
}
export interface MapData { id: MapId; name: string; image: string; width: number; height: number; available: boolean; description: string }
export interface StageData { id: string; title: string; enemyIds: EnemyId[] }
export interface DungeonData { mapId: MapId; title: string; available: boolean; stageIds: string[] }
export interface ModeData {
  id: ModeId; name: string; mapId: MapId; slots: number; description: string; details: string[];
  victory: string; defeat: string; hazard: string;
}
export interface RosterValidation { valid: boolean; message: string }
export interface EldrathGameDataContract {
  characters: CharacterData[];
  enemies: EnemyData[];
  maps: Record<MapId, MapData>;
  stages: StageData[];
  dungeons: DungeonData[];
  modes: Record<ModeId, ModeData>;
}

(function () {
  "use strict";

  const characters: CharacterData[] = [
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

  const enemies: EnemyData[] = [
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

  const maps: Record<MapId, MapData> = {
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

  const stages: StageData[] = [
    { id: "1-1", title: "Primeiro contato", enemyIds: ["esqueleto", "aranha"] },
    { id: "1-2", title: "Profundezas da cripta", enemyIds: ["golem", "esqueleto"] },
    { id: "1-3", title: "Chefe final", enemyIds: ["guardiao"] }
  ];

  // Para adicionar uma masmorra: inclua seu mapa, estágios e este registro.
  const dungeons: DungeonData[] = [
    { mapId: "cripta", title: "Cripta Sombria", available: true, stageIds: ["1-1", "1-2", "1-3"] }
  ];

  const modes: Record<ModeId, ModeData> = {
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

import type { AnimationActorData, AnimationClip, AnimationProfile, SpriteSheetFrame } from "./types.js";

const profiles = new Map<string, AnimationProfile>();

function makeClip(row:number, columns:number, frameDuration:number, count = columns):AnimationClip {
  const frameCount = Math.max(1, Math.min(columns, count));
  const frames:SpriteSheetFrame[] = [];
  for (let column = 0; column < frameCount; column += 1) frames.push({ row: row, column: column });
  return { frames: frames, frameDuration: frameDuration, loop: false };
}

function idleClip(row:number, columns:number):AnimationClip {
  const pattern = columns > 2 ? [0, 1, 2, 1] : [0, Math.max(0, columns - 1)];
  return {
    frames: pattern.map(function (column) { return { row: row, column: Math.min(columns - 1, column) }; }),
    frameDuration: 260,
    loop: true,
  };
}

// Folhas 6x9 dos monstros não seguem as 8 direções dos heróis: cada linha é uma ação.
// A linha 3 de eldrath.png repete a vista de costas da linha 2 (antes trazia outro personagem) e não é usada.
interface MonsterSheet {
  idleRow:number;
  attackRow:number;
  deathRow:number;
  // Para que lado a arte das poses laterais olha (o controlador espelha quando o alvo está do outro lado).
  artFaces:"right" | null;
}

const MONSTER_SHEETS:Record<string, MonsterSheet> = {
  // Nas folhas de Eldrath e do Guardião a arte das linhas 4 e 7 fica alguns pixels abaixo da grade uniforme
  // (724 px / 9): o deslocamento fracionário evita que a arte da linha 3 vaze no topo do recorte.
  eldrath: { idleRow: 7.01, attackRow: 4.06, deathRow: 8, artFaces: "right" },
  guardiao: { idleRow: 0, attackRow: 4.06, deathRow: 8, artFaces: null },
  aranha: { idleRow: 0, attackRow: 7, deathRow: 8, artFaces: null },
  golem: { idleRow: 0, attackRow: 7, deathRow: 8, artFaces: null },
};

function monsterProfile(actor:AnimationActorData, sheet:MonsterSheet, columns:number, rows:number):AnimationProfile | null {
  if (rows <= Math.max(sheet.idleRow, sheet.attackRow, sheet.deathRow)) return null;
  const idle = idleClip(sheet.idleRow, columns);
  const attack = makeClip(sheet.attackRow, columns, actor.id === "eldrath" ? 96 : 78);
  const directions = Array.from({ length: 8 });
  return {
    actorId: actor.id,
    source: actor.sprite,
    columns: columns,
    rows: rows,
    idleByDirection: directions.map(function () { return idle; }),
    attackByDirection: directions.map(function () { return attack; }),
    castByDirection: directions.map(function () { return attack; }),
    hit: null,
    death: makeClip(sheet.deathRow, columns, 95),
    hitDuration: 280,
    deathDuration: 520,
    artFaces: sheet.artFaces,
  };
}

export function getAnimationProfile(actor:AnimationActorData):AnimationProfile {
  const key = [actor.id, actor.sprite, actor.spriteCols, actor.spriteRows].join(":");
  const cached = profiles.get(key);
  if (cached) return cached;

  const columns = Math.max(1, Math.trunc(actor.spriteCols));
  const rows = Math.max(1, Math.trunc(actor.spriteRows));
  const monsterSheet = MONSTER_SHEETS[actor.id];
  const monster = monsterSheet ? monsterProfile(actor, monsterSheet, columns, rows) : null;
  if (monster) {
    profiles.set(key, monster);
    return monster;
  }
  const directionCount = Math.min(8, rows);
  const attackRows = Array.from({ length: directionCount }, function (_, direction) { return direction; });
  const idleByDirection = attackRows.map(function (_, direction) { return idleClip(direction, columns); });
  const attackByDirection = attackRows.map(function (row) { return makeClip(row, columns, 78); });
  const castByDirection = attackRows.map(function (row, direction) {
    if (actor.id === "mago") {
      // As folhas do Mago têm quadros mágicos laterais e traseiros.
      const castRow = direction === 0 ? 0 : direction === 4 ? 4 :
        direction >= 5 ? Math.min(6, rows - 1) : Math.min(2, rows - 1);
      return makeClip(castRow, columns, 105, Math.min(4, columns));
    }
    return makeClip(row, columns, 92, Math.min(5, columns));
  });

  const profile:AnimationProfile = {
    actorId: actor.id,
    source: actor.sprite,
    columns: columns,
    rows: rows,
    idleByDirection: idleByDirection,
    attackByDirection: attackByDirection,
    castByDirection: castByDirection,
    // Não há quadros próprios de hit/death nas folhas originais; o controlador
    // aplica feedback temporário sem redesenhar nem substituir o personagem.
    hit: null,
    death: null,
    hitDuration: 280,
    deathDuration: 520,
    artFaces: null,
  };
  profiles.set(key, profile);
  return profile;
}

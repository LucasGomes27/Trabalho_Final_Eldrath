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

function fixedAttackRow(actorId:string, rows:number):number | null {
  if (actorId === "aranha") return Math.min(7, rows - 1);
  if (actorId === "golem") return Math.min(7, rows - 1);
  if (actorId === "guardiao") return Math.min(4, rows - 1);
  if (actorId === "eldrath") return Math.min(4, rows - 1);
  return null;
}

export function getAnimationProfile(actor:AnimationActorData):AnimationProfile {
  const key = [actor.id, actor.sprite, actor.spriteCols, actor.spriteRows].join(":");
  const cached = profiles.get(key);
  if (cached) return cached;

  const columns = Math.max(1, Math.trunc(actor.spriteCols));
  const rows = Math.max(1, Math.trunc(actor.spriteRows));
  const directionCount = Math.min(8, rows);
  const specialAttackRow = fixedAttackRow(actor.id, rows);
  const attackRows = Array.from({ length: directionCount }, function (_, direction) {
    if (specialAttackRow !== null) return specialAttackRow;
    return direction;
  });
  const idleByDirection = attackRows.map(function (_, direction) { return idleClip(direction, columns); });
  const attackByDirection = attackRows.map(function (row) { return makeClip(row, columns, 78); });
  const castByDirection = attackRows.map(function (row, direction) {
    if (actor.id === "mago") {
      // As folhas do Mago têm quadros mágicos laterais e traseiros.
      const castRow = direction === 0 ? 0 : direction === 4 ? 4 :
        direction >= 5 ? Math.min(6, rows - 1) : Math.min(2, rows - 1);
      return makeClip(castRow, columns, 105, Math.min(4, columns));
    }
    if (actor.id === "eldrath") return makeClip(Math.min(4, rows - 1), columns, 96);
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
  };
  profiles.set(key, profile);
  return profile;
}

export type AnimationState = "idle" | "attack" | "cast" | "hit" | "death";

export interface AnimationActorData {
  id:string;
  sprite:string;
  spriteCols:number;
  spriteRows:number;
}

export interface SpriteSheetFrame {
  row:number;
  column:number;
}

export interface AnimationClip {
  readonly frames:readonly SpriteSheetFrame[];
  readonly frameDuration:number;
  readonly loop:boolean;
}

export interface AnimationProfile {
  readonly actorId:string;
  readonly source:string;
  readonly columns:number;
  readonly rows:number;
  readonly idleByDirection:readonly AnimationClip[];
  readonly attackByDirection:readonly AnimationClip[];
  readonly castByDirection:readonly AnimationClip[];
  readonly hit:AnimationClip | null;
  readonly death:AnimationClip | null;
  readonly hitDuration:number;
  readonly deathDuration:number;
  // Lado para o qual a arte olha em folhas não direcionais; null quando não há espelhamento.
  readonly artFaces:"right" | null;
}

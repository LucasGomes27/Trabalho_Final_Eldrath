import type { AnimationActorData, SpriteSheetFrame } from "./types.js";

const imageCache = new Map<string, Promise<HTMLImageElement>>();

export class SpriteSheet {
  public readonly source:string;
  public readonly columns:number;
  public readonly rows:number;

  constructor(actor:AnimationActorData) {
    if (!actor.sprite || actor.spriteCols < 1 || actor.spriteRows < 1) {
      throw new Error("Configuração de spritesheet inválida para " + actor.id + ".");
    }
    this.source = actor.sprite;
    this.columns = actor.spriteCols;
    this.rows = actor.spriteRows;
  }

  public preload():Promise<HTMLImageElement> {
    let request = imageCache.get(this.source);
    if (!request) {
      const source = this.source;
      request = new Promise<HTMLImageElement>(function (resolve, reject) {
        const image = new Image();
        image.decoding = "async";
        image.onload = function () { resolve(image); };
        image.onerror = function () {
          imageCache.delete(source);
          reject(new Error("Não foi possível carregar a spritesheet: " + source));
        };
        image.src = encodeURI(source);
      });
      imageCache.set(this.source, request);
    }
    return request;
  }

  public setFrame(node:HTMLElement, frame:SpriteSheetFrame):void {
    // Linhas fracionárias permitem um ajuste fino do recorte vertical em folhas desalinhadas.
    const row = Math.max(0, Math.min(this.rows - 1, Number.isFinite(frame.row) ? frame.row : 0));
    const column = Math.max(0, Math.min(this.columns - 1, Math.trunc(frame.column)));
    node.style.backgroundImage = "url(\"" + encodeURI(this.source) + "\")";
    node.style.backgroundSize = (this.columns * 100) + "% " + (this.rows * 100) + "%";
    const x = this.columns <= 1 ? 0 : column / (this.columns - 1) * 100;
    const y = this.rows <= 1 ? 0 : row / (this.rows - 1) * 100;
    node.style.backgroundPosition = x + "% " + y + "%";
    node.style.backgroundRepeat = "no-repeat";
    node.style.imageRendering = "pixelated";
  }

  public static cachedSheetCount():number {
    return imageCache.size;
  }
}

import type { AnimationClip, AnimationProfile, AnimationState } from "./types.js";
import { SpriteSheet } from "./sprite-sheet.js";

const activeControllers = new Set<AnimationController>();
let frameRequest = 0;

function scheduleFrame():void {
  if (frameRequest || activeControllers.size === 0) return;
  frameRequest = window.requestAnimationFrame(tick);
}

function tick(time:number):void {
  frameRequest = 0;
  activeControllers.forEach(function (controller) { controller.update(time); });
  scheduleFrame();
}

export class AnimationController {
  private readonly sprite:HTMLElement;
  private readonly sheet:SpriteSheet;
  private readonly profile:AnimationProfile;
  private clip:AnimationClip | null = null;
  private state:AnimationState = "idle";
  private direction = 0;
  private frameIndex = 0;
  private lastFrameTime = 0;
  private loops = true;
  private dead = false;
  private disposed = false;
  private complete: (() => void) | null = null;
  private visualAnimation:Animation | null = null;
  // Garante o fim de um clipe único mesmo se requestAnimationFrame for suspenso (aba em segundo plano).
  private safetyTimer = 0;
  private readonly reducedMotion:boolean;

  constructor(sprite:HTMLElement, profile:AnimationProfile) {
    this.sprite = sprite;
    this.profile = profile;
    this.sheet = new SpriteSheet({
      id: profile.actorId,
      sprite: profile.source,
      spriteCols: profile.columns,
      spriteRows: profile.rows,
    });
    this.reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    void this.sheet.preload().catch(function () {
      sprite.dataset.animationLoadError = "true";
    });
    this.faceTowardOpponents();
    this.playLoop("idle");
  }

  public get element():HTMLElement { return this.sprite; }

  public update(time:number):void {
    if (this.disposed) return;
    if (!this.sprite.isConnected) { this.destroy(); return; }
    if (!this.clip || (this.reducedMotion && this.loops)) return;
    const interval = this.reducedMotion ? Math.max(45, this.clip.frameDuration * 0.7) : this.clip.frameDuration;
    if (time - this.lastFrameTime < interval) return;
    this.lastFrameTime = time;
    if (this.frameIndex + 1 < this.clip.frames.length) {
      this.frameIndex += 1;
    } else if (this.loops) {
      this.frameIndex = 0;
    } else {
      this.finishOneShot();
      return;
    }
    this.sheet.setFrame(this.sprite, this.clip.frames[this.frameIndex]);
    this.sprite.dataset.animationFrame = String(this.frameIndex);
  }

  public playOnce(state:"attack" | "cast", target:Element | null):Promise<void> {
    if (this.dead || this.disposed) return Promise.resolve();
    this.cancelCurrentClip();
    const direction = this.directionToward(target);
    const options = state === "cast" ? this.profile.castByDirection : this.profile.attackByDirection;
    const clip = options[direction] || options[0] || this.profile.idleByDirection[0];
    return new Promise<void>((resolve) => {
      this.complete = resolve;
      this.setClip(state, clip, direction, false);
    });
  }

  public playLoop(state:"idle" | "attack" | "cast", target:Element | null = null):void {
    if (this.dead || this.disposed) return;
    this.cancelCurrentClip();
    const direction = target ? this.directionToward(target) : this.direction;
    const options = state === "idle" ? this.profile.idleByDirection : state === "cast" ? this.profile.castByDirection : this.profile.attackByDirection;
    const clip = options[direction] || options[0];
    if (clip) this.setClip(state, clip, direction, true);
  }

  public returnToIdle():void {
    if (this.dead || this.disposed) return;
    this.playLoop("idle");
  }

  public setDeadPose():void {
    if (this.disposed) return;
    this.dead = true;
    this.cancelCurrentClip();
    const death = this.profile.death;
    if (death && death.frames.length) this.sheet.setFrame(this.sprite, death.frames[death.frames.length - 1]);
    this.sprite.dataset.animationState = "death";
    this.sprite.classList.add("animation-dead");
    activeControllers.delete(this);
  }

  public async playHit():Promise<void> {
    if (this.dead || this.disposed) return;
    this.cancelCurrentClip();
    this.state = "hit";
    this.sprite.dataset.animationState = "hit";
    if (this.profile.hit) {
      await this.playConfiguredOneShot("hit", this.profile.hit);
    } else {
      const baseFilter = window.getComputedStyle(this.sprite).filter;
      await this.playVisual([
        { transform: "translateX(0)", filter: baseFilter },
        { transform: "translateX(-6px)", filter: "brightness(2) saturate(.25) drop-shadow(0 0 8px rgba(255,85,75,.95))" },
        { transform: "translateX(5px)", filter: "brightness(1.6) saturate(.45) drop-shadow(0 0 6px rgba(255,85,75,.7))" },
        { transform: "translateX(0)", filter: baseFilter },
      ], this.profile.hitDuration, "steps(2,end)");
    }
    if (!this.dead && !this.disposed) this.returnToIdle();
  }

  public async playDeath():Promise<void> {
    if (this.dead || this.disposed) return;
    this.dead = true;
    this.cancelCurrentClip();
    this.state = "death";
    this.sprite.dataset.animationState = "death";
    if (this.profile.death) {
      await this.playConfiguredOneShot("death", this.profile.death);
    } else {
      const baseFilter = window.getComputedStyle(this.sprite).filter;
      await this.playVisual([
        { opacity: 1, transform: "translateY(0) scaleY(1)", filter: baseFilter },
        { opacity: .35, transform: "translateY(6px) scaleY(.82)", filter: "grayscale(.7) " + baseFilter },
        { opacity: .2, transform: "translateY(13px) scaleY(.58)", filter: "grayscale(1) " + baseFilter },
      ], this.profile.deathDuration, "ease-in");
    }
    if (!this.disposed) this.sprite.classList.add("animation-dead");
    activeControllers.delete(this);
  }

  public destroy():void {
    if (this.disposed) return;
    this.disposed = true;
    this.cancelCurrentClip();
    if (this.visualAnimation) this.visualAnimation.cancel();
    this.visualAnimation = null;
    activeControllers.delete(this);
    if (activeControllers.size === 0 && frameRequest) {
      window.cancelAnimationFrame(frameRequest);
      frameRequest = 0;
    }
  }

  // Folhas não direcionais (ex.: Eldrath) só têm poses olhando para um lado: espelha a arte
  // pela propriedade `scale`, sem tocar em `transform`, que as investidas e o tremor usam.
  private setFacingLeft(left:boolean):void {
    if (this.profile.artFaces !== "right") return;
    this.sprite.style.scale = left ? "-1 1" : "";
  }

  private faceTowardOpponents():void {
    if (this.profile.artFaces !== "right") return;
    const unit = this.sprite.closest(".flow-battle-unit, .demo-unit");
    this.setFacingLeft(unit instanceof HTMLElement && (unit.dataset.side === "enemy" || unit.classList.contains("enemy")));
  }

  private directionToward(target:Element | null):number {
    if (!target || target === this.sprite) return this.direction;
    const sourceRect = this.sprite.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    const dx = targetRect.left + targetRect.width / 2 - sourceRect.left - sourceRect.width / 2;
    const dy = targetRect.top + targetRect.height / 2 - sourceRect.top - sourceRect.height / 2;
    if (Math.abs(dx) > 1) this.setFacingLeft(dx < 0);
    // As folhas usam down, down-left, left, up-left, up, up-right, right, down-right.
    const direction = Math.round(Math.atan2(dx, dy) / (Math.PI / 4));
    return (8 - direction) % 8;
  }

  private setClip(state:AnimationState, clip:AnimationClip, direction:number, loops:boolean):void {
    this.state = state;
    this.direction = direction;
    this.clip = clip;
    this.frameIndex = 0;
    this.lastFrameTime = 0;
    this.loops = loops;
    this.sprite.classList.remove("animation-dead");
    this.sprite.dataset.animationState = state;
    this.sheet.setFrame(this.sprite, clip.frames[0]);
    this.sprite.dataset.animationFrame = "0";
    this.clearSafetyTimer();
    if (!loops) {
      const interval = this.reducedMotion ? Math.max(45, clip.frameDuration * 0.7) : clip.frameDuration;
      this.safetyTimer = window.setTimeout(() => {
        this.safetyTimer = 0;
        if (this.clip === clip && !this.disposed) this.finishOneShot();
      }, clip.frames.length * interval + 400);
    }
    if (this.reducedMotion && loops) activeControllers.delete(this);
    else {
      activeControllers.add(this);
      scheduleFrame();
    }
  }

  private clearSafetyTimer():void {
    if (this.safetyTimer) window.clearTimeout(this.safetyTimer);
    this.safetyTimer = 0;
  }

  private finishOneShot():void {
    this.clearSafetyTimer();
    this.clip = null;
    const resolve = this.complete;
    this.complete = null;
    if (!this.dead && !this.disposed) this.returnToIdle();
    if (resolve) resolve();
  }

  private cancelCurrentClip():void {
    this.clearSafetyTimer();
    this.clip = null;
    if (this.visualAnimation) this.visualAnimation.cancel();
    this.visualAnimation = null;
    if (this.complete) this.complete();
    this.complete = null;
  }

  private playConfiguredOneShot(state:AnimationState, clip:AnimationClip):Promise<void> {
    return new Promise<void>((resolve) => {
      this.cancelCurrentClip();
      this.complete = resolve;
      this.setClip(state, clip, this.direction, false);
    });
  }

  private playVisual(keyframes:Keyframe[], duration:number, easing:string):Promise<void> {
    if (this.reducedMotion || typeof this.sprite.animate !== "function") return Promise.resolve();
    const animation = this.sprite.animate(keyframes, { duration: duration, easing: easing, fill: "forwards" });
    this.visualAnimation = animation;
    const limit = new Promise<void>(function (resolve) { window.setTimeout(resolve, duration + 300); });
    return Promise.race([animation.finished.catch(function () {}), limit]).then(() => {
      if (this.visualAnimation === animation) {
        animation.cancel();
        this.visualAnimation = null;
      }
    });
  }
}

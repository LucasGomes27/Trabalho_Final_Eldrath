import type { CharacterData, CharacterId, EnemyData } from "../data/game-data.js";
import { AnimationController } from "../animations/animation-controller.js";
import { getAnimationProfile } from "../animations/animation-config.js";
import { SpriteSheet } from "../animations/sprite-sheet.js";

export interface EldrathCombatAnimationAPI {
  attachHero(node:HTMLElement, hero:CharacterData, defeated?:boolean):void;
  attachEnemy(node:HTMLElement, enemy:EnemyData, defeated?:boolean):void;
  release(root:HTMLElement):void;
  play(heroId:CharacterId, source:HTMLElement, target:HTMLElement | null, actionName?:string):Promise<boolean>;
  playEnemy(source:HTMLElement, target:HTMLElement, enemy:EnemyData, areaTargets?:HTMLElement[]):Promise<boolean>;
  playHit(node:HTMLElement):Promise<void>;
  playDeath(node:HTMLElement):Promise<void>;
  createSprite(hero:CharacterData, className?:string):HTMLDivElement;
  setFrame(node:HTMLElement, actor:CharacterData | EnemyData, row:number, column:number):void;
}

type ActionVisual = "fireball" | "arcane" | "meteor" | "ice" | "heal" | "ward" | "battlecry" | "holy" | "poison" | "bleed" | "stun" | "spin" | "slash";

const EFFECT_METRICS:Record<string, { size:number; duration:number }> = {
  "effect-slash": { size: 54, duration: 420 },
  "effect-impact": { size: 64, duration: 450 },
  "effect-heal": { size: 80, duration: 900 },
  "effect-arcane": { size: 34, duration: 520 },
  "effect-ice": { size: 42, duration: 520 },
  "effect-poison": { size: 72, duration: 560 },
  "effect-bleed": { size: 58, duration: 480 },
  "effect-stun": { size: 62, duration: 520 },
  "effect-holy": { size: 72, duration: 620 },
  "effect-ward": { size: 76, duration: 700 },
  "effect-battlecry": { size: 100, duration: 620 },
  "effect-spin": { size: 90, duration: 520 },
  "effect-meteor": { size: 78, duration: 600 },
};

(function () {
  "use strict";

  const DATA = window.EldrathGameData;
  const heroes = new Map(DATA.characters.map(function (hero) { return [hero.id, hero] as const; }));
  const controllers = new Map<HTMLElement, AnimationController>();

  function controllerFor(node:HTMLElement, actor:CharacterData | EnemyData):AnimationController {
    const existing = controllers.get(node);
    if (existing && node.dataset.animationActor === actor.id) return existing;
    if (existing) existing.destroy();
    const controller = new AnimationController(node, getAnimationProfile(actor));
    node.dataset.animationActor = actor.id;
    controllers.set(node, controller);
    return controller;
  }

  function attachHero(node:HTMLElement, hero:CharacterData, defeated = false):void {
    const controller = controllerFor(node, hero);
    if (defeated) controller.setDeadPose();
  }

  function attachEnemy(node:HTMLElement, enemy:EnemyData, defeated = false):void {
    const controller = controllerFor(node, enemy);
    if (defeated) controller.setDeadPose();
  }

  function release(root:HTMLElement):void {
    controllers.forEach(function (controller, node) {
      if (node === root || root.contains(node)) {
        controller.destroy();
        controllers.delete(node);
      }
    });
  }

  function getStage(source:Element | null, target:Element | null):HTMLElement | null {
    const stage = (source && source.closest(".flow-animation-scene, .flow-battle-board")) ||
      (target && target.closest(".flow-animation-scene, .flow-battle-board"));
    return stage instanceof HTMLElement ? stage : null;
  }

  function wait(milliseconds:number):Promise<void> {
    return new Promise<void>(function (resolve) { window.setTimeout(resolve, milliseconds); });
  }

  // Resolve quando a animação termina ou, no máximo, após o limite: o combate nunca fica
  // preso esperando um evento que o navegador suspendeu (aba em segundo plano).
  function settleWithin(promise:Promise<unknown>, limit:number):Promise<void> {
    return new Promise<void>(function (resolve) {
      const timer = window.setTimeout(resolve, limit);
      promise.catch(function () {}).then(function () { window.clearTimeout(timer); resolve(); });
    });
  }

  function normalizedActionName(actionName:string):string {
    return actionName.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  }

  function actionVisual(heroId:CharacterId, actionName:string):ActionVisual {
    const name = normalizedActionName(actionName);
    if (name.includes("bola de fogo")) return "fireball";
    if (name.includes("raio arcano")) return "arcane";
    if (name.includes("chuva de meteoros")) return "meteor";
    if (name.includes("raio de gelo")) return "ice";
    if (name.includes("cura") || name.includes("purificar")) return "heal";
    if (name.includes("luz sagrada") || name.includes("martelo do julgamento") || name.includes("chamado sagrado")) return "holy";
    if (name.includes("muralha") || name.includes("frenesi") || name.includes("intocavel") ||
        name.includes("aura protetora") || name.includes("passo sombrio")) return "ward";
    if (name.includes("grito de guerra")) return "battlecry";
    if (name.includes("redemoinho")) return "spin";
    if (name.includes("venenada")) return "poison";
    if (name.includes("dilacerante")) return "bleed";
    if (name.includes("atordoante")) return "stun";
    return heroId === "mago" ? "fireball" : "slash";
  }

  function effectClass(visual:ActionVisual):string {
    if (visual === "fireball") return "effect-impact";
    if (visual === "arcane" || visual === "ice" || visual === "poison" || visual === "bleed" ||
        visual === "stun" || visual === "holy" || visual === "ward" || visual === "battlecry" ||
        visual === "spin" || visual === "meteor" || visual === "heal") return "effect-" + visual;
    return "effect-slash";
  }

  // Sprites vivos do mesmo lado (aliados) ou do lado oposto (inimigos) de quem age.
  // Usa o lado da unidade, não o tipo do sprite: no Duelo o adversário também é um herói.
  function sideSelector(source:Element, allies:boolean):string {
    const unit = source.closest(".flow-battle-unit");
    const side = unit instanceof HTMLElement && unit.dataset.side === "enemy" ? "enemy" : "hero";
    const wanted = allies ? side : (side === "hero" ? "enemy" : "hero");
    return ".flow-battle-unit." + wanted + ":not(.is-defeated) :is(.hero-sprite, .enemy-sprite)";
  }

  function targetsIn(stage:HTMLElement | null, selector:string, fallback:Element | null):Element[] {
    if (!stage) return fallback ? [fallback] : [];
    const targets = Array.from(stage.querySelectorAll<HTMLElement>(selector));
    return targets.length ? targets : (fallback ? [fallback] : []);
  }

  function showEffects(stage:HTMLElement | null, targets:Element[], className:string):void {
    targets.forEach(function (target) { placeEffect(stage, target, className); });
  }

  function placeEffect(stage:HTMLElement | null, target:Element | null, className:string):HTMLSpanElement | null {
    if (!stage || !target) return null;
    const stageRect = stage.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    const effect = document.createElement("span");
    effect.className = className;
    const metrics = EFFECT_METRICS[className] || { size: 60, duration: 500 };
    effect.style.left = (targetRect.left - stageRect.left + targetRect.width / 2 - metrics.size / 2) + "px";
    effect.style.top = (targetRect.top - stageRect.top + targetRect.height / 2 - metrics.size / 2) + "px";
    stage.appendChild(effect);
    const cleanup = function () { effect.remove(); };
    effect.addEventListener("animationend", cleanup, { once: true });
    window.setTimeout(cleanup, metrics.duration + 80);
    return effect;
  }

  function dash(source:HTMLElement, target:HTMLElement | null, duration:number):Promise<void> {
    if (!target || typeof source.animate !== "function") return Promise.resolve();
    const stage = getStage(source, target);
    if (!stage) return Promise.resolve();
    const stageRect = stage.getBoundingClientRect();
    const sourceRect = source.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    const deltaX = targetRect.left + targetRect.width / 2 - sourceRect.left - sourceRect.width / 2;
    const deltaY = targetRect.top + targetRect.height / 2 - sourceRect.top - sourceRect.height / 2;
    const distance = Math.hypot(deltaX, deltaY);
    if (distance < 1) return Promise.resolve();
    const sourceRadius = Math.hypot(sourceRect.width * .32, sourceRect.height * .24);
    const targetRadius = Math.hypot(targetRect.width * .32, targetRect.height * .24);
    const travel = Math.min(460, Math.max(0, distance - sourceRadius - targetRadius));
    if (travel < 1) return Promise.resolve();
    const requestedX = deltaX / distance * travel;
    const requestedY = deltaY / distance * travel;
    const safeInset = 12;
    const minX = stageRect.left + safeInset - sourceRect.left;
    const maxX = stageRect.right - safeInset - sourceRect.right;
    const minY = stageRect.top + safeInset - sourceRect.top;
    const maxY = stageRect.bottom - safeInset - sourceRect.bottom;
    const offsetX = maxX < minX ? 0 : Math.min(maxX, Math.max(minX, requestedX));
    const offsetY = maxY < minY ? 0 : Math.min(maxY, Math.max(minY, requestedY));
    // Um sprite espelhado por `scale: -1 1` inverte o eixo X do `transform` animado.
    const mirrored = /^-/.test(source.style.scale || "");
    const offset = "translate(" + (mirrored ? -offsetX : offsetX) + "px, " + offsetY + "px)";
    const movement = source.animate([
      { transform: "translate(0, 0)" },
      { transform: offset, offset: .58 },
      { transform: "translate(0, 0)" },
    ], { duration: duration, easing: "cubic-bezier(.2,.72,.22,1)" });
    return settleWithin(movement.finished, duration + 300).then(function () { movement.cancel(); });
  }

  function animateProjectile(stage:HTMLElement | null, source:HTMLElement, target:HTMLElement, projectileClass = "effect-fireball", impactClass = "effect-impact"):Promise<void> {
    return new Promise<void>(function (resolve) {
      if (!stage) { resolve(); return; }
      const stageRect = stage.getBoundingClientRect();
      const fromRect = source.getBoundingClientRect();
      const toRect = target.getBoundingClientRect();
      const mouth = /^-/.test(source.style.scale || "") ? .32 : .68;
      const fromX = fromRect.left - stageRect.left + fromRect.width * mouth;
      const fromY = fromRect.top - stageRect.top + fromRect.height * .36;
      const toX = toRect.left - stageRect.left + toRect.width * .47;
      const toY = toRect.top - stageRect.top + toRect.height * .43;
      const projectileSize = projectileClass === "effect-fireball" ? 24 : projectileClass === "effect-ice" ? 42 :
        projectileClass === "effect-poison-projectile" ? 26 : 34;
      const fireball = document.createElement("span");
      fireball.className = projectileClass;
      fireball.style.left = (fromX - projectileSize / 2) + "px";
      fireball.style.top = (fromY - projectileSize / 2) + "px";
      stage.appendChild(fireball);
      let settled = false;
      const finish = function () {
        if (settled) return;
        settled = true;
        fireball.remove();
        placeEffect(stage, target, impactClass);
        resolve();
      };
      if (typeof fireball.animate !== "function") {
        window.setTimeout(finish, 760);
        return;
      }
      const movement = fireball.animate([
        { transform: "translate(0, 0) scale(.72)" },
        { transform: "translate(" + (toX - fromX) + "px, " + (toY - fromY) + "px) scale(1.2)" },
      ], { duration: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 350 : 760, easing: "linear", fill: "forwards" });
      movement.onfinish = finish;
      movement.oncancel = function () { if (settled) return; settled = true; fireball.remove(); resolve(); };
      window.setTimeout(finish, 760 + 300);
    });
  }

  async function play(heroId:CharacterId, source:HTMLElement, target:HTMLElement | null, actionName = ""):Promise<boolean> {
    const hero = heroes.get(heroId);
    if (!hero || !source) return false;
    const controller = controllerFor(source, hero);
    const stage = getStage(source, target);
    const targetUnit = target && target.closest(".flow-battle-unit, .demo-unit");
    const targetIsAlly = targetUnit instanceof HTMLElement && targetUnit.classList.contains("hero");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const visual = actionVisual(heroId, actionName);

    const holyProjectile = visual === "holy" && hero.id === "curandeiro" && normalizedActionName(actionName).includes("luz sagrada");
    if (visual === "fireball" || visual === "arcane" || visual === "ice" || holyProjectile) {
      controller.playLoop("cast", target);
      if (target) {
        await wait(reduced ? 90 : 230);
        const projectileClass = visual === "fireball" ? "effect-fireball" : holyProjectile ? "effect-holy-projectile" : "effect-" + visual;
        await animateProjectile(stage, source, target, projectileClass);
      } else {
        await controller.playOnce("cast", target);
      }
      controller.returnToIdle();
      return true;
    }

    if (visual === "meteor") {
      controller.playLoop("cast", target);
      await wait(reduced ? 80 : 220);
      const targets = targetsIn(stage, sideSelector(source, false), target);
      showEffects(stage, targets, "effect-meteor");
      // Mantém o cast até os meteoros atingirem, para o dano não aparecer antes do impacto.
      await wait(reduced ? 120 : Math.round(EFFECT_METRICS["effect-meteor"].duration * .6));
      controller.returnToIdle();
      return true;
    }

    if (visual === "heal" || (hero.id === "curandeiro" && targetIsAlly)) {
      await controller.playOnce("cast", target);
      const recipients = normalizedActionName(actionName).includes("grupo")
        ? targetsIn(stage, sideSelector(source, true), target)
        : (target ? [target] : [source]);
      showEffects(stage, recipients, "effect-heal");
      return true;
    }

    if (visual === "ward" || visual === "battlecry") {
      await controller.playOnce("cast", target || source);
      if (visual === "battlecry") {
        placeEffect(stage, source, "effect-battlecry");
        showEffects(stage, targetsIn(stage, sideSelector(source, false), target), "effect-impact");
      } else {
        const recipients = normalizedActionName(actionName).includes("aura protetora")
          ? targetsIn(stage, sideSelector(source, true), source)
          : [source];
        showEffects(stage, recipients, "effect-ward");
      }
      return true;
    }

    if (visual === "spin") {
      await controller.playOnce("attack", target);
      placeEffect(stage, source, "effect-spin");
      showEffects(stage, targetsIn(stage, sideSelector(source, false), target), "effect-slash");
      await wait(reduced ? 100 : Math.round(EFFECT_METRICS["effect-slash"].duration * .6));
      return true;
    }

    const movementDuration = reduced ? 350 : 880;
    const impactClass = effectClass(visual);
    const movement = dash(source, target, movementDuration);
    const impact = wait(movementDuration * .58).then(function () { placeEffect(stage, target, impactClass); });
    await Promise.all([controller.playOnce("attack", target), movement, impact]);
    return true;
  }

  async function playEnemy(source:HTMLElement, target:HTMLElement, enemy:EnemyData, areaTargets?:HTMLElement[]):Promise<boolean> {
    if (!source || !target) return false;
    // Golpes em área (Sopro Flamejante, Pancada Sísmica) marcam todos os alvos atingidos.
    const extraTargets = (areaTargets || []).filter(function (node) { return node !== target; });
    const controller = controllerFor(source, enemy);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const stage = getStage(source, target);
    if (enemy.id === "eldrath" || enemy.id === "aranha") {
      await controller.playOnce("attack", target);
      await wait(reduced ? 90 : 180);
      await animateProjectile(stage, source, target, enemy.id === "eldrath" ? "effect-fireball" : "effect-poison-projectile",
        enemy.id === "eldrath" ? "effect-impact" : "effect-poison");
      showEffects(stage, extraTargets, enemy.id === "eldrath" ? "effect-impact" : "effect-poison");
      return true;
    }
    const movementDuration = reduced ? 300 : 620;
    const movement = dash(source, target, movementDuration);
    const impact = wait(movementDuration * .58).then(function () {
      placeEffect(stage, target, "effect-impact");
      showEffects(stage, extraTargets, "effect-impact");
    });
    await Promise.all([controller.playOnce("attack", target), movement, impact]);
    return true;
  }

  function playHit(node:HTMLElement):Promise<void> {
    const controller = controllers.get(node);
    return controller ? controller.playHit() : Promise.resolve();
  }

  function playDeath(node:HTMLElement):Promise<void> {
    const controller = controllers.get(node);
    return controller ? controller.playDeath() : Promise.resolve();
  }

  function setFrame(node:HTMLElement, actor:CharacterData | EnemyData, row:number, column:number):void {
    new SpriteSheet(actor).setFrame(node, { row: row, column: column });
  }

  function createSprite(hero:CharacterData, className = "hero-sprite"):HTMLDivElement {
    const sprite = document.createElement("div");
    sprite.className = className + (hero.spriteCols === 12 ? " cols-12" : "");
    attachHero(sprite, hero);
    return sprite;
  }

  window.EldrathCombatAnimations = {
    attachHero: attachHero,
    attachEnemy: attachEnemy,
    release: release,
    play: play,
    playEnemy: playEnemy,
    playHit: playHit,
    playDeath: playDeath,
    createSprite: createSprite,
    setFrame: setFrame,
  };
}());

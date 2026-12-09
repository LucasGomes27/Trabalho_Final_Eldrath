import type { EldrathGameDataContract } from "../data/game-data.js";
import type { EldrathGameRuntime, BattleRequestConfig } from "../ui/game-engine.js";
import type { EldrathCombatAnimationAPI } from "../ui/combat-animations.js";
import type { EldrathNavigationAPI } from "../ui/navigation.js";
import type { EstadoDaBatalha } from "../game/jogo.js";

declare global {
  interface Window {
    EldrathGameData: EldrathGameDataContract;
    EldrathGameRuntime: EldrathGameRuntime;
    EldrathCombatAnimations: EldrathCombatAnimationAPI;
    EldrathNavigation: EldrathNavigationAPI;
    webkitAudioContext?: typeof AudioContext;
  }

  interface WindowEventMap {
    "eldrath:battle:requested": CustomEvent<BattleRequestConfig>;
    "eldrath:battle:started": CustomEvent<{ state: EstadoDaBatalha }>;
    "eldrath:battle:error": CustomEvent<{ message: string }>;
    "eldrath:save:error": CustomEvent<{ message: string }>;
  }
}

export {};

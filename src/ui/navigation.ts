import type { CharacterData, CharacterId, EnemyData, EnemyId, MapData, MapId, ModeData, ModeId, RosterValidation, StageData } from "../data/game-data.js";
import type { BattleRequestConfig, HeroProgress } from "./game-engine.js";
import type { AcaoParaTela, CombatenteParaTela, EfeitoParaTela, EquipeParaTela, EstadoDaBatalha } from "../game/jogo.js";
import { normalizeNickname, type CampaignSave, type PlayerSaveProfile } from "../game/saves.js";
import { trilhaSonora, type AreaDoJogo } from "./trilhas.js";

type NavigationScreen = "menu" | "profiles" | "new-profile" | "campaigns" | "modes" | "maps" | "characters" | "preparation" | "battle";
type BattleCommand = "attack" | "actions";
interface NavigationState {
  screen: NavigationScreen;
  modeId: ModeId | null;
  mapId: MapId | null;
  selectedHeroIds: CharacterId[];
  focusedHeroId: CharacterId;
  message: string;
  battleState: EstadoDaBatalha | null;
  battleBusy: boolean;
  battleError: string;
  saveError: string;
  battleCommand: BattleCommand;
  profileId: string | null;
  campaignId: string | null;
  resumeCampaign: boolean;
  // O jogador recolheu a tela de resultado para rever a arena e o registro.
  outcomeHidden: boolean;
}
export interface EldrathNavigationAPI {
  getState(): Pick<NavigationState, "screen" | "modeId" | "mapId" | "selectedHeroIds" | "battleState">;
  getBattleConfig(): BattleRequestConfig;
  openModes(): void;
}

(function () {
  "use strict";

  const DATA = window.EldrathGameData;
  const sceneFrameNode = document.getElementById("sceneFrame");
  if (!(sceneFrameNode instanceof HTMLElement)) throw new Error("A área principal do jogo não foi encontrada.");
  const sceneFrame:HTMLElement = sceneFrameNode;
  const flow = document.createElement("section");
  flow.id = "eldrathFlow";
  flow.className = "eldrath-flow";
  flow.setAttribute("aria-live", "polite");
  sceneFrame.appendChild(flow);
  let iraAtivaNaRaid = false;

  const state:NavigationState = {
    screen: "menu",
    modeId: null,
    mapId: null,
    selectedHeroIds: [],
    focusedHeroId: "guerreiro",
    message: "",
    battleState: null,
    battleBusy: false,
    battleError: "",
    saveError: "",
    battleCommand: "attack",
    profileId: null,
    campaignId: null,
    resumeCampaign: false,
    outcomeHidden: false
  };

  function esc(value:unknown):string {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function asset(path:string):string { return encodeURI(path); }
  function isCharacterId(value:string | null):value is CharacterId { return value !== null && DATA.characters.some(function (hero) { return hero.id === value; }); }
  function isEnemyId(value:string | null):value is EnemyId { return value !== null && DATA.enemies.some(function (enemy) { return enemy.id === value; }); }
  function isMapId(value:string | null):value is MapId { return value !== null && Object.prototype.hasOwnProperty.call(DATA.maps, value); }
  function isModeId(value:string | null):value is ModeId { return value !== null && Object.prototype.hasOwnProperty.call(DATA.modes, value); }
  function heroById(id:CharacterId | undefined | null):CharacterData | undefined { return id ? DATA.characters.find(function (hero) { return hero.id === id; }) : undefined; }
  function enemyById(id:EnemyId | undefined | null):EnemyData | undefined { return id ? DATA.enemies.find(function (enemy) { return enemy.id === id; }) : undefined; }
  function currentMode():ModeData | null { return state.modeId ? DATA.modes[state.modeId] : null; }
  function currentMap():MapData | null { return state.mapId ? DATA.maps[state.mapId] : null; }
  function selectedHeroes():CharacterData[] { return state.selectedHeroIds.flatMap(function (id) { const hero = heroById(id); return hero ? [hero] : []; }); }

  function musicControlsMarkup():string {
    return "<div class='flow-music-controls' aria-label='Controles da trilha sonora'>" +
      "<button type='button' class='flow-music-toggle' data-music-toggle aria-pressed='" + trilhaSonora.mudo + "' title='Ativar ou silenciar a música'>" + (trilhaSonora.mudo ? "MÚSICA OFF" : "MÚSICA ON") + "</button>" +
      "<span class='flow-music-state' data-music-state role='status' aria-live='polite'></span>" +
      "<input type='range' min='0' max='100' step='1' value='" + Math.round(trilhaSonora.volume * 100) + "' data-music-volume aria-label='Volume da música' title='Volume da música'>" +
      "<output data-music-volume-label>" + Math.round(trilhaSonora.volume * 100) + "%</output>" +
      "</div>";
  }

  function header(title:string, step:string, extraMarkup = ""):string {
    return "<header class='flow-topbar'>" +
      "<button type='button' class='flow-back' data-action='back' aria-label='Voltar à etapa anterior'>VOLTAR</button>" +
      "<div><div class='flow-brand'>ABISMO DE ELDRATH</div><div class='flow-step'>" + esc(step) + "</div></div>" +
      "<div class='flow-topbar-right'><div class='flow-topbar-title'><h1>" + esc(title) + "</h1>" + extraMarkup + "</div>" + musicControlsMarkup() + "</div>" +
      "</header>";
  }

  function atualizarControlesDeMusica():void {
    const nomes:Record<AreaDoJogo,string> = {
      "portoes": "PORTÕES", "arena": "ARENA", "cripta": "CRIPTA",
      "cripta-chefe": "GUARDIÃO", "covil": "COVIL", "covil-ira": "IRA",
    };
    const musicState = trilhaSonora.erro ? "ÁUDIO INDISPONÍVEL"
      : trilhaSonora.mudo ? "MÚSICA OFF"
        : trilhaSonora.areaAtual ? "♪ " + nomes[trilhaSonora.areaAtual]
          : "AGUARDANDO ÁUDIO";
    flow.querySelectorAll<HTMLInputElement>("[data-music-volume]").forEach(function (input) {
      input.value = String(Math.round(trilhaSonora.volume * 100));
    });
    flow.querySelectorAll<HTMLOutputElement>("[data-music-volume-label]").forEach(function (label) {
      label.value = Math.round(trilhaSonora.volume * 100) + "%";
      label.textContent = label.value;
    });
    flow.querySelectorAll<HTMLButtonElement>("[data-music-toggle]").forEach(function (button) {
      button.textContent = trilhaSonora.mudo ? "MÚSICA OFF" : "MÚSICA ON";
      button.setAttribute("aria-pressed", String(trilhaSonora.mudo));
    });
    flow.querySelectorAll<HTMLElement>("[data-music-state]").forEach(function (status) {
      status.textContent = musicState;
      status.title = trilhaSonora.erro || (trilhaSonora.areaAtual ? "Trilha atual: " + nomes[trilhaSonora.areaAtual] : "A trilha começa após a primeira interação.");
    });
  }

  function areaSonoraAtual():AreaDoJogo {
    if (["menu", "profiles", "new-profile", "campaigns", "modes"].includes(state.screen)) return "portoes";
    if (state.mapId === "arena") return "arena";
    if (state.mapId === "cripta") {
      return state.screen === "battle" && state.battleState?.estagio?.atual === 3 ? "cripta-chefe" : "cripta";
    }
    if (state.mapId === "covil" && state.modeId === "raid") {
      const battle = state.battleState;
      const boss = battle?.equipes.flatMap(function (team) { return team.membros; }).find(function (unit) {
        return unit.id === "eldrath" || normalizeName(unit.tipo) === "chefe da raid";
      });
      if (state.screen === "battle" && !battle?.resultado && boss && boss.vidaMaxima > 0 && boss.vida / boss.vidaMaxima < 0.5) {
        iraAtivaNaRaid = true;
      }
      if (state.screen === "battle" && !battle?.resultado && iraAtivaNaRaid) return "covil-ira";
      return "covil";
    }
    return "portoes";
  }

  function atualizarTrilhaDaArea():void {
    trilhaSonora.tocar(areaSonoraAtual());
  }

  function heroSprite(hero:CharacterData, extraClass = ""):string {
    return "<div class='hero-sprite" + (hero.spriteCols === 12 ? " cols-12" : "") + " " + (extraClass || "") + "' data-hero-sprite='" + esc(hero.id) + "' aria-label='" + esc(hero.name) + "'></div>";
  }

  function enemySprite(enemy:EnemyData, extraClass = ""):string {
    return "<div class='enemy-sprite" + (enemy.spriteCols === 12 ? " cols-12" : "") + " " + (extraClass || "") + "' data-enemy-sprite='" + esc(enemy.id) + "' aria-label='" + esc(enemy.name) + "'></div>";
  }

  function image(src:string, alt:string, className = ""):string {
    const loading = className.split(/\s+/).includes("board-bg") ? "eager" : "lazy";
    return "<img class='" + esc(className || "") + "' src='" + esc(asset(src)) + "' alt='" + esc(alt) + "' loading='" + loading + "'>";
  }

  function skillList(hero:CharacterData):string {
    return "<div class='flow-skill-list'>" + hero.skills.map(function (skill) {
      return "<article class='flow-skill'><h4>" + esc(skill.name) + "</h4>" +
        "<p><b>Desbloqueio:</b> " + esc(skill.unlock) + " · <b>Recarga:</b> " + esc(skill.cooldown) + " turnos</p>" +
        "<p><b>Valor/alvo:</b> " + esc(skill.value) + " · " + esc(skill.target) + "</p>" +
        "<p><b>Efeito:</b> " + esc(skill.effect) + "</p>" +
        (skill.note ? "<p><b>Nota:</b> " + esc(skill.note) + "</p>" : "") +
        "</article>";
    }).join("") + "</div>";
  }

  function rosterValidation():RosterValidation {
    if (!state.modeId) return { valid: false, message: "Escolha um modo para continuar." };
    const runtime = window.EldrathGameRuntime;
    return runtime ? runtime.validateRoster(state.modeId, state.selectedHeroIds) :
      { valid: false, message: "O sistema de regras ainda não foi carregado." };
  }

  function isTeamValid():boolean {
    return rosterValidation().valid;
  }

  function teamMessage():string {
    return rosterValidation().message;
  }

  function partySlots():string {
    const mode = currentMode();
    if (!mode) return "";
    const labels = mode.id === "duelo" ? ["Campeão 1", "Campeão 2"] :
      (mode.id === "raid" ? ["Tank", "Curandeiro", "Dano 1", "Dano 2"] : ["Aventureiro 1", "Aventureiro 2"]);
    const slots = labels.map(function (label, index) {
      const hero = heroById(state.selectedHeroIds[index]);
      if (!hero) return "<div class='flow-party-slot'><b>" + esc(label) + "</b><br>Vazio</div>";
      return "<div class='flow-party-slot filled'><b>" + esc(label) + "</b><br>" + esc(hero.name) +
        " <button type='button' class='flow-small-btn secondary' data-action='remove-hero' data-id='" + esc(hero.id) + "' aria-label='Remover " + esc(hero.name) + "'>×</button></div>";
    }).join("");
    const valid = isTeamValid();
    return "<section class='flow-panel flow-party'><h2 class='flow-section-title'>EQUIPE · " + state.selectedHeroIds.length + "/" + mode.slots + "</h2>" +
      "<div class='flow-party-slots'>" + slots + "</div>" +
      "<div class='flow-validation " + (valid ? "good" : (state.selectedHeroIds.length >= mode.slots ? "bad" : "")) + "'>" + esc(teamMessage()) + "</div></section>";
  }

  function renderModes():string {
    const modeList = [DATA.modes.duelo, DATA.modes.raid, DATA.modes.masmorra];
    const cards = modeList.map(function (mode) {
      const map = DATA.maps[mode.mapId];
      return "<article class='flow-card flow-mode-card'>" +
        "<div class='flow-card-head'><h2>" + esc(mode.name) + "</h2><p>" + mode.slots + " personagem(ns) · 30 rodadas" + (mode.id === "masmorra" ? " por estágio" : "") + "</p></div>" +
        "<div class='flow-map-preview'>" + image(map.image, map.name, "") + "</div>" +
        "<div class='flow-mode-copy'>" + esc(mode.description) + "</div>" +
        "<ul class='flow-list'>" + mode.details.map(function (detail) { return "<li>" + esc(detail) + "</li>"; }).join("") + "</ul>" +
        "<div class='flow-mode-copy'><b>Vitória:</b> " + esc(mode.victory) + "<br><b>Derrota/limite:</b> " + esc(mode.defeat) + "<br><b>Cenário:</b> " + esc(mode.hazard) + "</div>" +
        "<div class='flow-mode-foot'><span class='flow-tag'>" + esc(mode.id === "raid" ? "BOSS" : (mode.id === "duelo" ? "1V1" : "CAMPANHA")) + "</span>" +
        "<button type='button' class='flow-btn gold' data-action='select-mode' data-id='" + esc(mode.id) + "'>SELECIONAR</button></div></article>";
    }).join("");
    return header("SELEÇÃO DO MODO", "ETAPA 1 · MODO DE JOGO") +
      "<div class='flow-body'><div class='flow-wrap'><h2 class='flow-page-title'>ESCOLHA SEU DESAFIO</h2>" +
      "<p class='flow-lead'>Leia as regras, a equipe exigida e as condições antes de entrar na jornada.</p><div class='flow-mode-grid'>" + cards + "</div></div></div>";
  }

  function formatSaveDate(value:string):string {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "Data indisponível" : date.toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
  }

  function renderProfiles():string {
    const runtime = window.EldrathGameRuntime;
    let profiles:PlayerSaveProfile[] = [];
    let storageError = "";
    try { profiles = runtime.listSaveProfiles(); }
    catch (error) { storageError = error instanceof Error ? error.message : String(error); }
    const cards = profiles.map(function (profile) {
      const latest = profile.campaigns.slice().sort(function (a, b) { return b.updatedAt.localeCompare(a.updatedAt); })[0];
      return "<article class='flow-save-profile'><div><h3>" + esc(profile.nickname) + "</h3><p>" + profile.campaigns.length + (profile.campaigns.length === 1 ? " campanha" : " campanhas") +
        " · salvo em " + esc(latest ? formatSaveDate(latest.updatedAt) : formatSaveDate(profile.updatedAt)) + "</p></div><button type='button' class='flow-btn gold' data-action='open-profile' data-id='" + esc(profile.id) + "'>ABRIR</button></article>";
    }).join("");
    return header("CARREGAR JOGO", "PERFIS SALVOS") +
      "<div class='flow-body'><div class='flow-wrap flow-save-wrap'><h2 class='flow-page-title'>ESCOLHA SEU APELIDO</h2>" +
      "<p class='flow-lead'>Cada apelido guarda seus próprios personagens e campanhas neste navegador.</p>" +
      (storageError ? "<div class='flow-error'>" + esc(storageError) + "</div>" : "") +
      (!runtime.savesArePersistent() ? "<div class='flow-save-notice'>O armazenamento persistente não está disponível; este progresso será mantido apenas enquanto a página estiver aberta.</div>" : "") +
      (state.message ? "<div class='flow-save-notice'>" + esc(state.message) + "</div>" : "") +
      (profiles.length ? "<div class='flow-save-list'>" + cards + "</div>" : "<div class='flow-empty'>Ainda não há jogos salvos. Crie um novo jogo para começar.</div>") +
      "<div class='flow-save-actions'><button type='button' class='flow-btn gold' data-action='new-profile'>CRIAR NOVO JOGO</button>" +
      "<button type='button' class='flow-btn secondary' data-action='trigger-import'>IMPORTAR SAVE</button>" +
      "<input id='save-import-file' class='flow-file-input' type='file' accept='.json,application/json' aria-label='Selecionar arquivo de save'>" +
      "</div><p class='flow-save-note'>Os saves ficam neste navegador e dispositivo. O apelido identifica o save e não é protegido por senha.</p></div></div>";
  }

  function renderNewProfile():string {
    return header("NOVO JOGO", "CRIE SEU PERFIL LOCAL") +
      "<div class='flow-body'><div class='flow-wrap flow-save-wrap'><section class='flow-panel flow-save-form-panel'>" +
      "<h2 class='flow-section-title'>ESCOLHA UM APELIDO</h2><p class='flow-detail-copy'>Seu apelido será o ID do perfil. Você poderá criar várias campanhas dentro dele.</p>" +
      (state.message ? "<div class='flow-error'>" + esc(state.message) + "</div>" : "") +
      "<form id='new-profile-form' class='flow-save-form'><label for='nickname-input'>APELIDO</label><input id='nickname-input' name='nickname' maxlength='24' autocomplete='nickname' required placeholder='Ex.: Eldrath' autofocus>" +
      "<button type='submit' class='flow-btn gold'>CRIAR PERFIL E JOGAR</button></form></section></div></div>";
  }

  function renderCampaignCard(campaign:CampaignSave):string {
    const mode = campaign.mode ? DATA.modes[campaign.mode].name : "Nova campanha";
    const stage = campaign.mode === "masmorra" ? "Estágio " + campaign.currentStage + "/" + campaign.totalStages : (campaign.mode ? "Encontro" : "Ainda não iniciada");
    const outcomeLabel = campaign.outcome === "victory" ? "Vitória" : campaign.outcome === "defeat" ? "Derrota" : campaign.outcome === "draw" ? "Empate" : "Concluída";
    const reward = campaign.status === "completed" && typeof campaign.rewardXp === "number" && campaign.mode !== "duelo" ? " · +" + campaign.rewardXp + " XP por herói" : "";
    const status = campaign.status === "completed" ? outcomeLabel + reward : campaign.status === "in-progress" ? "Em andamento" : "Nova";
    const action = campaign.status === "completed" ? "<span class='flow-save-completed'>CONCLUÍDA</span>" :
      "<button type='button' class='flow-btn gold' data-action='continue-campaign' data-id='" + esc(campaign.id) + "'>" + (campaign.mode ? "CONTINUAR" : "PREPARAR") + "</button>";
    return "<article class='flow-save-campaign'><div class='flow-save-campaign-copy'><h3>" + esc(mode) + "</h3><p>" + esc(stage) + " · " + status + "</p><p>Salvo em " + esc(formatSaveDate(campaign.updatedAt)) + "</p>" +
      (campaign.result ? "<p class='flow-save-result'>" + esc(campaign.result) + "</p>" : "") + "</div>" + action + "</article>";
  }

  function renderCampaigns():string {
    if (!state.profileId) return renderProfiles();
    const runtime = window.EldrathGameRuntime;
    let profile:PlayerSaveProfile;
    try { profile = runtime.getSaveProfile(state.profileId); }
    catch (error) { state.message = error instanceof Error ? error.message : String(error); state.screen = "profiles"; return renderProfiles(); }
    const latest = profile.campaigns.filter(function (campaign) { return campaign.status !== "completed"; })
      .slice().sort(function (a, b) { return b.updatedAt.localeCompare(a.updatedAt); })[0];
    const latestButton = latest ? "<button type='button' class='flow-btn secondary' data-action='continue-campaign' data-id='" + esc(latest.id) + "'>CONTINUAR MAIS RECENTE</button>" : "";
    const campaignCards = profile.campaigns.slice().sort(function (a, b) { return b.updatedAt.localeCompare(a.updatedAt); })
      .map(renderCampaignCard).join("");
    return header("JOGOS DE " + profile.nickname.toUpperCase(), "PERFIL · " + profile.campaigns.length + (profile.campaigns.length === 1 ? " CAMPANHA" : " CAMPANHAS")) +
      "<div class='flow-body'><div class='flow-wrap flow-save-wrap'><h2 class='flow-page-title'>SUAS CAMPANHAS</h2>" +
      (state.message ? "<div class='flow-save-notice'>" + esc(state.message) + "</div>" : "") +
      (campaignCards || "<div class='flow-empty'>Este perfil ainda não tem campanhas.</div>") +
      "<div class='flow-save-actions'><button type='button' class='flow-btn gold' data-action='create-campaign' data-id='" + esc(profile.id) + "'>NOVA CAMPANHA</button>" + latestButton +
      "<button type='button' class='flow-btn secondary' data-action='export-save' data-id='" + esc(profile.id) + "'>EXPORTAR SAVE</button></div>" +
      "<p class='flow-save-note'>Cada campanha tem progresso e personagens próprios. Os dados não são sincronizados entre dispositivos.</p></div></div>";
  }

  function renderMaps():string {
    const mode = currentMode();
    if (!mode) return header("SELEÇÃO DO MAPA", "Escolha um modo primeiro.");
    let cards = "";
    if (mode.id === "masmorra") {
      cards = DATA.dungeons.map(function (entry) {
        const map = DATA.maps[entry.mapId];
        if (!entry.available || !map.available) {
          return "<article class='flow-card flow-map-card is-disabled'><div class='flow-empty'><div class='flow-section-title'>" + esc(entry.title) + "</div><div>EM BREVE</div><p>" + esc(map.description) + "</p><p>Adicione o mapa, seus estágios e um registro em DATA.dungeons para expandir esta lista.</p></div></article>";
        }
        const stages = entry.stageIds.flatMap(function (stageId) {
          const stage = DATA.stages.find(function (item) { return item.id === stageId; });
          return stage ? ["Estágio " + stage.id + " · " + stage.title] : [];
        }).join(" · ");
        return "<article class='flow-card flow-map-card " + (state.mapId === map.id ? "is-selected" : "") + "'>" +
          image(map.image, map.name, "") + "<div class='map-info'><h3>" + esc(entry.title.toUpperCase()) + "</h3>" +
          "<p>" + esc(map.description) + "</p><p class='flow-inline-rule'>" + esc(stages) + "</p>" +
          "<button type='button' class='flow-small-btn' data-action='select-map' data-id='" + esc(map.id) + "'>" + (state.mapId === map.id ? "SELECIONADO" : "SELECIONAR MAPA") + "</button></div></article>";
      }).join("");
    } else {
      const map = DATA.maps[mode.mapId];
      cards = "<article class='flow-card flow-map-card is-selected'>" + image(map.image, map.name, "") +
        "<div class='map-info'><h3>" + esc(map.name.toUpperCase()) + "</h3><p>" + esc(map.description) + "</p>" +
        (mode.id === "raid" ? "<p class='flow-inline-rule'><b>Eldrath, o Devorador:</b> " + esc(requireEnemy("eldrath").lore) + "</p>" : "") +
        "<button type='button' class='flow-small-btn' data-action='select-map' data-id='" + esc(map.id) + "'>" + (state.mapId === map.id ? "SELECIONADO" : "SELECIONAR MAPA") + "</button></div></article>";
    }
    const selected = state.mapId ? DATA.maps[state.mapId] : null;
    return header("SELEÇÃO DO MAPA", "ETAPA 2 · " + mode.name.toUpperCase()) +
      "<div class='flow-body flow-body-maps flow-body-maps-" + esc(mode.id) + "'><div class='flow-wrap flow-wrap-maps'><h2 class='flow-page-title'>" + esc(mode.id === "masmorra" ? "ESCOLHA UMA MASMORRA" : "CENÁRIO DO MODO") + "</h2>" +
      "<p class='flow-lead'>" + esc(mode.id === "masmorra" ? "Enfrente os três estágios da Cripta Sombria até o Guardião Caído." : "Este modo usa o cenário original indicado abaixo.") + "</p>" +
      "<div class='flow-map-grid'>" + cards + "</div><div class='flow-action-row'><span class='flow-hint'>" + esc(selected ? "Mapa selecionado: " + selected.name : "Selecione um mapa para continuar.") + "</span>" +
      "<button type='button' class='flow-btn gold' data-action='continue-maps' " + (selected && selected.available ? "" : "disabled") + ">CONTINUAR</button></div></div></div>";
  }

  function renderCharacterDetail(hero:CharacterData | undefined):string {
    if (!hero) return "<aside class='flow-detail'><div class='flow-empty'>Selecione um campeão para ver a descrição completa.</div></aside>";
    const selected = state.selectedHeroIds.indexOf(hero.id) !== -1;
    return "<aside class='flow-detail'>" + heroSprite(hero, "") +
      "<h2>" + esc(hero.name) + "</h2><p class='role-line'>" + esc(hero.role) + "</p>" +
      "<div class='flow-stat-grid'><div class='flow-stat'><b>VIDA</b><span>" + hero.stats.hp + "</span></div><div class='flow-stat'><b>ATAQUE</b><span>" + hero.stats.atk + "</span></div><div class='flow-stat'><b>DEFESA</b><span>" + hero.stats.def + "</span></div><div class='flow-stat'><b>VEL.</b><span>" + hero.stats.speed + "</span></div></div>" +
      "<p class='flow-detail-copy'>" + esc(hero.lore) + "</p><div class='flow-passive'><b>PASSIVA:</b> " + esc(hero.passive) + "</div>" +
      "<h3 class='flow-section-title'>HABILIDADES E DESBLOQUEIOS</h3>" + skillList(hero) +
      "<button type='button' class='flow-btn " + (selected ? "secondary" : "gold") + "' data-action='toggle-hero' data-id='" + esc(hero.id) + "' style='width:100%;margin-top:14px'>" + (selected ? "REMOVER DA EQUIPE" : "ADICIONAR À EQUIPE") + "</button></aside>";
  }

  function renderCharacters():string {
    const mode = currentMode();
    if (!mode) return header("SELEÇÃO DE PERSONAGENS", "Escolha um modo primeiro.");
    const selected = new Set(state.selectedHeroIds);
    const roster = DATA.characters.map(function (hero) {
      const flags = (state.focusedHeroId === hero.id ? " is-focused" : "") + (selected.has(hero.id) ? " is-selected" : "");
      return "<article class='flow-card flow-character-card" + flags + "'>" + heroSprite(hero, "") +
        "<h3>" + esc(hero.name) + "</h3><p>" + esc(hero.role) + "</p>" +
        "<button type='button' class='flow-small-btn secondary' data-action='inspect-hero' data-id='" + esc(hero.id) + "'>VER DETALHES</button></article>";
    }).join("");
    const focus = heroById(state.focusedHeroId) || DATA.characters[0];
    const valid = isTeamValid();
    return header("SELEÇÃO DE PERSONAGENS", "ETAPA 3 · " + mode.name.toUpperCase()) +
      "<div class='flow-body'><div class='flow-wrap'><h2 class='flow-page-title'>ESCOLHA SEUS CAMPEÕES</h2>" +
      "<p class='flow-lead'>" + (mode.id === "raid" ? "Monte 1 Tank, 1 Curandeiro e 2 personagens de dano. Cada personagem só pode entrar uma vez." : "Escolha " + mode.slots + " personagens diferentes. Consulte atributos e habilidades antes de confirmar.") + "</p>" +
      partySlots() + "<div class='flow-character-layout'><div class='flow-roster'>" + roster + "</div>" + renderCharacterDetail(focus) + "</div>" +
      "<div class='flow-action-row'><span class='flow-hint'>" + esc(teamMessage()) + "</span>" +
      "<button type='button' class='flow-btn gold' data-action='continue-characters' " + (valid ? "" : "disabled") + ">PREPARAR BATALHA</button></div></div></div>";
  }

  function requireEnemy(id:EnemyId):EnemyData {
    const enemy = enemyById(id);
    if (!enemy) throw new Error("O inimigo " + id + " não está cadastrado.");
    return enemy;
  }

  function enemyCard(enemy:EnemyData):string {
    return "<article class='flow-enemy-card'>" + enemySprite(enemy, "") + "<div><h4>" + esc(enemy.name) + "</h4>" +
      "<p>" + esc(enemy.lore) + "</p><p><b>Habilidade:</b> " + esc(enemy.ability) + "</p><p><b>Comportamento:</b> " + esc(enemy.behavior) + "</p>" +
      "<p class='flow-hint'>VIDA " + enemy.stats.hp + " · ATAQUE " + enemy.stats.atk + " · DEFESA " + enemy.stats.def + " · VEL. " + enemy.stats.speed + (enemy.stats.initiative ? " · INICIATIVA " + enemy.stats.initiative : "") + "</p></div></article>";
  }

  function miniParty():string {
    return "<div class='flow-party-mini'>" + selectedHeroes().map(function (hero) {
      return "<div class='mini-hero'>" + heroSprite(hero, "") + "<span>" + esc(hero.name) + "<br>" + esc(hero.role) + "</span></div>";
    }).join("") + "</div>";
  }

  function currentDungeonStages():StageData[] {
    const entry = DATA.dungeons.find(function (item) { return item.mapId === state.mapId && item.available; });
    return entry ? entry.stageIds.flatMap(function (stageId) { const stage = DATA.stages.find(function (item) { return item.id === stageId; }); return stage ? [stage] : []; }) : [];
  }

  function stageCards():string {
    return currentDungeonStages().map(function (stage) {
      const list = stage.enemyIds.map(function (id) { return enemyCard(requireEnemy(id)); }).join("");
      return "<article class='flow-stage-card'><h3>ESTÁGIO " + esc(stage.id) + " · " + esc(stage.title.toUpperCase()) + "</h3><div class='flow-stage-enemies'>" + list + "</div></article>";
    }).join("");
  }

  function animationPreview():string {
    const first = selectedHeroes()[0];
    if (!first) return "";
    const second = selectedHeroes()[1] || first;
    const target = state.modeId === "duelo" ? null : (state.modeId === "raid" ? requireEnemy("eldrath") : requireEnemy("guardiao"));
    const duelTarget = selectedHeroes()[1] || selectedHeroes()[0];
    const targetMarkup = target ? enemySprite(target, "demo-target") : heroSprite(duelTarget, "demo-target");
    return "<section class='flow-animation-box'><h3 class='flow-section-title'>TESTAR ANIMAÇÕES</h3><p class='flow-hint'>A animação usa os sprites originais. Combatentes de curta distância avançam, atacam e retornam; o Mago lança a Bola de Fogo em linha reta.</p>" +
      "<div class='flow-animation-controls'>" + selectedHeroes().map(function (hero) {
        return "<button type='button' class='flow-small-btn secondary' data-action='play-preview' data-id='" + esc(hero.id) + "'>ANIMAR " + esc(hero.name.toUpperCase()) + "</button>";
      }).join("") + "</div>" +
      "<div class='flow-animation-scene' id='animation-preview'><div class='demo-unit hero' data-demo-unit='" + esc(first.id) + "'>" + heroSprite(first, "demo-source") + "</div>" +
      (second && second.id !== first.id ? "<div class='demo-unit hero' style='left:29%;transform:scale(.78)' data-demo-unit='" + esc(second.id) + "'>" + heroSprite(second, "") + "</div>" : "") +
      "<div class='demo-unit enemy' data-demo-unit='target'>" + targetMarkup + "</div><span class='demo-label'>" + esc(target ? target.name : duelTarget.name) + "</span></div></section>";
  }

  function renderPreparation():string {
    const mode = currentMode();
    const map = currentMap();
    if (!mode || !map) return header("PREPARAÇÃO DA BATALHA", "Escolha um modo e um mapa primeiro.");
    let content = "";
    if (mode.id === "duelo") {
      content = "<section class='flow-panel'><h2 class='flow-section-title'>CONFRONTO</h2>" + miniParty() +
        "<p class='flow-detail-copy'>Dois campeões diferentes disputam a Arena de Areia Negra. Vence quem derrotar o adversário; o limite é de 30 rodadas. Não há XP.</p>" +
        "<div class='flow-risk'>" + esc(mode.hazard) + "</div></section>";
    } else if (mode.id === "raid") {
      const boss = requireEnemy("eldrath");
      content = "<section class='flow-panel'><h2 class='flow-section-title'>E L D R A T H — O DEVORADOR</h2><p class='flow-detail-copy'>" + esc(boss.lore) + "</p>" + enemyCard(boss) +
        "<div class='flow-risk'><b>PERIGOS CONHECIDOS</b><br>• " + esc(boss.ability) + "<br>• Marca da Cinza: contagem de 2 turnos antes de explodir.<br>• Crias surgem durante o combate e atacam os heróis mais vulneráveis.<br>• Sopro Flamejante: dano em área ligado a fogo e Queimadura.</div>" +
        "<h3 class='flow-section-title' style='margin-top:16px'>EQUIPE</h3>" + miniParty() +
        "<p class='flow-detail-copy'>A composição precisa ter 1 Tank, 1 Curandeiro e 2 personagens de dano. Limite: 30 rodadas. A vitória concede XP.</p></section>";
    } else {
      content = "<section class='flow-panel'><h2 class='flow-section-title'>CAMPANHA · 3 ESTÁGIOS CONSECUTIVOS</h2><p class='flow-detail-copy'>A equipe enfrenta todos os estágios sem voltar à seleção de personagens. A vida é mantida entre lutas: sobreviventes recuperam 15% da vida máxima e personagens derrotados retornam com 25% da vida no estágio seguinte.</p>" +
        stageCards() + "<div class='flow-risk'><b>GUARDIÃO CAÍDO — GOLPE DEVASTADOR</b><br>O ataque é anunciado antes de ser executado, dando tempo para preparar a defesa. Stun cancela o golpe anunciado.</div>" +
        "<p class='flow-detail-copy'>Vitória: concluir os três estágios. Limite: 30 rodadas por estágio. XP de campanha: 1 no estágio 1-1, 2 no 1-2 e 2 no chefe final, conforme a ficha de progressão.</p></section>";
    }
    const prepImage = image(map.image, map.name, "flow-scene-image");
    return header("PREPARAÇÃO DA BATALHA", "ETAPA 4 · REVISE MAPA, EQUIPE E ADVERSÁRIOS") +
      "<div class='flow-body'><div class='flow-wrap'><h2 class='flow-page-title'>" + esc(mode.name.toUpperCase()) + " · " + esc(map.name.toUpperCase()) + "</h2>" +
      "<div class='flow-prep-grid'><div>" + prepImage + "<p class='flow-detail-copy'>" + esc(map.description) + "</p>" + miniParty() + "</div><div>" + content + "</div></div>" +
      animationPreview() +
      "<div class='flow-action-row'><span class='flow-hint'>Confira os adversários antes de entrar.</span><button type='button' class='flow-btn gold' data-action='start-battle'>INICIAR BATALHA</button></div></div></div>";
  }

  function normalizeName(value:unknown):string {
    return String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  }

  function battleUnitSprite(unit:CombatenteParaTela):string {
    const hero = DATA.characters.find(function (item) { return normalizeName(item.name) === normalizeName(unit.tipo); });
    if (hero) return heroSprite(hero, "");
    const normalizedType = normalizeName(unit.tipo);
    const enemy = DATA.enemies.find(function (item) {
      return normalizeName(item.name) === normalizedType || (normalizedType === "chefe da raid" && item.id === "eldrath");
    });
    return enemy ? enemySprite(enemy, "") : "<div class='flow-unknown-sprite' aria-hidden='true'>?</div>";
  }

  type FormationPoint = readonly [left:number, bottom:number];

  function formationPoint(teamIndex:number, index:number, total:number, boss:boolean):FormationPoint {
    // Coordenadas são âncoras dos pés na arte original; todas ficam dentro do piso de combate.
    if (state.modeId === "duelo") return teamIndex === 0 ? [30, 28] : [70, 28];
    if (state.modeId === "masmorra") {
      const dungeonHeroes:FormationPoint[] = [[30, 46], [40, 34]];
      const dungeonEnemies:FormationPoint[] = [[68, 46], [78, 34]];
      const positions = teamIndex === 0 ? dungeonHeroes : dungeonEnemies;
      return positions[Math.min(index, positions.length - 1)];
    }
    if (teamIndex === 0) {
      const raidHeroes:FormationPoint[] = [[25, 54], [44, 54], [25, 38], [44, 38]];
      const pair:FormationPoint[] = [[29, 47], [38, 37]];
      const solo:FormationPoint[] = [[32, 42]];
      return (total >= 4 ? raidHeroes : total === 2 ? pair : solo)[Math.min(index, total >= 4 ? 3 : total === 2 ? 1 : 0)];
    }
    if (boss) return state.modeId === "raid" ? [72, 42] : [65, 40];
    if (total >= 4) {
      const enemies:FormationPoint[] = [[54, 50], [60, 42], [66, 34], [72, 26]];
      return enemies[Math.min(index, enemies.length - 1)];
    }
    if (total === 2) {
      const pair:FormationPoint[] = [[55, 46], [62, 35]];
      return pair[Math.min(index, pair.length - 1)];
    }
    return [68, 40];
  }

  function battleUnitMarkup(unit:CombatenteParaTela, teamIndex:number, index:number, total:number):string {
    const teamClass = teamIndex === 0 ? "hero" : "enemy";
    const normalizedType = normalizeName(unit.tipo);
    const isBoss = normalizedType.includes("guardiao") || normalizedType.includes("chefe da raid");
    const isRival = state.modeId === "duelo" && teamIndex === 1;
    const [left, bottom] = formationPoint(teamIndex, index, total, isBoss);
    const scale = isBoss ? 1.08 : state.modeId === "duelo" ? 1.12 : 1.08 + (100 - bottom) * 0.001;
    const hp = Math.max(0, Math.min(100, unit.vidaMaxima ? unit.vida / unit.vidaMaxima * 100 : 0));
    const classes = "flow-battle-unit " + teamClass + (isRival ? " rival" : "") + (isBoss ? " boss" : "") +
      (unit.ehDaVez ? " is-active" : "") + (!unit.estaVivo ? " is-defeated" : "");
    const zIndex = 10 + Math.round((100 - bottom) / 10);
    const sprite = battleUnitSprite(unit);
    return "<div class='" + classes + "' style='--unit-left:" + left + "%;--unit-bottom:" + bottom +
      "%;--unit-scale:" + scale + ";--unit-z:" + zIndex + ";--unit-hp:" + hp +
      "%;' data-map-left='" + left + "' data-map-bottom='" + bottom + "' data-battle-unit='" + esc(unit.id) + "' data-side='" + teamClass + "'>" +
      "<div class='unit-hud'><span class='unit-name'>" + esc(unit.nome) + "</span>" +
      "<span class='unit-health-bar' role='progressbar' aria-label='Vida de " + esc(unit.nome) + "' aria-valuemin='0' aria-valuemax='" + unit.vidaMaxima + "' aria-valuenow='" + unit.vida + "'><i></i></span></div>" +
      "<div class='unit-sprite'>" + sprite + "</div></div>";
  }

  function battleMapCleanupMarkup(mapId:string, mapImage:string):string {
    if (mapId !== "cripta") return "";
    const source = esc(asset(mapImage));
    const patch = function (className:string):string {
      return "<div class='flow-map-cleanup-patch " + className + "'><img src='" + source + "' alt='' aria-hidden='true' draggable='false' loading='eager'></div>";
    };
    return "<div class='flow-map-cleanup' aria-hidden='true'>" +
      patch("patch-legacy-hud") + patch("patch-static-party-warrior") +
      patch("patch-static-party-assassin") + "</div>";
  }

  // Texto da recarga no cartão da ação: o jogo não usa mana, cada habilidade volta depois de N turnos.
  function cooldownText(action:AcaoParaTela):string {
    if (action.recargaTotal === 0) return "Sem recarga · sempre disponível";
    const total = "recarga de " + action.recargaTotal + " turno" + (action.recargaTotal > 1 ? "s" : "");
    if (action.recargaRestante > 0) return "Volta em " + action.recargaRestante + " turno" + (action.recargaRestante > 1 ? "s" : "") + " · " + total;
    return "Pronta · " + total + " ao usar";
  }

  // Quantas habilidades do herói estão prontas, com a recarga de cada uma no título.
  function readySkillsMarkup(unit:CombatenteParaTela):string {
    if (!unit.recargas.length) return "";
    const ready = unit.recargas.filter(function (skill) { return skill.restante === 0; }).length;
    const detail = unit.recargas.map(function (skill) {
      return skill.nome + ": " + (skill.restante === 0 ? "pronta" : skill.restante + " turno(s)");
    }).join(" · ");
    return "<span class='flow-party-cooldowns' title='" + esc(detail) + "'>PRONTAS " + ready + "/" + unit.recargas.length + "</span>";
  }

  // Posição de quem age na fila da rodada (ex.: " · TURNO 2/5").
  function turnPositionText(engineState:EstadoDaBatalha | null):string {
    if (!engineState || !engineState.idDaVez) return "";
    const position = engineState.filaDeTurnos.indexOf(engineState.idDaVez);
    return position < 0 ? "" : " · TURNO " + (position + 1) + "/" + engineState.filaDeTurnos.length;
  }

  function battleActionMarkup(action:AcaoParaTela):string {
    const needsTarget = action.tipoAlvo === "inimigo" || action.tipoAlvo === "aliado";
    const choices = action.alvosValidos || [];
    const targetSelect = needsTarget ? "<label class='flow-target-label'>Alvo<select data-target-for='" + esc(action.nome) + "'>" +
      choices.map(function (target) { return "<option value='" + esc(target.id) + "'>" + esc(target.nome) + "</option>"; }).join("") +
      "</select></label>" : "";
    const disabled = !action.disponivel || !state.battleState || !state.battleState.aguardandoJogador || state.battleBusy || (needsTarget && choices.length === 0);
    const reason = action.motivo || (choices.length === 0 && needsTarget ? "Nenhum alvo válido." : action.recargaRestante ? "Recarga: " + action.recargaRestante + " turno(s)." : "");
    const metadata = "<span class='flow-action-meta'>" + esc(cooldownText(action)) + "</span>";
    return "<article class='flow-action-card'><div><h4>" + esc(action.nome) + "</h4><p>" + esc(action.descricao) + "</p>" +
      metadata + (reason ? "<span class='flow-action-reason'>" + esc(reason) + "</span>" : "") + "</div>" + targetSelect +
      "<button type='button' class='flow-small-btn' data-action='execute-battle-action' data-skill='" + esc(action.nome) + "' " + (disabled ? "disabled" : "") + ">USAR</button></article>";
  }

  function battleCommandButton(command:BattleCommand, label:string, disabled:boolean):string {
    return "<button type='button' class='flow-command-button " + (state.battleCommand === command ? "is-selected" : "") + "' data-action='battle-command' data-id='" + command + "' aria-pressed='" + (state.battleCommand === command) + "' " + (disabled ? "disabled" : "") + ">" + label + "</button>";
  }

  function partyCardMarkup(unit:CombatenteParaTela):string {
    const hp = Math.max(0, Math.min(100, unit.vidaMaxima ? unit.vida / unit.vidaMaxima * 100 : 0));
    const effects = unit.efeitos.length ? unit.efeitos.map(function (effect:EfeitoParaTela) {
      return "<span class='flow-status-chip' title='" + esc(effect.turnosRestantes + " turno(s) restantes") + "'>" + esc(effect.nome) + (effect.cargas > 1 ? " ×" + effect.cargas : "") + "</span>";
    }).join("") : "<span class='flow-status-empty'>SEM STATUS</span>";
    const classes = "flow-party-member" + (unit.ehDaVez ? " is-active" : "") + (!unit.estaVivo ? " is-defeated" : "");
    return "<article class='" + classes + "'><div class='flow-party-portrait'>" + battleUnitSprite(unit) + "</div>" +
      "<div class='flow-party-details'><div class='flow-party-name'><strong>" + esc(unit.nome) + "</strong><span>NV " + (unit.nivel === null ? "—" : unit.nivel) + "</span></div>" +
      "<span class='flow-party-health-text'>PV " + unit.vida + "/" + unit.vidaMaxima + "</span>" +
      "<span class='flow-party-health-bar' role='progressbar' aria-label='Vida de " + esc(unit.nome) + "' aria-valuemin='0' aria-valuemax='" + unit.vidaMaxima + "' aria-valuenow='" + unit.vida + "'><i style='width:" + hp + "%'></i></span>" +
      "<div class='flow-party-statuses'>" + effects + "</div>" + readySkillsMarkup(unit) + "</div></article>";
  }

  type OutcomeKind = "victory" | "defeat" | "draw" | "stage";

  function outcomeKind(engineState:EstadoDaBatalha):OutcomeKind | null {
    if (engineState.resultado) {
      if (engineState.resultado.ladoVencedor === 0) return "victory";
      return engineState.resultado.ladoVencedor === null ? "draw" : "defeat";
    }
    return engineState.estagioPendente ? "stage" : null;
  }

  function heroProgressMarkup(progress:HeroProgress[], xpPerHero:number):string {
    if (!progress.length) return "";
    return "<ul class='flow-outcome-heroes'>" + progress.map(function (item) {
      const hero = DATA.characters.find(function (entry) { return normalizeName(entry.name) === normalizeName(item.classe); });
      const leveledUp = item.nivel > item.nivelAnterior;
      const nextLevel = item.xpProximoNivel === null ? "NÍVEL MÁXIMO" : "PRÓXIMO NÍVEL: " + item.xp + "/" + item.xpProximoNivel + " XP";
      return "<li class='flow-outcome-hero" + (leveledUp ? " leveled" : "") + "'>" +
        "<div class='flow-outcome-portrait'>" + (hero ? heroSprite(hero, "") : "") + "</div>" +
        "<div class='flow-outcome-hero-copy'><strong>" + esc(item.nome) + "</strong>" +
        "<span class='flow-outcome-xp-gain'>+" + xpPerHero + " XP</span>" +
        "<span>NV " + item.nivelAnterior + (leveledUp ? " → " + item.nivel : "") + " · " + esc(nextLevel) + "</span>" +
        (leveledUp ? "<em>SUBIU DE NÍVEL!</em>" : "") + "</div></li>";
    }).join("") + "</ul>";
  }

  function renderOutcome(engineState:EstadoDaBatalha, mode:ModeData):string {
    const kind = outcomeKind(engineState);
    if (!kind || state.outcomeHidden) return "";
    const runtime = window.EldrathGameRuntime;
    const stageInfo = engineState.estagio;
    const pending = engineState.estagioPendente;
    const result = engineState.resultado;
    const titles:Record<OutcomeKind, string> = { victory: "VITÓRIA", defeat: "DERROTA", draw: "EMPATE", stage: "ESTÁGIO CONCLUÍDO" };
    let subtitle = mode.name.toUpperCase();
    if (pending) subtitle += " · ESTÁGIO 1-" + pending.estagioConcluido + " DE " + (stageInfo ? stageInfo.total : 3);
    else if (stageInfo) subtitle += " · ESTÁGIO 1-" + stageInfo.atual + " DE " + stageInfo.total;
    subtitle += " · RODADA " + engineState.rodada;
    const motivo = pending ? pending.motivo : (result ? result.motivo : "");
    let reward = "";
    let actions = "";
    if (kind === "stage" && pending) {
      reward = "<div class='flow-outcome-xp'><span class='flow-outcome-xp-label'>XP DO ESTÁGIO</span><strong>+" + pending.xpDoEstagio + " XP</strong>" +
        "<span class='flow-outcome-xp-note'>XP acumulado na Masmorra: " + pending.xpAcumulado + " por herói. Ele é creditado aos heróis quando a Masmorra termina.</span></div>" +
        "<p class='flow-outcome-note'>Antes do estágio 1-" + pending.proximoEstagio + ", sobreviventes recuperam 15% da vida máxima e heróis derrotados voltam com 25%.</p>";
      actions = "<button type='button' class='flow-btn gold' data-action='outcome-advance-stage'>AVANÇAR PARA O ESTÁGIO 1-" + pending.proximoEstagio + "</button>" +
        "<button type='button' class='flow-btn secondary' data-action='back-menu'>SALVAR E SAIR</button>";
    } else if (result) {
      const xp = result.xpPorHeroi;
      const progress = xp > 0 && runtime ? runtime.getHeroProgress(xp) : [];
      if (mode.id === "duelo") {
        reward = "<div class='flow-outcome-xp'><span class='flow-outcome-xp-label'>XP RECEBIDO</span><strong>0 XP</strong><span class='flow-outcome-xp-note'>O Duelo não concede XP.</span></div>";
      } else if (xp > 0) {
        const label = kind === "victory" ? "XP RECEBIDO POR HERÓI" : "XP DOS ESTÁGIOS VENCIDOS";
        const note = kind === "victory" ? "Creditado uma única vez e salvo nesta campanha." :
          "Pela regra da Masmorra, o XP dos estágios vencidos é creditado mesmo com a derrota.";
        reward = "<div class='flow-outcome-xp'><span class='flow-outcome-xp-label'>" + label + "</span><strong>+" + xp + " XP</strong><span class='flow-outcome-xp-note'>" + note + "</span></div>" +
          heroProgressMarkup(progress, xp);
      } else {
        reward = "<div class='flow-outcome-xp'><span class='flow-outcome-xp-label'>XP RECEBIDO</span><strong>0 XP</strong><span class='flow-outcome-xp-note'>" +
          (kind === "victory" ? "Este resultado não concede XP." : "Nenhum XP é concedido nesta derrota.") + "</span></div>";
      }
      const retryLabel = kind === "victory" ? "JOGAR NOVAMENTE" : "TENTAR NOVAMENTE";
      actions = "<button type='button' class='flow-btn gold' data-action='outcome-retry'>" + retryLabel + "</button>" +
        "<button type='button' class='flow-btn secondary' data-action='outcome-change-team'>ALTERAR EQUIPE</button>" +
        "<button type='button' class='flow-btn secondary' data-action='back-menu'>CAMPANHAS</button>";
      actions += "<p class='flow-outcome-note'>Esta campanha fica registrada como concluída. Jogar de novo cria uma nova campanha no mesmo perfil.</p>";
    }
    return "<div class='flow-outcome-backdrop' data-outcome='" + kind + "'>" +
      "<section class='flow-outcome flow-panel' role='dialog' aria-modal='false' aria-labelledby='flow-outcome-title'>" +
      "<header class='flow-outcome-head'><span class='flow-outcome-kicker'>" + esc(subtitle) + "</span>" +
      "<h2 id='flow-outcome-title'>" + titles[kind] + "</h2>" +
      (motivo ? "<p>" + esc(motivo) + "</p>" : "") + "</header>" +
      reward + "<div class='flow-outcome-actions'>" + actions + "</div>" +
      "<button type='button' class='flow-outcome-dismiss' data-action='outcome-toggle'>VER ARENA E REGISTRO</button>" +
      "</section></div>";
  }

  function renderBattle():string {
    const mode = currentMode();
    const map = currentMap();
    if (!mode || !map) return header("BATALHA", "Selecione um modo e um mapa para iniciar.");
    const engineState = state.battleState;
    const stageText = engineState && engineState.estagio ? " · ESTÁGIO " + engineState.estagio.atual + "/" + engineState.estagio.total : "";
    const activeUnit = engineState ? engineState.equipes.flatMap(function (team) { return team.membros; }).find(function (unit) { return unit.ehDaVez; }) : null;
    const statusText = state.battleError ? "ERRO: " + state.battleError : (!engineState ? "Iniciando o motor de combate…" :
      (engineState.resultado ? engineState.resultado.motivo : engineState.estagioPendente ? engineState.estagioPendente.motivo : (state.battleBusy ? "Resolvendo a ação…" :
        (!engineState.aguardandoJogador ? "A máquina está executando seus turnos…" : "Sua vez: " + (activeUnit ? activeUnit.nome : "escolha uma ação.")))));
    const unitMarkup = engineState ? engineState.equipes.map(function (team:EquipeParaTela, teamIndex:number) {
      return team.membros.map(function (unit, index) { return battleUnitMarkup(unit, teamIndex, index, team.membros.length); }).join("");
    }).join("") : "";
    const actions = engineState && engineState.aguardandoJogador && window.EldrathGameRuntime ? window.EldrathGameRuntime.getActions() : [];
    const visibleActions = actions.filter(function (action) {
      return state.battleCommand === "attack" ? normalizeName(action.nome) === "ataque basico" : normalizeName(action.nome) !== "ataque basico";
    });
    const outcomeOpen = engineState ? outcomeKind(engineState) : null;
    const actionPanel = engineState && outcomeOpen ? "<div class='flow-result'><h3>" + esc(engineState.resultado ? (engineState.resultado.vencedor || "Empate") : "Estágio concluído") + "</h3><p>" +
      esc(engineState.resultado ? engineState.resultado.motivo : engineState.estagioPendente ? engineState.estagioPendente.motivo : "") + "</p>" +
      "<button type='button' class='flow-small-btn' data-action='outcome-toggle'>VER RESULTADO</button></div>" :
      (visibleActions.length ? "<div class='flow-action-list'>" + visibleActions.map(battleActionMarkup).join("") + "</div>" :
        "<p class='flow-detail-copy'>" + esc(actions.length ? "Esta classe não possui outras ações liberadas." : statusText) + "</p>");
    const recentEvents = window.EldrathGameRuntime ? window.EldrathGameRuntime.getEvents().slice(-8).reverse() : [];
    const eventLog = recentEvents.length ? "<ol class='flow-combat-log'>" + recentEvents.map(function (item) {
      return "<li class='event-" + esc(item.tipo) + "'><span>R" + item.rodada + "</span> " + esc(item.mensagem) + "</li>";
    }).join("") + "</ol>" : "<p class='flow-hint'>O registro do combate aparecerá aqui.</p>";
    const party = engineState ? (mode.id === "duelo" ? engineState.equipes.flatMap(function (team) { return team.membros; }) : engineState.equipes[0].membros) : [];
    const partyMarkup = party.map(partyCardMarkup).join("");
    const partyColumns = Math.max(1, party.length);
    const errorNotice = state.saveError ? "<div class='flow-battle-inline-notice' role='status'>Falha ao salvar: " + esc(state.saveError) + " O save anterior foi preservado.</div>" : "";
    const warningMarkup = engineState && engineState.avisos.length ? "<div class='flow-battle-warnings-inline'><strong>AVISOS</strong>" + engineState.avisos.slice(0, 3).map(function (warning) { return "<p>" + esc(warning) + "</p>"; }).join("") + "</div>" : "";
    const battleStatus = "<div class='flow-battle-status' aria-live='polite'><strong>" + esc(activeUnit ? "VEZ DE " + activeUnit.nome : engineState && (engineState.resultado || engineState.estagioPendente) ? "COMBATE ENCERRADO" : "AGUARDANDO COMBATE") + "</strong>" +
      "<span>RODADA " + (engineState ? engineState.rodada : "—") + turnPositionText(engineState) + "</span></div>" +
      "<button type='button' class='flow-small-btn secondary flow-battle-menu' data-action='back-menu'>MENU</button>";
    return header("BATALHA", "ETAPA 5 · " + esc(mode.name.toUpperCase()) + stageText + " · RODADA " + (engineState ? engineState.rodada : "—"), battleStatus) +
      "<main class='flow-body flow-body-battle'><div class='flow-wrap flow-wrap-battle'>" +
      "<div class='flow-battle-stage'><div class='flow-battle-board' id='battle-board' data-map='" + esc(map.id) + "' style='--arena-ratio:" + (map.width / map.height) + ";--arena-inverse-ratio:" + (map.height / map.width) + "'>" + image(map.image, map.name, "board-bg") + battleMapCleanupMarkup(map.id, map.image) + "<div class='flow-battle-actors'>" + unitMarkup + "</div>" +
      "</div></div><section class='flow-battle-hud' aria-label='Painel de combate'><div class='flow-hud-main'>" +
      "<nav class='flow-command-menu' aria-label='Comandos de combate'><span class='flow-command-caption'>COMANDOS</span>" +
      battleCommandButton("attack", "ATAQUE", !engineState || !engineState.aguardandoJogador || state.battleBusy || !!engineState.resultado) +
      battleCommandButton("actions", "AÇÕES", !engineState || !engineState.aguardandoJogador || state.battleBusy || !!engineState.resultado) + "</nav>" +
      "<section class='flow-hud-skills'>" + errorNotice + "<h2 class='flow-section-title'>" + (state.battleCommand === "attack" ? "ATAQUE" : "AÇÕES E HABILIDADES") + "</h2>" + actionPanel + "</section>" +
      "<section class='flow-hud-log'><h2 class='flow-section-title'>REGISTRO DO COMBATE</h2><div class='flow-log-scroll'>" + warningMarkup + eventLog + "</div></section></div>" +
      "<div class='flow-party-strip' style='--party-columns:" + partyColumns + "' aria-label='Personagens participantes'>" + partyMarkup + "</div></section>" +
      "</div></div>" + (engineState ? renderOutcome(engineState, mode) : "") + "</main>";
  }

  function hydrateSprites(root:HTMLElement):void {
    root.querySelectorAll<HTMLElement>("[data-hero-sprite]").forEach(function (node) {
      const heroId = node.getAttribute("data-hero-sprite");
      if (!isCharacterId(heroId)) return;
      const hero = heroById(heroId);
      if (!hero) return;
      const unit = node.closest<HTMLElement>(".flow-battle-unit");
      if (unit || node.closest(".demo-unit")) {
        window.EldrathCombatAnimations.attachHero(node, hero, !!unit && unit.classList.contains("is-defeated"));
      } else {
        window.EldrathCombatAnimations.setFrame(node, hero, 0, 0);
      }
    });
    root.querySelectorAll<HTMLElement>("[data-enemy-sprite]").forEach(function (node) {
      const enemyId = node.getAttribute("data-enemy-sprite");
      if (!isEnemyId(enemyId)) return;
      const enemy = enemyById(enemyId);
      if (!enemy) return;
      const unit = node.closest<HTMLElement>(".flow-battle-unit");
      if (unit || node.closest(".demo-unit")) {
        window.EldrathCombatAnimations.attachEnemy(node, enemy, !!unit && unit.classList.contains("is-defeated"));
      } else {
        window.EldrathCombatAnimations.setFrame(node, enemy, 0, 0);
      }
    });
  }

  function objectPositionFactor(value:string, freeSpace:number):number {
    const token = value.toLowerCase();
    if (token === "left" || token === "top") return 0;
    if (token === "right" || token === "bottom") return 1;
    if (token === "center") return .5;
    if (token.endsWith("%")) {
      const percentage = Number.parseFloat(token);
      return Number.isFinite(percentage) ? percentage / 100 : .5;
    }
    if (token.endsWith("px")) {
      const pixels = Number.parseFloat(token);
      return Number.isFinite(pixels) && freeSpace !== 0 ? pixels / freeSpace : 0;
    }
    return .5;
  }

  function clamp(value:number, minimum:number, maximum:number):number {
    if (maximum < minimum) return (minimum + maximum) / 2;
    return Math.min(maximum, Math.max(minimum, value));
  }

  function layoutBattleUnits():void {
    const board = document.getElementById("battle-board");
    const image = board && board.querySelector<HTMLImageElement>("img.board-bg");
    if (!board || !image) return;
    if (!image.complete || !image.naturalWidth || !image.naturalHeight) {
      image.addEventListener("load", function () { window.requestAnimationFrame(layoutBattleUnits); }, { once: true });
      return;
    }

    const boardRect = board.getBoundingClientRect();
    if (!boardRect.width || !boardRect.height) return;
    const fit = window.getComputedStyle(image).objectFit;
    const containScale = Math.min(boardRect.width / image.naturalWidth, boardRect.height / image.naturalHeight);
    const coverScale = Math.max(boardRect.width / image.naturalWidth, boardRect.height / image.naturalHeight);
    const scale = fit === "contain" ? containScale
      : fit === "none" ? 1
        : fit === "scale-down" ? Math.min(1, containScale)
          : Math.max(coverScale, 0);
    const renderedWidth = fit === "fill" ? boardRect.width : image.naturalWidth * scale;
    const renderedHeight = fit === "fill" ? boardRect.height : image.naturalHeight * scale;
    const freeX = boardRect.width - renderedWidth;
    const freeY = boardRect.height - renderedHeight;
    const position = window.getComputedStyle(image).objectPosition.trim().split(/\s+/);
    const offsetX = freeX * objectPositionFactor(position[0] || "50%", freeX);
    const offsetY = freeY * objectPositionFactor(position[1] || position[0] || "50%", freeY);

    const cleanup = board.querySelector<HTMLElement>(".flow-map-cleanup");
    if (cleanup) {
      cleanup.style.left = offsetX + "px";
      cleanup.style.top = offsetY + "px";
      cleanup.style.width = renderedWidth + "px";
      cleanup.style.height = renderedHeight + "px";
      cleanup.dataset.aligned = "true";
    }

    board.querySelectorAll<HTMLElement>(".flow-battle-unit[data-map-left][data-map-bottom]").forEach(function (unit) {
      const mapLeft = Number.parseFloat(unit.dataset.mapLeft || "50");
      const mapBottom = Number.parseFloat(unit.dataset.mapBottom || "50");
      const sourceX = mapLeft / 100 * renderedWidth;
      const sourceY = (100 - mapBottom) / 100 * renderedHeight;
      const projectedLeft = (sourceX + offsetX) / boardRect.width * 100;
      const viewY = (sourceY + offsetY) / boardRect.height * 100;
      const projectedBottom = 100 - viewY;
      const unitRect = unit.getBoundingClientRect();
      const visualSafety = 24;
      const halfWidth = (unitRect.width / 2 + visualSafety) / boardRect.width * 100;
      const unitHeight = (unitRect.height + visualSafety) / boardRect.height * 100;
      const bottomSafety = visualSafety / boardRect.height * 100;
      const viewLeft = clamp(projectedLeft, halfWidth, 100 - halfWidth);
      const viewBottom = clamp(projectedBottom, bottomSafety, 100 - unitHeight);
      unit.style.setProperty("--unit-left", viewLeft + "%");
      unit.style.setProperty("--unit-bottom", viewBottom + "%");
      unit.style.setProperty("--unit-z", String(10 + Math.round((100 - viewBottom) / 10)));
      if (Math.abs(viewLeft - projectedLeft) > .01 || Math.abs(viewBottom - projectedBottom) > .01) {
        unit.dataset.positionClamped = "true";
      } else {
        delete unit.dataset.positionClamped;
      }
    });
  }

  function scheduleBattleUnitLayout():void {
    window.requestAnimationFrame(layoutBattleUnits);
  }

  function render():void {
    atualizarTrilhaDaArea();
    if (state.screen === "menu") {
      window.EldrathCombatAnimations.release(flow);
      flow.classList.remove("is-open");
      sceneFrame.classList.remove("navigation-active");
      return;
    }
    sceneFrame.classList.add("navigation-active");
    flow.classList.add("is-open");
    let markup = "";
    if (state.screen === "profiles") markup = renderProfiles();
    if (state.screen === "new-profile") markup = renderNewProfile();
    if (state.screen === "campaigns") markup = renderCampaigns();
    if (state.screen === "modes") markup = renderModes();
    if (state.screen === "maps") markup = renderMaps();
    if (state.screen === "characters") markup = renderCharacters();
    if (state.screen === "preparation") markup = renderPreparation();
    if (state.screen === "battle") markup = renderBattle();
    window.EldrathCombatAnimations.release(flow);
    flow.innerHTML = markup;
    hydrateSprites(flow);
    bindSaveInputs();
    atualizarControlesDeMusica();
    scheduleBattleUnitLayout();
  }

  function goBack():void {
    state.message = "";
    if (state.screen === "profiles") state.screen = "menu";
    else if (state.screen === "new-profile" || state.screen === "campaigns") state.screen = "profiles";
    else if (state.screen === "modes") state.screen = state.profileId ? "campaigns" : "profiles";
    else if (state.screen === "maps") state.screen = "modes";
    else if (state.screen === "characters") state.screen = "maps";
    else if (state.screen === "preparation") state.screen = "characters";
    else if (state.screen === "battle") state.screen = "preparation";
    render();
  }

  function toggleHero(id:CharacterId):void {
    const mode = currentMode();
    if (!mode) return;
    const current = state.selectedHeroIds.indexOf(id);
    if (current !== -1) {
      state.selectedHeroIds.splice(current, 1);
      state.message = "";
    } else if (state.selectedHeroIds.length >= mode.slots) {
      state.message = "A equipe já tem o máximo de personagens para este modo.";
    } else {
      state.selectedHeroIds.push(id);
      state.message = "";
    }
    render();
  }

  function buildBattleConfig():BattleRequestConfig {
    const mode = currentMode();
    if (!mode || !currentMap()) throw new Error("Selecione um modo e um mapa para iniciar.");
    return {
      mode: mode.id,
      characters: selectedHeroes(),
    };
  }

  function beginBattle():void {
    if (!isTeamValid() || !currentMap()) return;
    iraAtivaNaRaid = false;
    state.screen = "battle";
    state.battleState = null;
    state.battleBusy = false;
    state.battleError = "";
    state.saveError = "";
    state.battleCommand = "attack";
    state.outcomeHidden = false;
    render();
    const config = { ...buildBattleConfig(), resume: state.resumeCampaign };
    window.dispatchEvent(new CustomEvent("eldrath:battle:requested", { detail: config }));
  }

  function continueCampaign(campaignId:string | null):void {
    if (!state.profileId || !campaignId) return;
    try {
      const campaign = window.EldrathGameRuntime.selectCampaign(state.profileId, campaignId);
      state.campaignId = campaign.id;
      state.message = "";
      if (campaign.status === "completed") {
        state.message = "Esta campanha foi concluída. Crie uma nova para começar outra jornada.";
        render();
        return;
      }
      if (!campaign.mode) {
        state.modeId = null;
        state.mapId = null;
        state.selectedHeroIds = [];
        state.resumeCampaign = false;
        state.screen = "modes";
        render();
        return;
      }
      state.modeId = campaign.mode;
      state.mapId = DATA.modes[campaign.mode].mapId;
      state.selectedHeroIds = campaign.selectedCharacterIds.filter(isCharacterId);
      state.resumeCampaign = campaign.status === "in-progress";
      if (state.selectedHeroIds.length === DATA.modes[campaign.mode].slots && isTeamValid()) {
        beginBattle();
        return;
      }
      state.screen = "characters";
      render();
    } catch (error) {
      state.message = error instanceof Error ? error.message : String(error);
      state.screen = "campaigns";
      render();
    }
  }

  function exportProfileSave(profileId:string | null):void {
    if (!profileId) return;
    try {
      const raw = window.EldrathGameRuntime.exportSave(profileId);
      const profile = window.EldrathGameRuntime.getSaveProfile(profileId);
      const url = URL.createObjectURL(new Blob([raw], { type: "application/json" }));
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "eldrath-" + normalizeNickname(profile.nickname).replace(/[^a-z0-9_-]+/g, "-") + ".json";
      anchor.click();
      window.setTimeout(function () { URL.revokeObjectURL(url); }, 0);
      state.message = "Save exportado.";
    } catch (error) {
      state.message = error instanceof Error ? error.message : String(error);
    }
    render();
  }

  function bindSaveInputs():void {
    const form = flow.querySelector<HTMLFormElement>("#new-profile-form");
    if (form) form.addEventListener("submit", function (event) {
      event.preventDefault();
      const input = form.querySelector<HTMLInputElement>("#nickname-input");
      if (!input) return;
      const nickname = input.value.normalize("NFKC").trim();
      try {
        const profile = window.EldrathGameRuntime.createSaveProfile(nickname);
        const campaign = window.EldrathGameRuntime.createCampaign(profile.id);
        state.profileId = profile.id;
        state.campaignId = campaign.id;
        state.modeId = null;
        state.mapId = null;
        state.selectedHeroIds = [];
        state.resumeCampaign = false;
        state.message = "";
        state.screen = "modes";
        render();
      } catch (error) {
        const existing = window.EldrathGameRuntime.listSaveProfiles().find(function (profile) {
          return profile.id === normalizeNickname(nickname);
        });
        if (existing) {
          state.profileId = existing.id;
          state.message = "Esse apelido já existe. O perfil foi carregado; escolha uma campanha ou crie outra.";
          state.screen = "campaigns";
        } else {
          state.message = error instanceof Error ? error.message : String(error);
        }
        render();
      }
    });

    const input = flow.querySelector<HTMLInputElement>("#save-import-file");
    if (input) input.addEventListener("change", function () {
      const file = input.files && input.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onerror = function () { state.message = "Não foi possível ler o arquivo selecionado."; render(); };
      reader.onload = function () {
        try {
          const profile = window.EldrathGameRuntime.importSave(String(reader.result || ""));
          state.profileId = profile.id;
          state.message = "Save de " + profile.nickname + " importado.";
          state.screen = "campaigns";
        } catch (error) {
          state.message = error instanceof Error ? error.message : String(error);
          state.screen = "profiles";
        }
        render();
      };
      reader.readAsText(file);
    });
  }

  async function runAnimation(heroId:CharacterId, preview:boolean, actorId?:string, targetId?:string, actionName?:string):Promise<boolean> {
    const hero = heroById(heroId);
    if (!hero) return false;
    const root = preview ? document.getElementById("animation-preview") : document.getElementById("battle-board");
    if (!(root instanceof HTMLElement)) return false;
    let source:HTMLElement | null = null;
    let target:HTMLElement | null = null;
    if (preview) {
      source = root.querySelector<HTMLElement>("[data-demo-unit='" + hero.id + "'] [data-hero-sprite]");
      target = root.querySelector<HTMLElement>(".demo-unit.enemy .demo-target") || root.querySelector<HTMLElement>(".demo-unit.enemy [data-hero-sprite]");
    } else {
      const units = Array.from(root.querySelectorAll<HTMLElement>("[data-battle-unit]"));
      const sourceUnit = units.find(function (node) { return node.getAttribute("data-battle-unit") === actorId; });
      const targetUnit = units.find(function (node) { return node.getAttribute("data-battle-unit") === targetId; });
      source = sourceUnit ? sourceUnit.querySelector<HTMLElement>(".hero-sprite") : null;
      target = targetUnit ? targetUnit.querySelector<HTMLElement>(".hero-sprite, .enemy-sprite") : null;
    }
    if (source) return window.EldrathCombatAnimations.play(hero.id, source, target, actionName);
    return false;
  }

  interface ActiveCombatant { unit: CombatenteParaTela; teamIndex: number }

  function currentActor():ActiveCombatant | null {
    const battleState = state.battleState;
    if (!battleState || !battleState.idDaVez) return null;
    for (let teamIndex = 0; teamIndex < battleState.equipes.length; teamIndex += 1) {
      const unit = battleState.equipes[teamIndex].membros.find(function (item) { return item.id === battleState.idDaVez; });
      if (unit) return { unit: unit, teamIndex: teamIndex };
    }
    return null;
  }

  function defaultOpponent(actor:ActiveCombatant | null):CombatenteParaTela | null {
    if (!actor || !state.battleState) return null;
    const otherTeam = state.battleState.equipes[actor.teamIndex === 0 ? 1 : 0];
    return otherTeam?.membros.find(function (unit) { return unit.estaVivo; }) || null;
  }

  function changedCombatants(before:EstadoDaBatalha | null, after:EstadoDaBatalha | null):CombatenteParaTela[] {
    if (!before || !after) return [];
    const previous = new Map<string, CombatenteParaTela>();
    before.equipes.forEach(function (team) {
      team.membros.forEach(function (unit) { previous.set(unit.id, unit); });
    });
    return after.equipes.flatMap(function (team) {
      return team.membros.filter(function (unit) {
        const oldUnit = previous.get(unit.id);
        return !!oldUnit && unit.vida < oldUnit.vida;
      });
    });
  }

  async function animateCombatChanges(before:EstadoDaBatalha | null, after:EstadoDaBatalha | null):Promise<void> {
    const board = document.getElementById("battle-board");
    if (!(board instanceof HTMLElement)) return;
    const changed = changedCombatants(before, after);
    const tasks = changed.map(function (unit) {
      const element = Array.from(board.querySelectorAll<HTMLElement>("[data-battle-unit]"))
        .find(function (node) { return node.getAttribute("data-battle-unit") === unit.id; });
      const sprite = element && element.querySelector<HTMLElement>(".hero-sprite, .enemy-sprite");
      if (!sprite) return Promise.resolve();
      return unit.estaVivo ? window.EldrathCombatAnimations.playHit(sprite) : window.EldrathCombatAnimations.playDeath(sprite);
    });
    await Promise.all(tasks);
  }

  async function animateBattleActor(actorId:string | null, targetId:string | null, actionName?:string, targetIds?:string[]):Promise<void> {
    const battleState = state.battleState;
    if (!battleState || !actorId) return;
    const units = battleState.equipes.flatMap(function (team) { return team.membros; });
    const actor = units.find(function (unit) { return unit.id === actorId; });
    if (!actor) return;
    const hero = DATA.characters.find(function (item) { return normalizeName(item.name) === normalizeName(actor.tipo); });
    const target = units.find(function (unit) { return unit.id === targetId; }) || null;
    if (hero) {
      await runAnimation(hero.id, false, actor.id, target ? target.id : undefined, actionName);
      return;
    }
    const board = document.getElementById("battle-board");
    if (!(board instanceof HTMLElement)) return;
    const nodes = Array.from(board.querySelectorAll<HTMLElement>("[data-battle-unit]"));
    const sourceUnit = nodes.find(function (node) { return node.getAttribute("data-battle-unit") === actor.id; });
    const targetUnit = target && nodes.find(function (node) { return node.getAttribute("data-battle-unit") === target.id; });
    const source = sourceUnit && sourceUnit.querySelector<HTMLElement>(".hero-sprite, .enemy-sprite");
    const targetSprite = targetUnit && targetUnit.querySelector<HTMLElement>(".hero-sprite, .enemy-sprite");
    const areaSprites = (targetIds || []).flatMap(function (id) {
      const node = nodes.find(function (item) { return item.getAttribute("data-battle-unit") === id; });
      const sprite = node && node.querySelector<HTMLElement>(".hero-sprite, .enemy-sprite");
      return sprite ? [sprite] : [];
    });
    const enemy = DATA.enemies.find(function (item) {
      return normalizeName(item.name) === normalizeName(actor.tipo) || normalizeName(item.name) === normalizeName(actor.nome) ||
        (normalizeName(actor.tipo) === "chefe da raid" && item.id === "eldrath");
    });
    if (source && targetSprite && enemy) await window.EldrathCombatAnimations.playEnemy(source, targetSprite, enemy, areaSprites.length > 1 ? areaSprites : undefined);
  }

  function battleIsPaused(battleState:EstadoDaBatalha | null):boolean {
    return !battleState || battleState.aguardandoJogador || !!battleState.resultado || !!battleState.estagioPendente;
  }

  async function advanceMachineTurns():Promise<void> {
    const runtime = window.EldrathGameRuntime;
    if (!runtime) return;
    state.battleBusy = true;
    render();
    try {
      while (!battleIsPaused(state.battleState)) {
        const actor = currentActor();
        const fallbackTarget = defaultOpponent(actor);
        const actorId = actor && actor.unit.id;
        const before = state.battleState;
        state.battleState = runtime.advanceAI();
        const performed = state.battleState.ultimaAcao && state.battleState.ultimaAcao.atorId === actorId ? state.battleState.ultimaAcao : null;
        const changes = changedCombatants(before, state.battleState);
        const hitTarget = changes.find(function (unit) { return unit.id !== actorId; });
        const targetIds = performed && performed.alvosIds.length ? performed.alvosIds :
          [(hitTarget && hitTarget.id) || (fallbackTarget && fallbackTarget.id) || ""].filter(Boolean);
        // A ação já foi resolvida pelo motor; a arena ainda mostra o estado anterior,
        // então a animação toca antes do dano e das barras de vida serem atualizados.
        if (actorId) await animateBattleActor(actorId, targetIds[0] || null, performed ? performed.habilidadeNome : undefined, targetIds);
        await animateCombatChanges(before, state.battleState);
        render();
        await new Promise<void>(function (resolve) { window.setTimeout(resolve, 230); });
      }
    } catch (error:unknown) {
      state.battleError = error instanceof Error ? error.message : String(error);
    }
    state.battleBusy = false;
    render();
  }

  async function advanceStage():Promise<void> {
    const runtime = window.EldrathGameRuntime;
    if (!runtime || state.battleBusy || !state.battleState || !state.battleState.estagioPendente) return;
    try {
      state.battleError = "";
      state.outcomeHidden = false;
      state.battleState = runtime.advanceStage();
    } catch (error:unknown) {
      state.battleError = error instanceof Error ? error.message : String(error);
    }
    render();
    if (state.battleState && !battleIsPaused(state.battleState)) await advanceMachineTurns();
  }

  function restartWithNewCampaign(startNow:boolean):void {
    if (!state.profileId || state.battleBusy) return;
    try {
      const campaign = window.EldrathGameRuntime.createCampaign(state.profileId);
      state.campaignId = campaign.id;
      state.resumeCampaign = false;
      state.message = "";
      state.outcomeHidden = false;
      state.battleState = null;
      if (startNow && isTeamValid() && currentMap()) { beginBattle(); return; }
      state.screen = "characters";
    } catch (error:unknown) {
      state.battleError = error instanceof Error ? error.message : String(error);
    }
    render();
  }

  async function executeBattleAction(skillName:string | null):Promise<void> {
    if (!skillName || state.battleBusy || !window.EldrathGameRuntime || !state.battleState) return;
    const runtime = window.EldrathGameRuntime;
    const actor = currentActor();
    const action = runtime.getActions().find(function (item) { return item.nome === skillName; });
    if (!actor || !action || !action.disponivel) return;
    const selector = Array.from(flow.querySelectorAll("[data-target-for]"))
      .find(function (node) { return node.getAttribute("data-target-for") === skillName; });
    const targetId = selector ? (selector as HTMLSelectElement).value : null;
    state.battleBusy = true;
    state.battleError = "";
    render();
    try {
      const chosenTarget = (action.alvosValidos || []).find(function (target) { return target.id === targetId; });
      const before = state.battleState;
      await animateBattleActor(actor.unit.id, chosenTarget ? chosenTarget.id : null, skillName);
      state.battleState = runtime.execute(skillName, targetId);
      await animateCombatChanges(before, state.battleState);
      render();
      if (!battleIsPaused(state.battleState)) {
        await advanceMachineTurns();
        return;
      }
    } catch (error:unknown) {
      state.battleError = error instanceof Error ? error.message : String(error);
    }
    state.battleBusy = false;
    render();
  }

  async function runTeamAnimations():Promise<void> {
    const heroes = selectedHeroes();
    for (let i = 0; i < heroes.length; i += 1) {
      const root = document.getElementById("battle-board");
      const unit = root instanceof HTMLElement && Array.from(root.querySelectorAll<HTMLElement>("[data-battle-unit]"))
        .find(function (node) { return node.querySelector("[data-hero-sprite='" + heroes[i].id + "']"); });
      const opponent = root instanceof HTMLElement ? root.querySelector<HTMLElement>(".flow-battle-unit.enemy .hero-sprite, .flow-battle-unit.enemy .enemy-sprite") : null;
      const opponentUnit = opponent?.closest<HTMLElement>("[data-battle-unit]");
      if (unit && opponentUnit) await runAnimation(heroes[i].id, false, unit.getAttribute("data-battle-unit") || undefined, opponentUnit.getAttribute("data-battle-unit") || undefined);
    }
  }

  flow.addEventListener("input", function (event:Event) {
    const input = event.target as HTMLInputElement | null;
    if (!(input instanceof HTMLInputElement) || !input.matches("[data-music-volume]")) return;
    trilhaSonora.volume = Number(input.value) / 100;
    atualizarControlesDeMusica();
  });

  flow.addEventListener("click", function (event:MouseEvent) {
    const musicButton = (event.target as Element | null)?.closest("[data-music-toggle]");
    if (musicButton) {
      trilhaSonora.alternarMudo();
      atualizarControlesDeMusica();
      return;
    }
    const button = (event.target as Element | null)?.closest("[data-action]") as HTMLElement | null;
    if (!button) return;
    const action = button.getAttribute("data-action");
    const id = button.getAttribute("data-id");

    if (action === "back") { goBack(); return; }
    if (action === "back-menu") { state.screen = state.profileId ? "campaigns" : "profiles"; render(); return; }
    if (action === "back-preparation") { state.screen = "preparation"; render(); return; }
    if (action === "outcome-toggle") { state.outcomeHidden = !state.outcomeHidden; render(); return; }
    if (action === "outcome-advance-stage") { void advanceStage(); return; }
    if (action === "outcome-retry") { restartWithNewCampaign(true); return; }
    if (action === "outcome-change-team") { restartWithNewCampaign(false); return; }
    if (action === "battle-command" && (id === "attack" || id === "actions")) { state.battleCommand = id; render(); return; }
    if (action === "open-profile" && id) {
      try {
        const profile = window.EldrathGameRuntime.getSaveProfile(id);
        state.profileId = profile.id;
        state.message = "";
        state.screen = "campaigns";
      } catch (error) { state.message = error instanceof Error ? error.message : String(error); state.screen = "profiles"; }
      render();
      return;
    }
    if (action === "new-profile") { state.message = ""; state.screen = "new-profile"; render(); return; }
    if (action === "create-campaign" && id) {
      try {
        const campaign = window.EldrathGameRuntime.createCampaign(id);
        state.profileId = id;
        state.campaignId = campaign.id;
        state.modeId = null;
        state.mapId = null;
        state.selectedHeroIds = [];
        state.resumeCampaign = false;
        state.message = "";
        state.screen = "modes";
      } catch (error) { state.message = error instanceof Error ? error.message : String(error); state.screen = "campaigns"; }
      render();
      return;
    }
    if (action === "continue-campaign") { continueCampaign(id); return; }
    if (action === "export-save") { exportProfileSave(id); return; }
    if (action === "trigger-import") {
      flow.querySelector<HTMLInputElement>("#save-import-file")?.click();
      return;
    }
    if (action === "select-mode" && isModeId(id)) {
      state.modeId = id;
      state.mapId = null;
      state.selectedHeroIds = [];
      state.resumeCampaign = false;
      state.focusedHeroId = "guerreiro";
      state.screen = "maps";
      render();
      return;
    }
    if (action === "select-map" && isMapId(id)) {
      const map = DATA.maps[id];
      if (map && map.available) { state.mapId = id; state.message = ""; render(); }
      return;
    }
    if (action === "continue-maps") {
      const map = currentMap();
      if (map && map.available) { state.screen = "characters"; render(); }
      return;
    }
    if (action === "inspect-hero" && isCharacterId(id)) { state.focusedHeroId = id; render(); return; }
    if (action === "toggle-hero" && isCharacterId(id)) { toggleHero(id); return; }
    if (action === "remove-hero" && isCharacterId(id)) { toggleHero(id); return; }
    if (action === "continue-characters") {
      if (isTeamValid()) { state.screen = "preparation"; render(); }
      return;
    }
    if (action === "play-preview" && isCharacterId(id)) { void runAnimation(id, true); return; }
    if (action === "start-battle") { beginBattle(); return; }
    if (action === "execute-battle-action") { void executeBattleAction(button.getAttribute("data-skill")); return; }
    if (action === "play-team") { void runTeamAnimations(); }
  });

  window.addEventListener("eldrath:music:state", atualizarControlesDeMusica);

  window.addEventListener("eldrath:battle:started", function (event) {
    const battleState = event.detail.state;
    state.battleState = battleState;
    state.battleError = "";
    render();
    if (!battleIsPaused(battleState)) void advanceMachineTurns();
  });

  window.addEventListener("eldrath:battle:error", function (event) {
    state.battleError = event.detail.message || "Não foi possível iniciar a batalha.";
    state.battleBusy = false;
    render();
  });

  window.addEventListener("eldrath:save:error", function (event) {
    state.saveError = event.detail.message || "O progresso não foi salvo.";
    render();
  });

  window.addEventListener("resize", scheduleBattleUnitLayout);

  document.addEventListener("click", function (event:MouseEvent) {
    const target = event.target;
    const play = target instanceof Element ? target.closest("#btnPlay") : null;
    if (!play) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    state.message = "";
    state.screen = "profiles";
    render();
  }, true);

  window.EldrathNavigation = {
    getState: function ():Pick<NavigationState, "screen" | "modeId" | "mapId" | "selectedHeroIds" | "battleState"> {
      return { screen: state.screen, modeId: state.modeId, mapId: state.mapId, selectedHeroIds: state.selectedHeroIds.slice(), battleState: state.battleState };
    },
    getBattleConfig: buildBattleConfig,
    openModes: function ():void { state.screen = "modes"; render(); }
  };
}());

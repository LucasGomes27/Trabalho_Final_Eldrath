// Trilha sonora da interface: o domínio do combate não conhece este módulo.
export type AreaDoJogo = "portoes" | "arena" | "cripta" | "cripta-chefe" | "covil" | "covil-ira";

const ARQUIVOS:Record<AreaDoJogo, string> = {
  "portoes": "assets/audio/01a_portoes_do_abismo_coro.mp3",
  "arena": "assets/audio/02a_arena_de_areia_negra_tambores.mp3",
  "cripta": "assets/audio/03a_cripta_sombria_exploracao.mp3",
  "cripta-chefe": "assets/audio/03b_cripta_sombria_guardiao.mp3",
  "covil": "assets/audio/04a_covil_de_brasas_marcha.mp3",
  "covil-ira": "assets/audio/04b_covil_de_brasas_fase_de_ira.mp3",
};

const PREFERENCES_KEY = "abismo-de-eldrath:music";
const FADE_DURATION_MS = 500;

interface MusicPreferences {
  volume:number;
  muted:boolean;
}

export class TrilhaSonora {
  private readonly audio:HTMLAudioElement;
  private _area:AreaDoJogo | null = null;
  private _areaSolicitada:AreaDoJogo | null = null;
  private _volume = 0.5;
  private _mudo = false;
  private _erro = "";
  private _desbloqueada = false;
  private _processando = false;
  private _fadeFrame = 0;
  private _unlockHandler:((event:Event) => void) | null = null;

  constructor() {
    this.restaurarPreferencias();
    this.audio = new Audio();
    this.audio.preload = "auto";
    this.audio.loop = true;
    this.audio.volume = 0;
    this.audio.addEventListener("error", this.aoFalharCarregamento);
    this.instalarDesbloqueio();
  }

  public get volume():number { return this._volume; }
  public set volume(valor:number) {
    const normalizado = Number.isFinite(valor) ? Math.max(0, Math.min(1, valor)) : this._volume;
    if (normalizado === this._volume) return;
    this._volume = normalizado;
    this.salvarPreferencias();
    if (!this._processando && !this.audio.paused) this.audio.volume = this._mudo ? 0 : this._volume;
    this.publicarEstado();
  }

  public get mudo():boolean { return this._mudo; }
  public set mudo(valor:boolean) {
    const normalizado = Boolean(valor);
    if (normalizado === this._mudo) return;
    this._mudo = normalizado;
    this.salvarPreferencias();
    if (!this._processando && !this.audio.paused) this.audio.volume = this._mudo ? 0 : this._volume;
    this.publicarEstado();
  }

  public get areaAtual():AreaDoJogo | null { return this._area; }
  public get erro():string { return this._erro; }

  public alternarMudo():void { this.mudo = !this._mudo; }

  // Guarda o destino antes do primeiro gesto; o navegador só libera Audio.play() depois dele.
  public tocar(area:AreaDoJogo):void {
    this._areaSolicitada = area;
    if (!this._desbloqueada || (this._area === area && !this.audio.paused && !this._erro)) {
      this.publicarEstado();
      return;
    }
    void this.processarTransicao();
  }

  private restaurarPreferencias():void {
    try {
      const raw = window.localStorage.getItem(PREFERENCES_KEY);
      if (!raw) return;
      const value = JSON.parse(raw) as Partial<MusicPreferences>;
      if (typeof value.volume === "number" && Number.isFinite(value.volume)) this._volume = Math.max(0, Math.min(1, value.volume));
      if (typeof value.muted === "boolean") this._mudo = value.muted;
    } catch { /* Preferências indisponíveis: usa os valores padrão sem afetar o jogo. */ }
  }

  private salvarPreferencias():void {
    try { window.localStorage.setItem(PREFERENCES_KEY, JSON.stringify({ volume: this._volume, muted: this._mudo })); }
    catch { /* O áudio continua funcionando sem persistência local. */ }
  }

  private instalarDesbloqueio():void {
    if (this._unlockHandler || typeof document === "undefined") return;
    this._unlockHandler = () => {
      this._desbloqueada = true;
      this.removerDesbloqueio();
      // Uma interação pode retentar tanto o bloqueio de autoplay quanto uma falha transitória de carga.
      this._erro = "";
      void this.processarTransicao();
    };
    document.addEventListener("pointerdown", this._unlockHandler, true);
    document.addEventListener("keydown", this._unlockHandler, true);
  }

  private removerDesbloqueio():void {
    if (!this._unlockHandler) return;
    document.removeEventListener("pointerdown", this._unlockHandler, true);
    document.removeEventListener("keydown", this._unlockHandler, true);
    this._unlockHandler = null;
  }

  private async processarTransicao():Promise<void> {
    if (this._processando || !this._desbloqueada) return;
    this._processando = true;
    try {
      while (!this._erro && (this._areaSolicitada !== this._area || (this._area !== null && this.audio.paused))) {
        const destino = this._areaSolicitada;
        if (this._area !== null && !this.audio.paused) {
          await this.esmaecer(() => 0);
          this.audio.pause();
          this.audio.volume = 0;
          this._area = null;
        }
        if (destino === null) break;
        if (destino !== this._areaSolicitada) continue;

        this.audio.pause();
        this.audio.src = ARQUIVOS[destino];
        this.audio.loop = true;
        this.audio.volume = 0;
        this._erro = "";
        try {
          await this.audio.play();
        } catch {
          this._area = null;
          this._erro = this.audio.error || this._erro === "Não foi possível carregar esta trilha."
            ? "Não foi possível carregar esta trilha."
            : "Aguardando interação do jogador.";
          this._desbloqueada = false;
          this.instalarDesbloqueio();
          break;
        }
        this._area = destino;
        this.publicarEstado();
        await this.esmaecer(() => this._mudo ? 0 : this._volume);
      }
    } catch {
      this._erro = "Não foi possível reproduzir esta trilha.";
      this.audio.pause();
      this.audio.volume = 0;
      this._area = null;
      this.publicarEstado();
    } finally {
      this._processando = false;
      this.publicarEstado();
      if (this._desbloqueada && !this._erro && (this._areaSolicitada !== this._area || (this._area !== null && this.audio.paused))) {
        void this.processarTransicao();
      }
    }
  }

  private esmaecer(volumeDestino:() => number):Promise<void> {
    if (this._fadeFrame) window.cancelAnimationFrame(this._fadeFrame);
    const volumeInicial = this.audio.volume;
    return new Promise<void>((resolve) => {
      let inicio = 0;
      let concluido = false;
      // Se o navegador suspender requestAnimationFrame (aba em segundo plano), o fade termina
      // pelo temporizador; sem isso `_processando` ficaria preso e nenhuma trilha trocaria mais.
      const limite = window.setTimeout(() => {
        if (concluido) return;
        if (this._fadeFrame) window.cancelAnimationFrame(this._fadeFrame);
        this.audio.volume = this.audio.paused ? 0 : Math.max(0, Math.min(1, volumeDestino()));
        finalizar();
      }, FADE_DURATION_MS + 250);
      const finalizar = ():void => {
        concluido = true;
        window.clearTimeout(limite);
        this._fadeFrame = 0;
        resolve();
      };
      const atualizar = (tempo:number):void => {
        if (concluido) return;
        if (this.audio.paused) {
          this.audio.volume = 0;
          finalizar();
          return;
        }
        if (!inicio) inicio = tempo;
        const progresso = Math.min(1, (tempo - inicio) / FADE_DURATION_MS);
        const alvo = Math.max(0, Math.min(1, volumeDestino()));
        this.audio.volume = Math.max(0, Math.min(1, volumeInicial + (alvo - volumeInicial) * progresso));
        if (progresso >= 1) {
          finalizar();
        } else {
          this._fadeFrame = window.requestAnimationFrame(atualizar);
        }
      };
      this._fadeFrame = window.requestAnimationFrame(atualizar);
    });
  }

  private aoFalharCarregamento = ():void => {
    this._erro = "Não foi possível carregar esta trilha.";
    this._desbloqueada = false;
    this._area = null;
    this.audio.pause();
    this.audio.volume = 0;
    this.instalarDesbloqueio();
    this.publicarEstado();
  };

  private publicarEstado():void {
    if (typeof window === "undefined") return;
    window.dispatchEvent(new CustomEvent("eldrath:music:state", {
      detail: { volume: this._volume, muted: this._mudo, area: this._area, error: this._erro },
    }));
  }
}

export const trilhaSonora = new TrilhaSonora();

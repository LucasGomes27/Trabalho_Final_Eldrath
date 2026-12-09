// Trilha sonora da interface: toca a música de cada área em loop, com troca suave entre áreas.
// Fica em src/ui/ porque usa o navegador (Audio). O domínio não conhece este arquivo.

// Áreas do jogo que têm música própria.
export type AreaDoJogo = 'portoes' | 'arena' | 'cripta' | 'cripta-chefe' | 'covil' | 'covil-ira';

// Arquivo de cada área, dentro de assets/audio/.
const ARQUIVOS:Record<AreaDoJogo, string> = {
    'portoes': 'assets/audio/01a_portoes_do_abismo_coro.mp3',
    'arena': 'assets/audio/02a_arena_de_areia_negra_tambores.mp3',
    'cripta': 'assets/audio/03a_cripta_sombria_exploracao.mp3',
    'cripta-chefe': 'assets/audio/03b_cripta_sombria_guardiao.mp3',
    'covil': 'assets/audio/04a_covil_de_brasas_marcha.mp3',
    'covil-ira': 'assets/audio/04b_covil_de_brasas_fase_de_ira.mp3',
};

// Controla a música de fundo: uma faixa por vez, em loop.
export class TrilhaSonora {
    private _atual:HTMLAudioElement | null = null;
    private _area:AreaDoJogo | null = null;
    private _volume:number = 0.5;
    private _mudo:boolean = false;

    // Volume atual, de 0 a 1.
    public get volume():number {
        return this._volume;
    }

    // Muda o volume, sempre entre 0 e 1.
    public set volume(valor:number) {
        this._volume = Math.max(0, Math.min(1, valor));
        if (this._atual) this._atual.volume = this._mudo ? 0 : this._volume;
    }

    // Se a música está silenciada.
    public get mudo():boolean {
        return this._mudo;
    }

    // Liga ou desliga o som.
    public alternarMudo():void {
        this._mudo = !this._mudo;
        if (this._atual) this._atual.volume = this._mudo ? 0 : this._volume;
    }

    // Toca a música da área; se já estiver tocando, não reinicia.
    public tocar(area:AreaDoJogo):void {
        if (this._area === area) return;
        const nova = new Audio(ARQUIVOS[area]);
        nova.loop = true;
        nova.volume = 0;
        // O navegador só deixa tocar depois do primeiro clique do jogador.
        nova.play().catch(() => {});
        this.esmaecer(this._atual, 0, true);
        this.esmaecer(nova, this._mudo ? 0 : this._volume, false);
        this._atual = nova;
        this._area = area;
    }

    // Leva o volume de uma faixa até o alvo em 1 segundo; pausa a faixa se ela estiver saindo.
    private esmaecer(faixa:HTMLAudioElement | null, alvo:number, pausarNoFim:boolean):void {
        if (faixa === null) return;
        const passos = 20;
        const inicio = faixa.volume;
        let passo = 0;
        const timer = setInterval(() => {
            passo += 1;
            faixa.volume = inicio + (alvo - inicio) * (passo / passos);
            if (passo >= passos) {
                clearInterval(timer);
                if (pausarNoFim) faixa.pause();
            }
        }, 50);
    }
}

import { trilhaSonora } from "./trilhas.js";

interface AmbientParticle {
  x:number; y:number; vx:number; vy:number; size:number; alpha:number; isEmber:boolean; phase:number;
}
interface TorchSpark { x:number; y:number; vx:number; vy:number; life:number; color:string }
interface TorchState {
  rx:number; ry:number; flickerPhase:number; flickerSpeed:number; intensity:number;
  flameHeight:number; flameWidth:number; sway:number; sparks:TorchSpark[];
}

function requireElement<T extends HTMLElement>(id:string):T {
  const element = document.getElementById(id);
  if (!element) throw new Error("Elemento obrigatório ausente: " + id);
  return element as T;
}

function requireCanvasContext(canvas:HTMLCanvasElement, label:string):CanvasRenderingContext2D {
  const context = canvas.getContext("2d");
  if (!context) throw new Error("O canvas " + label + " não oferece contexto 2D.");
  return context;
}

// ALTERAR AQUI: inserir o nome definitivo do jogo quando a equipe decidir.
    const GAME_TITLE = "Abismo de Eldrath";

    // =========================================================================
    // RENDERIZAÇÃO DO TÍTULO EM DUAS LINHAS (ESTILO PIXEL ART RETRÔ)
    // =========================================================================
    function renderGameTitle():void {
      const container = document.getElementById("gameTitleContainer");
      if (!container) return;
      container.setAttribute("aria-label", GAME_TITLE);
      container.innerHTML = "";

      const words = GAME_TITLE.trim().split(/\s+/);
      let lines:string[] = [];
      if (words.length >= 2) {
        const mid = Math.ceil(words.length / 2);
        lines = [words.slice(0, mid).join(" "), words.slice(mid).join(" ")];
      } else {
        lines = [GAME_TITLE];
      }

      lines.forEach((lineText) => {
        const span = document.createElement("span");
        span.textContent = lineText;
        span.className = "retro-title-line block text-xl sm:text-3xl md:text-4xl lg:text-[42px] font-bold uppercase";
        container.appendChild(span);
      });
    }

    // =========================================================================
    // MOTOR DE ÁUDIO AMBIENTE & EFEITOS SONOROS (WEB AUDIO API)
    // =========================================================================
    class DarkAudioEngine {
      public ctx:AudioContext | null = null;
      public muted = true;
      public ambientVolume = 0.6;
      public sfxVolume = 0.75;
      private ambientGain:GainNode | null = null;
      public initialized = false;

      constructor() {
      }

      init():void {
        if (this.initialized) return;
        try {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (!AudioCtx) return;
          this.ctx = new AudioCtx();

          this.ambientGain = this.ctx.createGain();
          this.ambientGain.gain.value = 0;
          this.ambientGain.connect(this.ctx.destination);

          // Drone grave da caverna
          const osc1 = this.ctx.createOscillator();
          const osc2 = this.ctx.createOscillator();
          const filter = this.ctx.createBiquadFilter();
          osc1.type = "sawtooth";
          osc2.type = "triangle";
          osc1.frequency.value = 46;
          osc2.frequency.value = 69;
          filter.type = "lowpass";
          filter.frequency.value = 135;

          const droneGain = this.ctx.createGain();
          droneGain.gain.value = 0.16;
          osc1.connect(filter);
          osc2.connect(filter);
          filter.connect(droneGain);
          droneGain.connect(this.ambientGain);
          osc1.start();
          osc2.start();

          // Crepitar das tochas e magma
          const bufferSize = this.ctx.sampleRate * 2;
          const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
          const data = noiseBuffer.getChannelData(0);
          for (let i = 0; i < bufferSize; i++) {
            const r = Math.random();
            data[i] = r > 0.992 ? (Math.random() * 2 - 1) * 0.75 : (Math.random() * 2 - 1) * 0.04;
          }
          const noise = this.ctx.createBufferSource();
          noise.buffer = noiseBuffer;
          noise.loop = true;

          const crackleFilter = this.ctx.createBiquadFilter();
          crackleFilter.type = "bandpass";
          crackleFilter.frequency.value = 950;
          crackleFilter.Q.value = 1.6;

          const crackleGain = this.ctx.createGain();
          crackleGain.gain.value = 0.22;
          noise.connect(crackleFilter);
          crackleFilter.connect(crackleGain);
          crackleGain.connect(this.ambientGain);
          noise.start();

          this.initialized = true;
        } catch (e) {}
      }

      updateVolumes():void {
        if (!this.initialized || !this.ambientGain || !this.ctx) return;
        const target = this.muted ? 0 : this.ambientVolume * 0.45;
        this.ambientGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.08);
      }

      playHover():void {
        if (this.muted) return;
        if (!this.initialized) this.init();
        if (!this.ctx) return;
        try {
          if (this.ctx.state === "suspended") this.ctx.resume();
          const now = this.ctx.currentTime;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = "square";
          osc.frequency.setValueAtTime(220, now);
          osc.frequency.exponentialRampToValueAtTime(310, now + 0.045);
          gain.gain.setValueAtTime(this.sfxVolume * 0.07, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(now);
          osc.stop(now + 0.055);
        } catch (e) {}
      }

      playClick():void {
        if (this.muted) return;
        if (!this.initialized) this.init();
        if (!this.ctx) return;
        try {
          if (this.ctx.state === "suspended") this.ctx.resume();
          const now = this.ctx.currentTime;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = "triangle";
          osc.frequency.setValueAtTime(175, now);
          osc.frequency.exponentialRampToValueAtTime(82, now + 0.11);
          gain.gain.setValueAtTime(this.sfxVolume * 0.15, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(now);
          osc.stop(now + 0.13);
        } catch (e) {}
      }
    }

    const audioEngine = new DarkAudioEngine();

    // =========================================================================
    // CONFIGURAÇÃO DO CANVAS PIXEL ART & HELPERS DE DESENHO
    // =========================================================================
    const LOGICAL_W = 440;
    const LOGICAL_H = 248;
    const CX = Math.floor(LOGICAL_W / 2);

    const canvas = requireElement<HTMLCanvasElement>("dungeonCanvas");
    const ctx = requireCanvasContext(canvas, "principal");
    ctx.imageSmoothingEnabled = false;

    const bgCanvas = document.createElement("canvas");
    bgCanvas.width = LOGICAL_W;
    bgCanvas.height = LOGICAL_H;
    const bgCtx = requireCanvasContext(bgCanvas, "auxiliar");
    bgCtx.imageSmoothingEnabled = false;

    let darknessLevel = 2;
    let fxLevel = 2;
    let ambientParticles:AmbientParticle[] = [];
    let lastTime = performance.now();

    const torches:TorchState[] = [
      {
        rx: 0.114,
        ry: 0.435,
        flickerPhase: 0.4,
        flickerSpeed: 7.4,
        intensity: 1,
        flameHeight: 1,
        flameWidth: 1,
        sway: 0,
        sparks: []
      },
      {
        rx: 0.886,
        ry: 0.435,
        flickerPhase: 2.7,
        flickerSpeed: 6.9,
        intensity: 1,
        flameHeight: 1,
        flameWidth: 1,
        sway: 0,
        sparks: []
      }
    ];

    function pxRect(targetCtx:CanvasRenderingContext2D, x:number, y:number, w:number, h:number, color:string):void {
      targetCtx.fillStyle = color;
      targetCtx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    }

    function pxPoly(targetCtx:CanvasRenderingContext2D, points:ReadonlyArray<readonly [number, number]>, color:string):void {
      targetCtx.fillStyle = color;
      targetCtx.beginPath();
      points.forEach((pt, idx) => {
        if (idx === 0) targetCtx.moveTo(Math.round(pt[0]), Math.round(pt[1]));
        else targetCtx.lineTo(Math.round(pt[0]), Math.round(pt[1]));
      });
      targetCtx.closePath();
      targetCtx.fill();
    }

    function drawStalactite(targetCtx:CanvasRenderingContext2D, x:number, y:number, w:number, h:number):void {
      pxPoly(targetCtx, [[x, y], [x + w, y], [x + Math.floor(w * 0.52), y + h]], "#090612");
      pxPoly(targetCtx, [[x + 1, y], [x + Math.floor(w * 0.48), y], [x + Math.floor(w * 0.5), y + h - 2]], "#1a132b");
    }

    function drawStalagmite(targetCtx:CanvasRenderingContext2D, x:number, y:number, w:number, h:number):void {
      pxPoly(targetCtx, [[x, y], [x + w, y], [x + Math.floor(w * 0.48), y - h]], "#0a0714");
      pxPoly(targetCtx, [[x + 1, y], [x + Math.floor(w * 0.45), y], [x + Math.floor(w * 0.48), y - h + 2]], "#1d1530");
    }

    function drawPixelCobweb(targetCtx:CanvasRenderingContext2D, isRight:boolean):void {
      const originX = isRight ? LOGICAL_W - 1 : 0;
      const dir = isRight ? -1 : 1;
      targetCtx.strokeStyle = "rgba(175, 168, 204, 0.24)";
      targetCtx.lineWidth = 1;

      const rays:ReadonlyArray<readonly [number, number]> = [
        [68, 8],
        [62, 24],
        [48, 38],
        [30, 50],
        [10, 58]
      ];

      rays.forEach(([dx, dy]) => {
        targetCtx.beginPath();
        targetCtx.moveTo(originX, 0);
        targetCtx.lineTo(originX + dir * dx, dy);
        targetCtx.stroke();
      });

      [0.32, 0.58, 0.85].forEach((scale) => {
        targetCtx.beginPath();
        rays.forEach(([dx, dy], i) => {
          const px = originX + dir * Math.round(dx * scale);
          const py = Math.round(dy * scale);
          if (i === 0) targetCtx.moveTo(px, py);
          else targetCtx.lineTo(px, py);
        });
        targetCtx.stroke();
      });
    }

    function drawHangingChain(targetCtx:CanvasRenderingContext2D, x:number, yTop:number, links:number):void {
      for (let i = 0; i < links; i++) {
        const y = yTop + i * 5;
        pxRect(targetCtx, x - 2, y, 5, 4, "#0b0814");
        pxRect(targetCtx, x - 1, y + 1, 3, 2, "#2f2647");
        pxRect(targetCtx, x, y + 1, 1, 2, "#120d1f");
      }
    }

    function drawTorchBracket(targetCtx:CanvasRenderingContext2D, tx:number, ty:number):void {
      pxRect(targetCtx, tx - 3, ty + 2, 6, 4, "#0d0914");
      pxRect(targetCtx, tx - 2, ty + 3, 4, 2, "#3c2e4f");
      pxRect(targetCtx, tx - 2, ty - 2, 4, 18, "#2b1c14");
      pxRect(targetCtx, tx - 1, ty - 2, 2, 18, "#4d3324");
      pxRect(targetCtx, tx - 4, ty - 4, 8, 4, "#17111f");
      pxRect(targetCtx, tx - 3, ty - 3, 6, 2, "#5c4230");
    }

    // =========================================================================
    // CONSTRUÇÃO DA CAMADA ESTÁTICA DA CAVERNA DO DRAGÃO
    // =========================================================================
    function buildDragonCaveStaticLayer():void {
      // Fundo base escuro roxo-azulado
      pxRect(bgCtx, 0, 0, LOGICAL_W, LOGICAL_H, "#080510");

      // Câmara profunda ao fundo
      pxRect(bgCtx, 92, 24, 256, 134, "#0e0a1a");
      pxRect(bgCtx, 114, 34, 212, 120, "#120d21");

      // Paredões rochosos em perspectiva (esquerda e direita)
      pxPoly(bgCtx, [[0, 0], [116, 26], [116, 162], [0, 212]], "#110c1f");
      pxPoly(bgCtx, [[LOGICAL_W, 0], [324, 26], [324, 162], [LOGICAL_W, 212]], "#110c1f");

      // Pilastras rochosas intermediárias com relevo
      pxPoly(bgCtx, [[22, 12], [74, 22], [74, 184], [22, 202]], "#18112b");
      pxPoly(bgCtx, [[74, 22], [86, 25], [86, 178], [74, 184]], "#0c0817");
      pxPoly(bgCtx, [[366, 12], [418, 22], [418, 202], [366, 184]], "#18112b");
      pxPoly(bgCtx, [[354, 25], [366, 22], [366, 184], [354, 178]], "#0c0817");

      // Blocos e texturas de rocha nas paredes
      const rockBlocks = [
        [28, 42, 38, 16], [32, 64, 34, 18], [26, 132, 42, 20], [30, 158, 36, 18],
        [374, 42, 38, 16], [372, 64, 34, 18], [372, 132, 42, 20], [374, 158, 36, 18]
      ];
      rockBlocks.forEach(([bx, by, bw, bh]) => {
        pxRect(bgCtx, bx, by, bw, bh, "#211838");
        pxRect(bgCtx, bx + 1, by + 1, bw - 2, 2, "#2f234f");
        pxRect(bgCtx, bx, by + bh - 2, bw, 2, "#0b0714");
      });

      // Teto rochoso da caverna
      pxPoly(bgCtx, [[0, 0], [LOGICAL_W, 0], [335, 34], [105, 34]], "#090612");

      // Piso de pedra em perspectiva até o abismo
      pxPoly(bgCtx, [[0, 212], [116, 162], [324, 162], [LOGICAL_W, 212], [LOGICAL_W, LOGICAL_H], [0, LOGICAL_H]], "#130e21");

      // Lajes e fissuras do chão em perspectiva
      const floorRows = [168, 178, 190, 204, 220, 236];
      floorRows.forEach((fy, idx) => {
        pxRect(bgCtx, 0, fy, LOGICAL_W, 1, "#080510");
        if (idx % 2 === 1) {
          pxRect(bgCtx, 88 + idx * 8, fy + 1, 22, 1, "#2a1e45");
          pxRect(bgCtx, 310 - idx * 8, fy + 1, 22, 1, "#2a1e45");
        }
      });

      // Veios sutis de brasa nas rachaduras do chão
      pxRect(bgCtx, 136, 183, 18, 2, "#9e3314");
      pxRect(bgCtx, 286, 195, 22, 2, "#9e3314");
      pxRect(bgCtx, 165, 212, 14, 1, "#c94a1a");

      // Estalactites no teto e estalagmites no chão
      drawStalactite(bgCtx, 96, 24, 10, 24);
      drawStalactite(bgCtx, 128, 30, 8, 18);
      drawStalactite(bgCtx, 302, 30, 8, 18);
      drawStalactite(bgCtx, 332, 24, 10, 24);

      drawStalagmite(bgCtx, 88, 176, 10, 22);
      drawStalagmite(bgCtx, 342, 176, 10, 22);
      drawStalagmite(bgCtx, 42, 224, 14, 26);
      drawStalagmite(bgCtx, 386, 224, 14, 26);

      // Correntes gigantes penduradas
      drawHangingChain(bgCtx, 124, 34, 9);
      drawHangingChain(bgCtx, 316, 34, 9);

      // Teias de aranha nos cantos superiores
      drawPixelCobweb(bgCtx, false);
      drawPixelCobweb(bgCtx, true);

      // Caveiras no canto inferior esquerdo
      pxRect(bgCtx, 74, 206, 9, 8, "#6a627d");
      pxRect(bgCtx, 76, 209, 2, 2, "#0d0914");
      pxRect(bgCtx, 80, 209, 2, 2, "#0d0914");
      pxRect(bgCtx, 75, 214, 7, 3, "#4e475e");

      pxRect(bgCtx, 85, 209, 8, 7, "#585169");
      pxRect(bgCtx, 87, 211, 2, 2, "#0d0914");
      pxRect(bgCtx, 90, 211, 2, 2, "#0d0914");

      // Espada cravada e escudo caído no canto inferior direito
      pxRect(bgCtx, 336, 207, 9, 11, "#39324a");
      pxRect(bgCtx, 338, 209, 5, 7, "#544a6b");
      pxRect(bgCtx, 352, 198, 2, 18, "#7e7594");
      pxRect(bgCtx, 349, 203, 8, 2, "#5c4a38");

      // Suportes das duas tochas nas paredes laterais
      drawTorchBracket(bgCtx, Math.round(torches[0].rx * LOGICAL_W), Math.round(torches[0].ry * LOGICAL_H));
      drawTorchBracket(bgCtx, Math.round(torches[1].rx * LOGICAL_W), Math.round(torches[1].ry * LOGICAL_H));
    }

    // =========================================================================
    // LAGO DE MAGMA, TESOURO E DRAGÃO ANCIÃO DA REFERÊNCIA (image_716824.jpg)
    // =========================================================================
    function drawMagmaAndDragonLair(timeSec:number):void {
      const breath = Math.sin(timeSec * 2.1);
      const wingShift = Math.round(Math.sin(timeSec * 1.9) * 2.0);
      const bodyBob = Math.round(breath * 1.1);
      const lavaPulse = 0.85 + Math.sin(timeSec * 3.2) * 0.15;

      // 1. Halo de contraluz quente da lava atrás do dragão
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const backGlow = ctx.createRadialGradient(CX, 126, 8, CX, 126, 108);
      backGlow.addColorStop(0, `rgba(255, 110, 28, ${(0.34 * lavaPulse).toFixed(2)})`);
      backGlow.addColorStop(0.55, `rgba(170, 42, 16, ${(0.18 * lavaPulse).toFixed(2)})`);
      backGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = backGlow;
      ctx.fillRect(CX - 115, 28, 230, 155);
      ctx.restore();

      // 2. Plataforma de lava incandescente sob o dragão (subida para y=144 para dar folga aos botões)
      const lavaX = 128;
      const lavaY = 144;
      const lavaW = 184;
      const lavaH = 12;
      pxRect(ctx, lavaX - 3, lavaY - 2, lavaW + 6, lavaH + 4, "#240a08");
      pxRect(ctx, lavaX, lavaY, lavaW, lavaH, "#b83512");
      pxRect(ctx, lavaX + 4, lavaY + 2, lavaW - 8, lavaH - 4, "#e8631a");
      pxRect(ctx, lavaX + 12, lavaY + 4, lavaW - 24, 4, "#ffae34");

      // 3. Monte de tesouro dourado e ovo de dragão rachado à esquerda
      const goldX = 134;
      const goldY = 148;
      pxPoly(ctx, [[goldX, goldY], [goldX + 24, goldY - 10], [goldX + 48, goldY]], "#7d5c18");
      pxPoly(ctx, [[goldX + 5, goldY], [goldX + 24, goldY - 8], [goldX + 41, goldY]], "#b88a28");
      pxRect(ctx, goldX + 20, goldY - 5, 3, 2, "#ffe169");
      pxRect(ctx, goldX + 26, goldY - 4, 2, 2, "#ffe169");
      pxRect(ctx, goldX + 18, goldY - 3, 2, 2, "#ff3b5c");
      pxRect(ctx, goldX + 30, goldY - 3, 2, 2, "#3dff8b");

      // Ovo de dragão escuro com fissura de brasa
      pxRect(ctx, goldX + 8, goldY - 11, 7, 11, "#191229");
      pxRect(ctx, goldX + 9, goldY - 12, 5, 1, "#2f244a");
      pxRect(ctx, goldX + 11, goldY - 8, 2, 5, "#ff7b1c");
      pxRect(ctx, goldX + 12, goldY - 6, 1, 2, "#ffe066");

      // 4. CAUDA ESPINHOSA CURVADA À DIREITA
      const tailSway = Math.round(Math.cos(timeSec * 2.0) * 1.4);
      pxPoly(
        ctx,
        [
          [240, 139 + bodyBob],
          [272, 141 + tailSway],
          [292, 128 + tailSway],
          [300, 116 + tailSway],
          [286, 118 + tailSway],
          [268, 130 + tailSway],
          [240, 130 + bodyBob]
        ],
        "#1b132b"
      );
      pxPoly(
        ctx,
        [
          [272, 141 + tailSway],
          [292, 128 + tailSway],
          [288, 127 + tailSway],
          [270, 137 + tailSway]
        ],
        "#362854"
      );
      pxPoly(ctx, [[264, 131 + tailSway], [267, 124 + tailSway], [271, 130 + tailSway]], "#4c3973");
      pxPoly(ctx, [[275, 126 + tailSway], [278, 119 + tailSway], [282, 125 + tailSway]], "#4c3973");
      pxPoly(ctx, [[290, 119 + tailSway], [302, 108 + tailSway], [305, 122 + tailSway]], "#5a4585");

      // 5. ASAS ABERTAS COM MEMBRANAS AVERMELHADAS E FALANGES
      const lWingTipX = 128;
      const lWingTipY = 100 + wingShift;
      const lElbowX = 158;
      const lElbowY = 74 + Math.round(wingShift * 0.7);
      const lShoulderX = 198;
      const lShoulderY = 100 + bodyBob;

      pxPoly(
        ctx,
        [
          [lShoulderX, lShoulderY],
          [lElbowX, lElbowY],
          [lWingTipX, lWingTipY],
          [143, 119 + wingShift],
          [162, 113 + wingShift],
          [179, 122 + bodyBob],
          [194, 124 + bodyBob]
        ],
        "#150e24"
      );
      pxPoly(
        ctx,
        [
          [lShoulderX - 2, lShoulderY + 3],
          [lElbowX + 1, lElbowY + 4],
          [lWingTipX + 6, lWingTipY + 3],
          [147, 115 + wingShift],
          [164, 109 + wingShift],
          [181, 118 + bodyBob]
        ],
        "#4a1e24"
      );

      ctx.strokeStyle = "#d97848";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(lShoulderX, lShoulderY);
      ctx.lineTo(lElbowX, lElbowY);
      ctx.lineTo(lWingTipX, lWingTipY);
      ctx.moveTo(lElbowX, lElbowY);
      ctx.lineTo(150, 115 + wingShift);
      ctx.moveTo(lElbowX, lElbowY);
      ctx.lineTo(173, 119 + bodyBob);
      ctx.stroke();

      pxPoly(ctx, [[lElbowX - 2, lElbowY], [lElbowX - 5, lElbowY - 5], [lElbowX + 2, lElbowY - 1]], "#9e94b0");

      const rWingTipX = 320;
      const rWingTipY = 98 + wingShift;
      const rElbowX = 284;
      const rElbowY = 72 + Math.round(wingShift * 0.7);
      const rShoulderX = 240;
      const rShoulderY = 100 + bodyBob;

      pxPoly(
        ctx,
        [
          [rShoulderX, rShoulderY],
          [rElbowX, rElbowY],
          [rWingTipX, rWingTipY],
          [304, 117 + wingShift],
          [284, 111 + wingShift],
          [263, 120 + bodyBob],
          [246, 122 + bodyBob]
        ],
        "#150e24"
      );
      pxPoly(
        ctx,
        [
          [rShoulderX + 2, rShoulderY + 3],
          [rElbowX - 1, rElbowY + 4],
          [rWingTipX - 6, rWingTipY + 3],
          [300, 113 + wingShift],
          [282, 107 + wingShift],
          [261, 116 + bodyBob]
        ],
        "#4a1e24"
      );

      ctx.strokeStyle = "#d97848";
      ctx.beginPath();
      ctx.moveTo(rShoulderX, rShoulderY);
      ctx.lineTo(rElbowX, rElbowY);
      ctx.lineTo(rWingTipX, rWingTipY);
      ctx.moveTo(rElbowX, rElbowY);
      ctx.lineTo(293, 113 + wingShift);
      ctx.moveTo(rElbowX, rElbowY);
      ctx.lineTo(269, 117 + bodyBob);
      ctx.stroke();

      pxPoly(ctx, [[rElbowX - 2, rElbowY - 1], [rElbowX + 4, rElbowY - 5], [rElbowX + 2, rElbowY]], "#9e94b0");

      // 6. CORPO CENTRAL, PESCOÇO E PLACAS PEITORAIS EM BRASA
      pxPoly(
        ctx,
        [
          [194, 144],
          [192, 120 + bodyBob],
          [204, 95 + bodyBob],
          [210, 77 + bodyBob],
          [228, 77 + bodyBob],
          [236, 95 + bodyBob],
          [248, 120 + bodyBob],
          [246, 144]
        ],
        "#1a122b"
      );

      pxPoly(ctx, [[183, 144], [187, 124 + bodyBob], [198, 120 + bodyBob], [202, 144]], "#24193b");
      pxPoly(ctx, [[257, 144], [253, 124 + bodyBob], [242, 120 + bodyBob], [238, 144]], "#24193b");

      for (let sy = 102; sy <= 136; sy += 6) {
        pxRect(ctx, 198, sy + bodyBob, 3, 3, "#362757");
        pxRect(ctx, 239, sy + bodyBob, 3, 3, "#362757");
      }

      for (let ny = 77; ny <= 95; ny += 5) {
        pxPoly(ctx, [[228, ny + bodyBob], [234, ny - 2 + bodyBob], [231, ny + 3 + bodyBob]], "#4f3b78");
      }

      const glowHeat = 0.78 + Math.sin(timeSec * 3.4) * 0.22;
      for (let p = 0; p < 10; p++) {
        const py = 83 + p * 6 + bodyBob;
        const pw = p < 3 ? 14 : p < 7 ? 20 : 24;
        const px = CX - Math.floor(pw / 2);
        pxRect(ctx, px, py, pw, 4, "#31244d");
        pxRect(ctx, px + 2, py + 1, pw - 4, 2, glowHeat > 0.85 ? "#ff7b29" : "#d94e1f");
        pxRect(ctx, px + 1, py + 4, pw - 2, 1, "#120c1f");
      }

      // 7. GARRAS APOIADAS NA BORDA DA LAVA
      const clawGroups = [185, 198, 232, 245];
      clawGroups.forEach((gx) => {
        pxRect(ctx, gx, 143, 2, 3, "#d9d2e6");
        pxRect(ctx, gx + 4, 143, 2, 3, "#d9d2e6");
        pxRect(ctx, gx + 8, 143, 2, 3, "#d9d2e6");
      });

      // 8. CABEÇA DO DRAGÃO VOLTADA PARA A ESQUERDA COM CHIFRES LONGOS
      const headX = CX;
      const headY = 73 + bodyBob;

      pxPoly(ctx, [[headX + 2, headY - 4], [headX + 13, headY - 22], [headX + 17, headY - 20], [headX + 8, headY - 2]], "#291e40");
      pxPoly(ctx, [[headX + 8, headY - 2], [headX + 22, headY - 18], [headX + 25, headY - 15], [headX + 13, headY + 1]], "#382957");
      pxRect(ctx, headX + 13, headY - 23, 3, 2, "#cfc7de");
      pxRect(ctx, headX + 22, headY - 19, 3, 2, "#cfc7de");

      pxPoly(
        ctx,
        [
          [headX - 21, headY - 2],
          [headX - 21, headY - 8],
          [headX - 8, headY - 11],
          [headX + 10, headY - 9],
          [headX + 12, headY + 2],
          [headX - 8, headY + 2]
        ],
        "#221836"
      );
      pxRect(ctx, headX - 19, headY - 8, 14, 2, "#46346b");
      pxPoly(ctx, [[headX - 20, headY - 8], [headX - 22, headY - 12], [headX - 17, headY - 8]], "#9e94b0");

      const jawOpen = Math.sin(timeSec * 2.1) > 0.35 ? 2 : 1;
      pxPoly(
        ctx,
        [
          [headX - 19, headY + 2 + jawOpen],
          [headX + 6, headY + 2 + jawOpen],
          [headX + 4, headY + 6 + jawOpen],
          [headX - 17, headY + 5 + jawOpen]
        ],
        "#1b132b"
      );

      pxRect(ctx, headX - 18, headY, 17, 2 + jawOpen, "#a82414");
      for (let tx = headX - 18; tx <= headX - 5; tx += 4) {
        pxRect(ctx, tx, headY, 2, 2, "#f2ecf7");
        pxRect(ctx, tx + 1, headY + 1 + jawOpen, 2, 2, "#f2ecf7");
      }

      pxRect(ctx, headX - 8, headY - 7, 4, 3, "#ff3b1f");
      pxRect(ctx, headX - 7, headY - 7, 2, 3, "#ffd447");

      if (Math.sin(timeSec * 3.5) > -0.2) {
        const puff = Math.round((timeSec * 12) % 8);
        pxRect(ctx, headX - 23 - puff, headY - 6 - Math.floor(puff * 0.4), 2, 2, "rgba(255, 140, 40, 0.75)");
      }
    }

    // =========================================================================
    // PARTÍCULAS E FAGULHAS DAS TOCHAS
    // =========================================================================
    function initParticles():void {
      ambientParticles = [];
      for (let i = 0; i < 36; i++) {
        ambientParticles.push({
          x: Math.random() * LOGICAL_W,
          y: Math.random() * LOGICAL_H,
          vx: (Math.random() - 0.5) * 3.0,
          vy: -1.2 - Math.random() * 2.5,
          size: Math.random() > 0.8 ? 2 : 1,
          alpha: 0.2 + Math.random() * 0.35,
          isEmber: Math.random() > 0.55,
          phase: Math.random() * Math.PI * 2
        });
      }
    }

    function updateSimulation(dt:number, timeSec:number):void {
      torches.forEach((t) => {
        t.flickerPhase += dt * t.flickerSpeed;

        const w1 = Math.sin(t.flickerPhase);
        const w2 = Math.sin(t.flickerPhase * 2.37 + 1.1);
        const w3 = Math.cos(t.flickerPhase * 4.13);

        t.intensity = 0.92 + w1 * 0.06 + w2 * 0.04 + w3 * 0.025;
        t.flameHeight = 0.94 + w1 * 0.13 + w3 * 0.08;
        t.flameWidth = 0.95 + w2 * 0.09;
        t.sway = w1 * 1.45 + w3 * 0.7;

        const sparkChance = fxLevel === 0 ? 0.16 : fxLevel === 1 ? 0.48 : 0.88;
        if (Math.random() < sparkChance) {
          const tx = t.rx * LOGICAL_W;
          const ty = t.ry * LOGICAL_H - 5;
          t.sparks.push({
            x: tx + (Math.random() - 0.5) * 6,
            y: ty - Math.random() * 4,
            vx: (Math.random() - 0.5) * 8 + t.sway * 1.5,
            vy: -12 - Math.random() * 16,
            life: 0.45 + Math.random() * 0.55,
            color: Math.random() > 0.38 ? "#ffb03a" : "#ff5514"
          });
        }

        for (let i = t.sparks.length - 1; i >= 0; i--) {
          const s = t.sparks[i];
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          s.vx += Math.sin(timeSec * 10 + i) * 6 * dt;
          s.life -= dt;
          if (s.life <= 0) t.sparks.splice(i, 1);
        }
      });

      const avgIntensity = (torches[0].intensity + torches[1].intensity) * 0.5;
      const glowAlpha = Math.max(0.22, Math.min(0.48, (avgIntensity - 0.72) * 1.15));
      const glowSize = Math.round(13 + (avgIntensity - 0.85) * 28);
      document.documentElement.style.setProperty("--title-glow-alpha", glowAlpha.toFixed(2));
      document.documentElement.style.setProperty("--title-glow-size", `${glowSize}px`);

      const activeCount = fxLevel === 0 ? 10 : fxLevel === 1 ? 22 : ambientParticles.length;
      for (let i = 0; i < activeCount; i++) {
        const p = ambientParticles[i];
        p.x += (p.vx + Math.sin(timeSec * 1.3 + p.phase) * 2.2) * dt;
        p.y += p.vy * dt;
        if (p.y < 0) {
          p.y = LOGICAL_H;
          p.x = Math.random() * LOGICAL_W;
        }
        if (p.x < 0) p.x = LOGICAL_W;
        if (p.x > LOGICAL_W) p.x = 0;
      }
    }

    function drawPixelFlame(t:TorchState):void {
      const tx = Math.round(t.rx * LOGICAL_W);
      const ty = Math.round(t.ry * LOGICAL_H - 3);

      const hScale = t.flameHeight;
      const wScale = t.flameWidth;
      const sway = t.sway;

      const outerH = Math.round(18 * hScale);
      const outerW = Math.round(10 * wScale);
      for (let y = 0; y < outerH; y++) {
        const progress = y / outerH;
        const rowW = Math.max(1, Math.round(outerW * Math.sin((1 - progress * 0.85) * Math.PI * 0.72)));
        const offsetX = Math.round(sway * Math.pow(progress, 1.4));
        pxRect(ctx, tx - Math.floor(rowW / 2) + offsetX, ty - y, rowW, 1, "#c9350e");
      }

      const midH = Math.round(13 * hScale);
      const midW = Math.round(7 * wScale);
      for (let y = 1; y < midH; y++) {
        const progress = y / midH;
        const rowW = Math.max(1, Math.round(midW * (1 - progress * 0.85)));
        const offsetX = Math.round(sway * 0.75 * Math.pow(progress, 1.3));
        pxRect(ctx, tx - Math.floor(rowW / 2) + offsetX, ty - y, rowW, 1, "#ff8619");
      }

      const coreH = Math.round(8 * hScale);
      const coreW = Math.round(4 * wScale);
      for (let y = 1; y < coreH; y++) {
        const progress = y / coreH;
        const rowW = Math.max(1, Math.round(coreW * (1 - progress * 0.8)));
        const offsetX = Math.round(sway * 0.4 * progress);
        const col = y < coreH * 0.45 ? "#fff7b8" : "#ffd447";
        pxRect(ctx, tx - Math.floor(rowW / 2) + offsetX, ty - y, rowW, 1, col);
      }

      const tipY = ty - outerH - (Math.sin(t.flickerPhase * 1.8) > 0 ? 2 : 1);
      const tipX = tx + Math.round(sway * 1.25);
      pxRect(ctx, tipX, tipY, 1, 2, "#ff8619");
    }

    function renderFrame(timeMs:number):void {
      const timeSec = (timeMs || performance.now()) * 0.001;
      const dt = Math.min(0.05, ((timeMs || performance.now()) - lastTime) * 0.001 || 0.016);
      lastTime = timeMs || performance.now();

      updateSimulation(dt, timeSec);

      // 1. Cenário estático da caverna
      ctx.drawImage(bgCanvas, 0, 0);

      // 2. Lago de magma, tesouro e dragão ancião
      drawMagmaAndDragonLair(timeSec);

      // 3. Iluminação dinâmica das tochas nas rochas laterais
      ctx.save();
      ctx.globalCompositeOperation = "screen";

      const lightReach = darknessLevel === 2 ? 62 : darknessLevel === 1 ? 72 : 84;

      torches.forEach((t) => {
        const tx = t.rx * LOGICAL_W;
        const ty = t.ry * LOGICAL_H - 6;
        const radius = Math.max(14, (lightReach + Math.sin(t.flickerPhase * 1.3) * 4) * t.intensity);

        const grad = ctx.createRadialGradient(tx, ty, 2, tx, ty, radius);
        grad.addColorStop(0, "rgba(255, 180, 70, 0.50)");
        grad.addColorStop(0.32, "rgba(235, 95, 22, 0.26)");
        grad.addColorStop(0.68, "rgba(130, 35, 15, 0.10)");
        grad.addColorStop(1, "rgba(0, 0, 0, 0)");

        ctx.fillStyle = grad;
        ctx.fillRect(Math.round(tx - radius), Math.round(ty - radius), Math.round(radius * 2), Math.round(radius * 2));

        // Reflexo quente no piso
        const floorY = LOGICAL_H * 0.84;
        const floorGrad = ctx.createRadialGradient(tx, floorY, 2, tx, floorY, radius * 0.85);
        floorGrad.addColorStop(0, "rgba(255, 120, 30, 0.14)");
        floorGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = floorGrad;
        ctx.fillRect(Math.round(tx - radius), Math.round(floorY - radius * 0.5), Math.round(radius * 2), Math.round(radius));
      });

      ctx.restore();

      // 4. Chamas animadas e fagulhas das duas tochas
      torches.forEach((t) => drawPixelFlame(t));
      torches.forEach((t) => {
        t.sparks.forEach((s) => pxRect(ctx, s.x, s.y, 1, 1, s.color));
      });

      // 5. Partículas sutis no ar da caverna
      const activeCount = fxLevel === 0 ? 10 : fxLevel === 1 ? 22 : ambientParticles.length;
      for (let i = 0; i < activeCount; i++) {
        const p = ambientParticles[i];
        ctx.fillStyle = p.isEmber
          ? `rgba(255, 132, 36, ${p.alpha})`
          : `rgba(170, 160, 205, ${p.alpha * 0.7})`;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      }

      // 6. Oscilação sutil da escuridão ambiente
      const baseDark = darknessLevel === 2 ? 0.22 : darknessLevel === 1 ? 0.11 : 0.03;
      const pulse = baseDark + Math.sin(timeSec * 1.7) * 0.025;
      ctx.fillStyle = `rgba(6, 3, 14, ${pulse.toFixed(3)})`;
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

      requestAnimationFrame(renderFrame);
    }

    // =========================================================================
    // CONTROLES DE INTERFACE E CONFIGURAÇÕES
    // =========================================================================
    function updateVignette():void {
      const overlay = document.getElementById("vignetteOverlay");
      if (!overlay) return;
      if (darknessLevel === 2) {
        overlay.style.background =
          "radial-gradient(circle at 50% 48%, rgba(4,2,10,0.08) 32%, rgba(2,1,6,0.82) 76%, rgba(0,0,2,0.98) 100%)";
      } else if (darknessLevel === 1) {
        overlay.style.background =
          "radial-gradient(circle at 50% 48%, rgba(6,4,12,0.02) 40%, rgba(4,2,8,0.68) 80%, rgba(1,1,4,0.92) 100%)";
      } else {
        overlay.style.background =
          "radial-gradient(circle at 50% 48%, rgba(6,4,12,0) 48%, rgba(4,2,8,0.50) 85%, rgba(1,1,4,0.82) 100%)";
      }
    }

    function setupUIEvents():void {
      const mainMenuUI = requireElement<HTMLElement>("mainMenuUI");
      const playTransitionScreen = requireElement<HTMLElement>("playTransitionScreen");
      const loadingBarFill = requireElement<HTMLElement>("loadingBarFill");
      const exitModal = requireElement<HTMLElement>("exitModal");
      const exitBrowserNotice = requireElement<HTMLElement>("exitBrowserNotice");
      const settingsModal = requireElement<HTMLElement>("settingsModal");

      document.querySelectorAll(".pixel-btn").forEach((btn) => {
        btn.addEventListener("mouseenter", () => audioEngine.playHover());
      });

      // 1. BOTÃO PLAY
      requireElement<HTMLButtonElement>("btnPlay").addEventListener("click", () => {
        audioEngine.playClick();
        mainMenuUI.style.opacity = "0";
        setTimeout(() => {
          mainMenuUI.classList.add("hidden");
          playTransitionScreen.classList.remove("hidden");
          requestAnimationFrame(() => {
            playTransitionScreen.style.opacity = "1";
            setTimeout(() => {
              loadingBarFill.style.width = "100%";
            }, 150);
          });
        }, 320);
      });

      requireElement<HTMLButtonElement>("btnBackFromPlay").addEventListener("click", () => {
        audioEngine.playClick();
        playTransitionScreen.style.opacity = "0";
        loadingBarFill.style.width = "0%";
        setTimeout(() => {
          playTransitionScreen.classList.add("hidden");
          mainMenuUI.classList.remove("hidden");
          requestAnimationFrame(() => {
            mainMenuUI.style.opacity = "1";
          });
        }, 320);
      });

      // 2. BOTÃO EXIT
      requireElement<HTMLButtonElement>("btnExit").addEventListener("click", () => {
        audioEngine.playClick();
        exitBrowserNotice.classList.add("hidden");
        exitModal.classList.remove("hidden");
      });

      requireElement<HTMLButtonElement>("btnCancelExit").addEventListener("click", () => {
        audioEngine.playClick();
        exitModal.classList.add("hidden");
      });

      requireElement<HTMLButtonElement>("btnConfirmExit").addEventListener("click", () => {
        audioEngine.playClick();
        try {
          window.close();
        } catch (e) {}
        exitBrowserNotice.classList.remove("hidden");
      });

      // 3. BOTÃO CONFIGURAÇÕES
      requireElement<HTMLButtonElement>("btnSettings").addEventListener("click", () => {
        audioEngine.playClick();
        settingsModal.classList.remove("hidden");
      });

      requireElement<HTMLButtonElement>("btnCloseSettings").addEventListener("click", () => {
        audioEngine.playClick();
        settingsModal.classList.add("hidden");
      });

      requireElement<HTMLButtonElement>("btnSaveSettings").addEventListener("click", () => {
        audioEngine.playClick();
        settingsModal.classList.add("hidden");
      });

      const darknessSlider = requireElement<HTMLInputElement>("darknessSlider");
      const darknessLabel = requireElement<HTMLElement>("darknessLabel");
      const darkNames = ["SOMBRIO", "DARK", "ULTRA DARK"];
      darknessSlider.addEventListener("input", (event:Event) => {
        darknessLevel = parseInt((event.currentTarget as HTMLInputElement).value, 10);
        darknessLabel.textContent = darkNames[darknessLevel];
        updateVignette();
      });

      const fxSlider = requireElement<HTMLInputElement>("fxIntensitySlider");
      const fxLabel = requireElement<HTMLElement>("fxIntensityLabel");
      const fxNames = ["BAIXO", "MÉDIO", "ALTO"];
      fxSlider.addEventListener("input", (event:Event) => {
        fxLevel = parseInt((event.currentTarget as HTMLInputElement).value, 10);
        fxLabel.textContent = fxNames[fxLevel];
      });

      const ambientSlider = requireElement<HTMLInputElement>("ambientVolSlider");
      const ambientLabel = requireElement<HTMLElement>("ambientVolLabel");
      ambientSlider.addEventListener("input", (event:Event) => {
        const val = parseInt((event.currentTarget as HTMLInputElement).value, 10);
        ambientLabel.textContent = `${val}%`;
        audioEngine.ambientVolume = val / 100;
        audioEngine.updateVolumes();
      });

      const sfxSlider = requireElement<HTMLInputElement>("sfxVolSlider");
      const sfxLabel = requireElement<HTMLElement>("sfxVolLabel");
      sfxSlider.addEventListener("input", (event:Event) => {
        const val = parseInt((event.currentTarget as HTMLInputElement).value, 10);
        sfxLabel.textContent = `${val}%`;
        audioEngine.sfxVolume = val / 100;
      });

      const musicSlider = requireElement<HTMLInputElement>("musicVolSlider");
      const musicLabel = requireElement<HTMLElement>("musicVolLabel");
      const musicMuteToggle = requireElement<HTMLButtonElement>("musicMuteToggle");
      const updateMusicSettings = ():void => {
        musicSlider.value = String(Math.round(trilhaSonora.volume * 100));
        musicLabel.textContent = musicSlider.value + "%";
        musicMuteToggle.textContent = trilhaSonora.mudo ? "MÚSICA OFF" : "MÚSICA ON";
        musicMuteToggle.setAttribute("aria-pressed", String(trilhaSonora.mudo));
      };
      musicSlider.addEventListener("input", () => {
        trilhaSonora.volume = Number(musicSlider.value) / 100;
        updateMusicSettings();
      });
      musicMuteToggle.addEventListener("click", () => {
        trilhaSonora.alternarMudo();
        updateMusicSettings();
      });
      window.addEventListener("eldrath:music:state", updateMusicSettings);
      updateMusicSettings();

      requireElement<HTMLButtonElement>("btnResetSettings").addEventListener("click", () => {
        audioEngine.playClick();
        darknessLevel = 2;
        fxLevel = 2;
        darknessSlider.value = "2";
        darknessLabel.textContent = darkNames[2];
        fxSlider.value = "2";
        fxLabel.textContent = fxNames[2];
        ambientSlider.value = "60";
        ambientLabel.textContent = "60%";
        audioEngine.ambientVolume = 0.6;
        audioEngine.updateVolumes();
        trilhaSonora.volume = 0.5;
        trilhaSonora.mudo = false;
        updateMusicSettings();
        sfxSlider.value = "75";
        sfxLabel.textContent = "75%";
        audioEngine.sfxVolume = 0.75;
        updateVignette();
      });

      const btnQuickMute = requireElement<HTMLButtonElement>("btnQuickMute");
      const audioStatusIcon = requireElement<HTMLElement>("audioStatusIcon");
      const audioStatusText = requireElement<HTMLElement>("audioStatusText");
      btnQuickMute.addEventListener("click", () => {
        if (!audioEngine.initialized) audioEngine.init();
        if (audioEngine.ctx && audioEngine.ctx.state === "suspended") {
          audioEngine.ctx.resume();
        }
        audioEngine.muted = !audioEngine.muted;
        audioEngine.updateVolumes();
        audioStatusIcon.textContent = audioEngine.muted ? "🔇" : "🔊";
        audioStatusText.textContent = audioEngine.muted ? "AMBIENTE: OFF" : "AMBIENTE: ON";
        if (!audioEngine.muted) audioEngine.playHover();
      });
    }

    // =========================================================================
    // INICIALIZAÇÃO SÍNCRONA IMEDIATA
    // =========================================================================
    renderGameTitle();
    buildDragonCaveStaticLayer();
    initParticles();
    updateVignette();
    setupUIEvents();
    renderFrame(performance.now());

export {};

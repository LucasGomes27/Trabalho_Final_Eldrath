"""Trilhas do Abismo de Eldrath: síntese procedural (numpy + scipy), em loop sem emenda.

Cada trilha é renderizada com uma cauda extra; a cauda é somada ao começo, então o
arquivo pode tocar em loop sem clique nem silêncio no ponto de emenda.
"""
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
import subprocess, os

SR = 44100
rng = np.random.default_rng(7)
SAIDA = os.path.join(os.path.dirname(__file__), "saida")
os.makedirs(SAIDA, exist_ok=True)


def hz(nota):
    """Nota MIDI para frequência."""
    return 440.0 * 2 ** ((nota - 69) / 12)


def tempo(n):
    return np.arange(int(n)) / SR


def env(n, a=0.01, r=0.3):
    """Envelope ataque/liberação em amostras n."""
    t = tempo(n)
    dur = n / SR
    e = np.minimum(1, t / max(a, 1e-4))
    rel = np.clip((dur - t) / max(r, 1e-4), 0, 1)
    return e * rel


def lp(x, fc, ordem=2):
    sos = butter(ordem, min(fc, SR / 2 - 100) / (SR / 2), "low", output="sos")
    return sosfilt(sos, x)


def hp(x, fc, ordem=2):
    sos = butter(ordem, fc / (SR / 2), "high", output="sos")
    return sosfilt(sos, x)


def bp(x, f1, f2):
    sos = butter(2, [f1 / (SR / 2), f2 / (SR / 2)], "band", output="sos")
    return sosfilt(sos, x)


def serra(f, n, detune=0.0):
    t = tempo(n)
    ph = (f * (1 + detune) * t) % 1.0
    return 2 * ph - 1


def pad(notas, dur, corte=900, voz=0.18):
    """Pad tipo coro/cordas: serras desafinadas, filtro baixo, ataque lento."""
    n = int(dur * SR)
    s = np.zeros(n)
    for nota in notas:
        for d in (-0.006, -0.002, 0.003, 0.007):
            s += serra(hz(nota), n, d)
    s = lp(s, corte, 4) * env(n, a=dur * 0.35, r=dur * 0.45)
    return s * voz / len(notas)


def sino(nota, dur=4.0, vol=0.25):
    """Sino inarmônico (parciais de sino de igreja)."""
    n = int(dur * SR)
    t = tempo(n)
    s = np.zeros(n)
    for razao, amp, dec in ((0.5, 0.5, 1.2), (1, 1, 1.6), (1.19, 0.6, 2.2), (1.56, 0.4, 2.8), (2, 0.35, 3.5), (2.74, 0.2, 5)):
        s += amp * np.sin(2 * np.pi * hz(nota) * razao * t) * np.exp(-t * dec)
    return s * vol * env(n, 0.002, 0.2) / 2.5


def pluck(nota, dur=2.5, vol=0.3, brilho=0.5):
    """Corda dedilhada (Karplus-Strong), soa como alaúde."""
    n = int(dur * SR)
    p = int(SR / hz(nota))
    buf = rng.uniform(-1, 1, p)
    buf = lp(buf, 1500 + 4000 * brilho)
    out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]
        buf[i % p] = 0.5 * (buf[i % p] + buf[(i + 1) % p]) * 0.996
    return out * vol * env(n, 0.001, 0.4)


def bombo(dur=0.8, vol=0.9, f0=110, f1=38):
    n = int(dur * SR)
    t = tempo(n)
    f = f1 + (f0 - f1) * np.exp(-t * 18)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 5) * vol


def tambor_guerra(dur=1.2, vol=0.8):
    """Taiko grave: corpo senoidal + pele de ruído."""
    n = int(dur * SR)
    t = tempo(n)
    f = 55 + 60 * np.exp(-t * 25)
    corpo = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 3.5)
    pele = lp(rng.normal(0, 1, n), 900) * np.exp(-t * 18) * 0.5
    return (corpo + pele) * vol


def caixa(dur=0.35, vol=0.4):
    n = int(dur * SR)
    t = tempo(n)
    ruido = bp(rng.normal(0, 1, n), 1500, 7000) * np.exp(-t * 22)
    tom = np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30)
    return (ruido * 0.7 + tom * 0.5) * vol


def metal(dur=1.5, vol=0.25):
    """Batida metálica (bigorna/correntes)."""
    n = int(dur * SR)
    t = tempo(n)
    s = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * d) for f, d in ((523, 4), (1347, 6), (2113, 9), (3301, 12)))
    return s * vol / 4


def gota(vol=0.2):
    """Gota d'água: senoide com glissando ascendente curto."""
    n = int(0.25 * SR)
    t = tempo(n)
    f = 900 + 1400 * (1 - np.exp(-t * 40))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 30) * vol


def coracao(vol=0.6):
    """Batida dupla de coração."""
    a = bombo(0.3, vol, 70, 35)
    b = bombo(0.3, vol * 0.7, 65, 32)
    out = np.zeros(int(0.6 * SR))
    out[: len(a)] += a
    k = int(0.22 * SR)
    out[k : k + len(b)] += b[: len(out) - k]
    return out


def sopro(nota, dur, vol=0.22, corte=700):
    """Metal grave (trompa/trombone): serra filtrada com abertura de filtro."""
    n = int(dur * SR)
    t = tempo(n)
    s = serra(hz(nota), n) + serra(hz(nota), n, 0.004)
    # filtro que abre no ataque: mistura de duas versões
    escura = lp(s, corte * 0.5, 2)
    clara = lp(s, corte * 1.6, 2)
    m = np.clip(t / 0.25, 0, 1) * np.exp(-t * 0.6)
    return (escura * (1 - m) + clara * m) * env(n, 0.08, dur * 0.3) * vol


def drone(nota, dur, vol=0.2, corte=300):
    n = int(dur * SR)
    t = tempo(n)
    s = serra(hz(nota), n) + 0.7 * serra(hz(nota - 12), n, 0.002) + 0.4 * np.sin(2 * np.pi * hz(nota + 7) * t)
    lfo = 1 + 0.25 * np.sin(2 * np.pi * 0.07 * t)
    return lp(s, corte, 3) * vol * lfo


def fogo(dur, vol=0.12):
    """Crepitar: ruído grave contínuo mais estalos aleatórios."""
    n = int(dur * SR)
    base = lp(rng.normal(0, 1, n), 400) * 0.6
    estalos = np.zeros(n)
    for _ in range(int(dur * 9)):
        i = rng.integers(0, n - 2000)
        L = rng.integers(200, 1500)
        estalos[i : i + L] += hp(rng.normal(0, 1, L), 2500) * np.exp(-np.arange(L) / (L / 5)) * rng.uniform(0.3, 1.2)
    return (base + estalos) * vol


def vento(dur, vol=0.08):
    n = int(dur * SR)
    t = tempo(n)
    s = bp(rng.normal(0, 1, n), 250, 1200)
    return s * vol * (0.6 + 0.4 * np.sin(2 * np.pi * 0.09 * t))


def reverb(x, segundos=3.0, mistura=0.35):
    n = int(segundos * SR)
    t = tempo(n)
    ir_l = rng.normal(0, 1, n) * np.exp(-t * 6.9 / segundos)
    ir_r = rng.normal(0, 1, n) * np.exp(-t * 6.9 / segundos)
    ir_l, ir_r = lp(ir_l, 5000), lp(ir_r, 5000)
    ir_l /= np.sqrt(np.sum(ir_l ** 2))
    ir_r /= np.sqrt(np.sum(ir_r ** 2))
    wl = fftconvolve(x[:, 0], ir_l)[: len(x)]
    wr = fftconvolve(x[:, 1], ir_r)[: len(x)]
    return x * (1 - mistura) + np.stack([wl, wr], 1) * mistura


class Trilha:
    def __init__(self, segundos):
        self.loop = int(segundos * SR)
        self.cauda = int(6 * SR)
        self.buf = np.zeros((self.loop + self.cauda, 2))

    def add(self, som, inicio_s, pan=0.0):
        i = int(inicio_s * SR) % self.loop
        som = som[: len(self.buf) - i]
        l, r = np.sqrt((1 - pan) / 2), np.sqrt((1 + pan) / 2)
        self.buf[i : i + len(som), 0] += som * l
        self.buf[i : i + len(som), 1] += som * r

    def salvar(self, nome, titulo, rev=3.0, mistura=0.35):
        x = reverb(self.buf, rev, mistura)
        loop = x[: self.loop].copy()
        loop[: self.cauda] += x[self.loop :]  # cauda volta para o começo: loop sem emenda
        loop = hp(loop.T, 30).T
        loop /= np.max(np.abs(loop)) / 0.85
        wav = os.path.join(SAIDA, nome + ".wav")
        wavfile.write(wav, SR, (loop * 32767).astype(np.int16))
        mp3 = os.path.join(SAIDA, nome + ".mp3")
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav, "-codec:a", "libmp3lame", "-q:a", "3",
                        "-metadata", f"title={titulo}", "-metadata", "artist=Abismo de Eldrath", mp3], check=True)
        os.remove(wav)
        print("ok", mp3)


# ---------------------------------------------------------------- 1. Portões do Abismo (menu)

def portoes_a():
    """Ré menor, 60 bpm. Coro lento, drone e sino distante: a calma antes de descer."""
    T = Trilha(48)
    acordes = [[50, 57, 62, 65], [46, 53, 58, 62], [48, 55, 60, 63], [45, 52, 57, 61]]  # Dm Bb Cm A
    for i, ac in enumerate(acordes * 2):
        T.add(pad(ac, 7.5, 800, 0.22), i * 6, pan=(-0.3 if i % 2 else 0.3))
    T.add(drone(38, 48, 0.08, 220), 0)
    for t_s, nota in ((2, 74), (14, 77), (26, 74), (32, 73), (38, 69)):
        T.add(sino(nota, 6, 0.18), t_s, pan=0.4)
    T.add(vento(48, 0.05), 0)
    T.salvar("01a_portoes_do_abismo_coro", "Portões do Abismo (coro)", 4.0, 0.45)


def portoes_b():
    """Ré dórico, 72 bpm. Alaúde dedilhado: a última taverna antes da masmorra."""
    T = Trilha(40)
    b = 60 / 72
    arpejos = [[50, 57, 62, 65, 69, 65, 62, 57], [48, 55, 60, 64, 67, 64, 60, 55],
               [46, 53, 58, 62, 65, 62, 58, 53], [45, 52, 57, 61, 64, 61, 57, 52]]
    k = 0
    for rep in range(int(40 / (b * 4 * 4))):
        for arp in arpejos:
            for j, nota in enumerate(arp):
                T.add(pluck(nota, 2.0, 0.22, 0.35), k * b / 2, pan=-0.2 + 0.05 * (j % 3))
                k += 1
    for i, ac in enumerate([[50, 57, 62], [48, 55, 60], [46, 53, 58], [45, 52, 57]] * 3):
        T.add(pad(ac, b * 8 + 1, 600, 0.1), i * b * 8)
    melodia = [(0, 74), (2, 72), (3, 69), (4, 72), (8, 71), (10, 67), (12, 69)]
    for frase in (16, 32):
        for pos, nota in melodia:
            T.add(sino(nota, 3, 0.12), (frase + pos) * b, pan=0.35)
    T.salvar("01b_portoes_do_abismo_alaude", "Portões do Abismo (alaúde)", 2.5, 0.3)


# ---------------------------------------------------------------- 2. Arena de Areia Negra (Duelo)

def arena_a():
    """Mi frígio, 100 bpm. Tambores de guerra e ostinato de cordas graves."""
    T = Trilha(38.4)  # 16 compassos de 4/4 a 100 bpm
    b = 0.6
    ostinato = [40, 40, 41, 40, 43, 41, 40, 38]
    for c in range(16):
        base = c * 4 * b
        T.add(tambor_guerra(1.2, 0.85), base)
        T.add(tambor_guerra(1.0, 0.5), base + 1.5 * b, pan=-0.3)
        T.add(tambor_guerra(1.2, 0.7), base + 2 * b)
        T.add(caixa(0.35, 0.25), base + 3 * b, pan=0.3)
        if c % 2 == 1:
            T.add(caixa(0.3, 0.18), base + 3.5 * b, pan=0.3)
        for j, nota in enumerate(ostinato):
            T.add(sopro(nota, b * 0.48, 0.13, 1100), base + j * b / 2, pan=-0.15)
    for frase in range(4):  # 4 frases de 4 compassos
        inicio = frase * 16 * b
        T.add(sopro([64, 65, 67, 65][frase], 16 * b * 0.95, 0.1, 900), inicio, pan=0.3)
        acorde = [52, 59, 64] if frase % 2 == 0 else [53, 60, 65]
        T.add(pad(acorde, 16 * b, 700, 0.12), inicio)
    T.salvar("02a_arena_de_areia_negra_tambores", "Arena de Areia Negra (tambores)", 2.0, 0.22)


def arena_b():
    """Mi frígio, 132 bpm. Duelo acelerado: bigorna, tambores em semicolcheias e metais."""
    T = Trilha(29.09)  # 16 compassos a 132 bpm
    b = 60 / 132
    for c in range(16):
        base = c * 4 * b
        for k in range(8):
            if k in (0, 3, 6):
                T.add(tambor_guerra(0.9, 0.8), base + k * b / 2)
        T.add(caixa(0.3, 0.35), base + b)
        T.add(caixa(0.3, 0.35), base + 3 * b)
        T.add(metal(1.2, 0.18 if c % 4 != 3 else 0.3), base + 2.5 * b, pan=0.5)
        for j, nota in enumerate([40, 40, 52, 40, 41, 40, 47, 40]):
            T.add(sopro(nota, b * 0.45, 0.12, 1400), base + j * b / 2, pan=-0.2)
    riff = [(0, 64, 2), (2, 65, 1), (3, 64, 1), (4, 62, 2), (6, 60, 2), (8, 59, 4), (12, 64, 4)]
    for frase in (16, 48):
        for pos, nota, d in riff:
            T.add(sopro(nota, d * b * 0.95, 0.14, 1600), (frase + pos) * b, pan=0.25)
    T.salvar("02b_arena_de_areia_negra_furia", "Arena de Areia Negra (fúria)", 1.6, 0.2)


# ---------------------------------------------------------------- 3. Cripta Sombria (Masmorra)

def cripta_a():
    """Lá menor com trítono. Exploração: órgão grave, gotas, sussurro de vento."""
    T = Trilha(48)
    T.add(drone(33, 48, 0.12, 180), 0)
    for i, ac in enumerate([[45, 52, 57, 60], [45, 51, 57, 60], [44, 51, 56, 59], [45, 52, 57, 63]]):
        T.add(pad(ac, 13, 500, 0.17), i * 12)
    for _ in range(26):
        T.add(gota(rng.uniform(0.06, 0.16)), rng.uniform(0, 47), pan=rng.uniform(-0.8, 0.8))
    for t_s, nota in ((5, 69), (6.5, 75), (21, 68), (22.5, 74), (37, 69), (38.5, 63)):
        T.add(sino(nota, 5, 0.1), t_s, pan=-0.5)
    for t_s in (10, 30, 44):
        T.add(metal(2.5, 0.06), t_s, pan=0.7)  # correntes ao longe
    T.add(vento(48, 0.09), 0)
    T.salvar("03a_cripta_sombria_exploracao", "Cripta Sombria (exploração)", 4.5, 0.5)


def cripta_b():
    """Lá menor, 90 bpm. Estágio 1-3, o Guardião Caído: coração, órgão e tambor lento."""
    T = Trilha(42.67)  # 16 compassos a 90 bpm
    b = 60 / 90
    for c in range(16):
        base = c * 4 * b
        T.add(coracao(0.55), base)
        T.add(coracao(0.45), base + 2 * b)
        if c % 2 == 1:
            T.add(tambor_guerra(1.4, 0.7), base + 3 * b)
        if c >= 8:
            T.add(caixa(0.3, 0.12), base + 1 * b, pan=0.3)
            T.add(caixa(0.3, 0.12), base + 3.5 * b, pan=-0.3)
    progressao = [[45, 52, 57, 60], [41, 48, 53, 57], [44, 51, 56, 59], [45, 51, 57, 60]]
    for i, ac in enumerate(progressao * 2):
        T.add(pad(ac, 8 * b + 0.6, 750 if i < 4 else 1100, 0.2), i * 8 * b)
        T.add(sopro(ac[0] - 12, 8 * b, 0.15, 400), i * 8 * b)
    for t_s, nota in ((32 * b, 81), (36 * b, 80), (40 * b, 77), (44 * b, 76), (48 * b, 75)):
        T.add(sino(nota, 4, 0.13), t_s, pan=0.4)
    T.add(vento(43, 0.06), 0)
    T.salvar("03b_cripta_sombria_guardiao", "Cripta Sombria (Guardião Caído)", 3.5, 0.38)


# ---------------------------------------------------------------- 4. Covil de Brasas (Raid)

def covil_a():
    """Dó menor harmônico, 76 bpm. Fogo crepitando, metais pesados e tambores lentos."""
    T = Trilha(50.53)  # 16 compassos a 76 bpm
    b = 60 / 76
    T.add(fogo(51, 0.1), 0)
    T.add(drone(36, 51, 0.1, 200), 0)
    for c in range(16):
        base = c * 4 * b
        T.add(tambor_guerra(1.6, 0.9), base)
        T.add(tambor_guerra(1.2, 0.55), base + 2.5 * b, pan=0.2)
        if c % 4 == 3:
            T.add(metal(2, 0.15), base + 3 * b, pan=-0.5)
    for i, (nota, ac) in enumerate([(48, [48, 55, 60, 63]), (44, [44, 51, 56, 60]), (43, [43, 50, 55, 59]), (48, [48, 55, 60, 63])]):
        T.add(sopro(nota, 16 * b * 0.97, 0.18, 550), i * 16 * b)
        T.add(pad(ac, 16 * b + 0.8, 650, 0.15), i * 16 * b)
    tema = [(0, 60, 3), (3, 63, 1), (4, 62, 2), (6, 59, 2), (8, 60, 4)]
    for frase in (16, 48):
        for pos, nota, d in tema:
            T.add(sopro(nota, d * b * 0.95, 0.15, 1000), (frase + pos) * b, pan=-0.25)
    T.salvar("04a_covil_de_brasas_marcha", "Covil de Brasas (marcha)", 3.0, 0.35)


def covil_b():
    """Dó menor harmônico, 140 bpm. Fase de Ira: tudo acelera e o fogo sobe."""
    T = Trilha(27.43)  # 16 compassos a 140 bpm
    b = 60 / 140
    T.add(fogo(28, 0.14), 0)
    for c in range(16):
        base = c * 4 * b
        for k in range(4):
            T.add(tambor_guerra(0.8, 0.75 if k % 2 == 0 else 0.55), base + k * b)
        T.add(caixa(0.25, 0.3), base + 1.5 * b)
        T.add(caixa(0.25, 0.3), base + 3.5 * b)
        for j, nota in enumerate([36, 36, 48, 36, 37, 36, 47, 36]):
            T.add(sopro(nota, b * 0.45, 0.13, 1300), base + j * b / 2, pan=-0.2)
        if c % 2 == 1:
            T.add(metal(1.0, 0.2), base + 3 * b, pan=0.6)
    for i, ac in enumerate([[60, 63, 67], [56, 60, 63], [55, 59, 62], [60, 63, 66]]):
        T.add(pad(ac, 16 * b + 0.5, 1300, 0.16), i * 16 * b)
    tema = [(0, 72, 2), (2, 75, 1), (3, 74, 1), (4, 71, 2), (6, 72, 2), (8, 68, 2), (10, 67, 2), (12, 71, 4)]
    for frase in (0, 32):
        for pos, nota, d in tema:
            T.add(sopro(nota, d * b * 0.95, 0.13, 1800), (frase + pos) * b, pan=0.3)
    T.salvar("04b_covil_de_brasas_fase_de_ira", "Covil de Brasas (Fase de Ira)", 1.8, 0.25)


if __name__ == "__main__":
    for f in (portoes_a, portoes_b, arena_a, arena_b, cripta_a, cripta_b, covil_a, covil_b):
        f()

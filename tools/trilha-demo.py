"""Gera a trilha da demonstração do Deixa (assets/audio/deixa-demo.mp3).

Composição original da BzR, sintetizada do zero (sem amostras, sem direitos de terceiros):
balada instrumental em Ré maior, 72 bpm, piano em arpejo, colchão de cordas, baixo e melodia.

Uso:  python3 tools/trilha-demo.py   (precisa de numpy e ffmpeg)
"""
import pathlib
import subprocess
import wave

import numpy as np

SR = 44100
BPM = 72
BEAT = 60 / BPM
BAR = 4 * BEAT
rng = np.random.default_rng(7)


def hz(midi):
    return 440.0 * 2 ** ((midi - 69) / 12)


def piano(midi, dur, vel=1.0, bright=1.0):
    """Nota de piano aditiva: harmônicos que decaem, leve inarmonicidade."""
    f = hz(midi)
    ring = dur + 1.6
    t = np.arange(int(ring * SR)) / SR
    out = np.zeros_like(t)
    for n in range(1, 9):
        fn = f * n * np.sqrt(1 + 0.0004 * n * n)
        if fn > SR / 2.2:
            break
        amp = (1 / n ** 1.4) * (bright if n > 2 else 1)
        out += amp * np.sin(2 * np.pi * fn * t) * np.exp(-t * (0.9 + 0.7 * n) * (1 + (midi - 60) / 48))
    out *= 1 - np.exp(-t * 400)
    out *= np.where(t > dur, np.exp(-(t - dur) * 6), 1.0)
    return vel * out


def pad(midis, dur):
    """Colchão de cordas: senoides levemente desafinadas, ataque e saída lentos (estéreo)."""
    t = np.arange(int((dur + 1.2) * SR)) / SR
    left = np.zeros_like(t)
    right = np.zeros_like(t)
    for m in midis:
        f = hz(m)
        for det, side in ((-0.12, 0), (0.12, 1)):
            fd = f * 2 ** (det / 12)
            v = np.sin(2 * np.pi * fd * t) + 0.3 * np.sin(2 * np.pi * 2 * fd * t) + 0.12 * np.sin(2 * np.pi * 3 * fd * t)
            v *= 1 + 0.15 * np.sin(2 * np.pi * 4.8 * t + rng.random() * 6)  # leve vibrato de volume
            if side == 0:
                left += v
            else:
                right += v
    env = np.clip(t / 0.9, 0, 1) * np.where(t > dur, np.exp(-(t - dur) * 3.5), 1.0)
    return left * env, right * env


def bass(midi, dur):
    f = hz(midi)
    t = np.arange(int((dur + 0.6) * SR)) / SR
    v = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 2 * f * t)
    env = (1 - np.exp(-t * 60)) * np.exp(-t * 0.6) * np.where(t > dur, np.exp(-(t - dur) * 9), 1.0)
    return v * env


# acordes: baixo + vozes
CH = {
    "D": [38, 50, 57, 62, 66, 69],
    "A/C#": [37, 49, 57, 61, 64, 69],
    "Bm": [35, 47, 54, 59, 62, 66],
    "G": [31, 43, 50, 55, 59, 62],
    "Em": [40, 52, 59, 64, 67, 71],
    "A": [33, 45, 52, 57, 61, 64],
}
N = {"A4": 69, "B4": 71, "C#5": 73, "D5": 74, "E5": 76, "F#5": 78, "G5": 79, "A5": 81}

F1 = ["D", "A/C#", "Bm", "G"]
F2 = ["Em", "A", "D", "A"]
M1 = [[("A4", 2), ("F#5", 1), ("E5", 1)], [("E5", 3), ("C#5", 1)], [("D5", 2), ("B4", 1), ("D5", 1)], [("D5", 3), (None, 1)]]
M2 = [[("B4", 1), ("E5", 1), ("G5", 2)], [("F#5", 1), ("E5", 1), ("C#5", 2)], [("D5", 3), ("A4", 1)], [("E5", 4)]]
M3 = [[("F#5", 2), ("A5", 1), ("F#5", 1)], [("E5", 2), ("C#5", 1), ("E5", 1)], [("F#5", 2), ("D5", 1), ("B4", 1)], [("D5", 2), ("E5", 1), ("G5", 1)]]
M4 = [[("G5", 2), ("F#5", 1), ("E5", 1)], [("E5", 2), ("C#5", 1), ("A4", 1)], [("D5", 4)], [("D5", 4)]]

# (acorde, melodia do compasso, tem baixo?)
song = []
song += [(c, None, False) for c in F1]                      # introdução: só piano
song += [(c, m, False) for c, m in zip(F1, M1)]
song += [(c, m, True) for c, m in zip(F2, M2)]
song += [(c, m, True) for c, m in zip(F1, M3)]               # segunda parte, mais cheia
song += [(c, m, True) for c, m in zip(F2[:3] + ["D"], M4)]
song += [("D", None, False), ("D", None, False)]             # final soando

total = len(song) * BAR + 3.5
L = np.zeros(int(total * SR) + SR)
R = np.zeros_like(L)


def put(sig, start, gain_l, gain_r):
    i = int(start * SR)
    j = min(i + len(sig), len(L))
    L[i:j] += sig[: j - i] * gain_l
    R[i:j] += sig[: j - i] * gain_r


ARP = [0, 2, 3, 4, 5, 4, 3, 2]
for b, (ch, mel, has_bass) in enumerate(song):
    t0 = b * BAR
    v = CH[ch]
    last = b >= len(song) - 2
    full = has_bass and b >= 12
    # piano em colcheias (no fim, só um acorde aberto)
    if last:
        if b == len(song) - 2:
            for k, m in enumerate(v[1:]):
                put(piano(m, BAR * 2, 0.32), t0 + k * 0.06, 0.9, 0.8)
    else:
        for k, idx in enumerate(ARP):
            vel = (0.30 if k % 2 == 0 else 0.22) * (1.1 if full else 1.0)
            put(piano(v[idx] if idx else v[1], BEAT / 2, vel, 0.8), t0 + k * BEAT / 2 + rng.normal(0, 0.004), 0.85, 0.65)
    # cordas (entram depois da introdução)
    if b >= 4 and not last:
        pl, pr = pad(v[2:], BAR)
        put(pl, t0, 0.055 if full else 0.04, 0)
        put(pr, t0, 0, 0.055 if full else 0.04)
    elif last and b == len(song) - 2:
        pl, pr = pad(v[2:], BAR * 2)
        put(pl, t0, 0.04, 0)
        put(pr, t0, 0, 0.04)
    # baixo
    if has_bass and not last:
        put(bass(v[0], BAR / 2 - 0.05), t0, 0.32, 0.32)
        put(bass(v[0] + (7 if b % 2 else 0), BAR / 2 - 0.05), t0 + BAR / 2, 0.28, 0.28)
    if b == len(song) - 2:
        put(bass(v[0], BAR * 2), t0, 0.32, 0.32)
    # melodia (piano mais brilhante, oitava dobrada na segunda parte)
    if mel:
        pos = t0
        for note, beats in mel:
            d = beats * BEAT
            if note:
                put(piano(N[note], d * 0.95, 0.55, 1.3), pos, 0.75, 0.85)
                if full:
                    put(piano(N[note] - 12, d * 0.95, 0.22, 1.0), pos, 0.6, 0.6)
            pos += d


def reverb(x, seed, seconds=2.6):
    n = int(seconds * SR)
    r = np.random.default_rng(seed).standard_normal(n) * np.exp(-np.arange(n) / SR * 3.2)
    r = np.convolve(r, np.ones(6) / 6, mode="same")  # escurece a cauda
    r[: int(0.012 * SR)] = 0  # pré-atraso
    size = 1 << int(np.ceil(np.log2(len(x) + n)))
    y = np.fft.irfft(np.fft.rfft(x, size) * np.fft.rfft(r, size), size)[: len(x)]
    return y


wl, wr = reverb(L, 1), reverb(R, 2)
wet = 0.6 / max(np.max(np.abs(wl)), np.max(np.abs(wr)), 1e-9) * max(np.max(np.abs(L)), 1e-9)
L2, R2 = L + wl * wet * 0.35, R + wr * wet * 0.35

mix = np.stack([L2, R2])
mix = mix[:, : int(total * SR)]
mix /= np.max(np.abs(mix))
mix = np.tanh(mix * 1.6) / np.tanh(1.6) * 0.89  # limitador suave, pico perto de -1 dBFS
fade = int(0.03 * SR)
mix[:, :fade] *= np.linspace(0, 1, fade)
mix[:, -int(2 * SR):] *= np.linspace(1, 0, int(2 * SR)) ** 2

raiz = pathlib.Path(__file__).resolve().parent.parent
wav_path = pathlib.Path("/tmp/deixa-demo.wav")
pcm = (mix.T * 32767).astype("<i2")
with wave.open(str(wav_path), "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())

dest = raiz / "assets" / "audio" / "deixa-demo.mp3"
dest.parent.mkdir(parents=True, exist_ok=True)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(wav_path), "-codec:a", "libmp3lame", "-b:a", "112k",
                "-metadata", "title=Homenagem (demonstração do Deixa)", "-metadata", "artist=BzR Technology", str(dest)], check=True)
print(f"{dest}  {total:.1f} s")

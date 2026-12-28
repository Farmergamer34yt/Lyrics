#!/usr/bin/env python3
# Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
"""Makes the music of the two demo songs, from nothing but numbers.

    python3 tools/music.py          writes web/demo/*.mp3 and the words with their times in src/system/demo-songs.js

It needs numpy, scipy and ffmpeg. Words, tune, harmony and sound are written for this app, so everybody may use them the way the
app itself may be used. The singer is no recording either: tones with the shape of vowels, and a little noise for the consonants.
"""
import json, os, subprocess, sys
import numpy as np
from scipy.signal import butter, fftconvolve, lfilter, sosfilt

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 44100
rng = np.random.default_rng(7)

# ----- the voice: where the three loudest regions of a vowel are
VOWEL = {
    "a": (780, 1180, 2600), "e": (560, 1900, 2650), "E": (680, 1750, 2600), "i": (420, 2050, 2700), "I": (310, 2450, 3150),
    "o": (520, 880, 2550), "u": (350, 950, 2400), "x": (640, 1250, 2550), "r": (500, 1380, 1800), "O": (620, 950, 2550), "w": (390, 1350, 2400),
}
HANGUL = "a E a E x e x e o a E e o u x e i u w w I".split()  # the vowels of a syllable block, in their usual order
HISS = {9: "s", 10: "s", 12: "s", 13: "s", 14: "s", 17: "s", 18: "h", 3: "t", 4: "t", 1: "t", 8: "t", 15: "t", 16: "t", 7: "t", 0: "t"}


def notes_of(word):
    """'paper=te+I-tr' gives the text and its syllables: a consonant (t, s, h or none) and one vowel, or two that glide."""
    if "=" in word:
        text, how = word.split("=")
        out = []
        for s in how.split("-"):
            c = s[0] if s[0] in "tsh" else ""
            out.append((c, s[len(c):].split("+")))
        return text.replace("_", " "), out
    out = []
    for ch in word:
        k = ord(ch) - 0xAC00
        if 0 <= k < 11172:
            out.append((HISS.get(k // 588, ""), [HANGUL[k % 588 // 28]]))
    return word, out


SPOTS = {4: [0, 2, 4, 6], 5: [0, 2, 3, 4, 6], 6: [0, 2, 3, 4, 6, 8], 7: [0, 1, 2, 4, 5, 6, 8], 8: [0, 1, 2, 3, 5, 6, 8, 10], 9: [0, 1, 2, 3, 4, 6, 7, 8, 10],
         10: [0, 1, 2, 3, 4, 5, 6, 8, 9, 10], 11: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 12: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]}

ONE = dict(
    id="paper-city-lights", bpm=60 / 1.7 * 4, bars=54, root=57, scale=[0, 2, 3, 5, 7, 8, 10], voice=0,
    # (kind, bars, chords for every bar as steps of the scale)
    parts=[("intro", 2, [0, 5]), ("verse", 8, [0, 5, 2, 6]), ("chorus", 8, [5, 6, 0, 2]), ("fall", 2, [5, 6]), ("quiet", 8, [0, 4, 5, 5]),
           ("build", 2, [5, 6]), ("chorus", 8, [5, 6, 0, 2]), ("fall", 2, [5, 6]), ("outro", 8, [5, 2, 6, 0]), ("end", 6, [5, 6, 0, 0])],
    lines=[
        (2, "Turn=tr on=a the=x paper=te+i-tr city=si-tI lights=a+I", [4, 4, 4, 5, 4, 2, 3, 2]),
        (4, "Fold=so+u me=I a=x car=ta and=E let=e it=i fly=sa+I", [4, 4, 4, 7, 6, 4, 3, 4]),
        (6, "Run=x through=su the=x rain=e+i on=a neon=I-a streets=sI", [4, 4, 4, 5, 4, 2, 3, 2]),
        (8, "Diamonds=ta+I-x and=E thunder=sx-tr at=E our=a feet=sI", [6, 6, 4, 6, 4, 3, 4, 1]),
        (10, "Hands=hE up=x we're=I louder=a+u-tr than=sE the=x sky=sa+I", [7, 7, 6, 7, 8, 7, 6, 4]),
        (12, "Hearts=ha on=a fire=sa+I-r and=E stars=sa in=i our=a eyes=a+I", [7, 7, 8, 8, 7, 9, 8, 7, 6]),
        (14, "Dance=tE till=ti the=x morning=O-i lets=e us=x go=to+u", [7, 7, 6, 7, 9, 8, 7, 8]),
        (16, "Upside=x-sa+I down=ta+u in=i the=x afterglow=E-tr-to+u", [9, 8, 7, 4, 6, 7, 6, 7]),
        (20, "Now=a+u it=i is=i quiet=ta+I-e", [4, 3, 2, 4, 2]),
        (22, "Shadows=sE-to+u on=a the=x wall=O", [5, 4, 3, 2, 1]),
        (24, "One=x little=i-tx candle=tE-tx", [4, 3, 2, 4, 2]),
        (26, "Whispers=i-tr down=ta+u the=x hall=hO", [2, 3, 4, 3, 4]),
        (30, "Hands=hE up=x we're=I louder=a+u-tr than=sE the=x sky=sa+I", [7, 7, 6, 7, 8, 7, 6, 4]),
        (32, "Hearts=ha on=a fire=sa+I-r and=E stars=sa in=i our=a eyes=a+I", [7, 7, 8, 8, 7, 9, 8, 7, 6]),
        (34, "Dance=tE till=ti the=x morning=O-i lets=e us=x go=to+u", [7, 7, 6, 7, 9, 8, 7, 8]),
        (36, "Upside=x-sa+I down=ta+u in=i the=x afterglow=E-tr-to+u", [9, 8, 7, 4, 6, 7, 6, 7]),
        (40, "Butterflies=tx-tr-sa+I over=o-r a=x paper=te+i-tr sea=sI", [2, 4, 7, 6, 4, 4, 5, 4, 2]),
        (42, "Wave=e+i after=E-tr wave=e+i they=se+i carry=tE-I me=I", [4, 4, 5, 7, 4, 5, 4, 2]),
        (44, "Turn=tr off=O the=x paper=te+i-tr city=si-tI lights=a+I", [4, 4, 4, 5, 4, 2, 3, 2]),
        (46, "Goodnight=tu-a+I goodnight=tu-a+I goodnight=tu-a+I", [4, 2, 3, 1, 2, 0]),
    ],
    moods=[(0, "midnight"), (10, "hyper"), (20, "moody"), (30, "euphoric"), (40, "dreamy")],
)
TWO = dict(
    id="candy-moonlight", bpm=60 / 1.65 * 4, bars=62, root=54, scale=[0, 2, 4, 5, 7, 9, 11], voice=1,
    parts=[("intro", 4, [0, 5, 3, 4]), ("verse", 8, [0, 5, 3, 4]), ("build", 2, [3, 4]), ("chorus", 12, [3, 4, 2, 5]), ("rap", 9, [5, 5, 3, 4]),
           ("quiet", 8, [3, 2, 5, 4]), ("build", 2, [3, 4]), ("chorus", 12, [3, 4, 2, 5]), ("end", 5, [3, 4, 0, 0, 0])],
    lines=[
        (4, "Three,=sI two,=tu one,=x the=x lights=a+I come=tx down=ta+u", [4, 4, 2, 4, 5, 4, 2]),
        (6, "오늘 밤 우리 둘이 달빛 아래", [2, 2, 4, 5, 4, 5, 4, 2, 2, 1, 2]),
        (8, "Heart=ha on=a fire,=sa+I-r turn=tr the=x music=u-si loud=a+u", [4, 4, 7, 6, 5, 4, 2, 4, 2]),
        (10, "심장이 두근두근 춤을 춰", [2, 2, 4, 5, 5, 4, 4, 2, 4, 5]),
        (14, "Candy=tE-tI stars=sa are=a falling=sO-i on=a the=x floor=sO", [7, 7, 9, 8, 7, 5, 4, 5, 7]),
        (16, "꽃잎처럼 흩날려, give=ti me=I more=O", [7, 7, 9, 8, 7, 5, 4, 5, 5, 7]),
        (18, "Hands=hE up=x high,=ha+I we=I own=o+u the=x night=a+I", [7, 8, 9, 9, 8, 7, 8]),
        (20, "빛나는 너와 나, hold=ho+u on=a tight=ta+I", [9, 9, 8, 7, 5, 4, 5, 7, 7]),
        (22, "Saranghae,=sa-a-hE say=se+i it=i one=x more=O time=ta+I", [7, 7, 9, 8, 7, 5, 4, 5]),
        (24, "사랑해, everybody=e-I-a-tI cross=tO the=x line=a+I", [9, 9, 11, 9, 8, 7, 5, 5, 4, 7]),
        (27, "Queen=tI of=x the=x city,=si-tI crown=ta+u on=a my=a+I head=he", [0, 0, 0, 0, 0, 2, 0, 0, -2]),
        (29, "호랑이 눈빛, run=x instead=i-se", [0, 0, 0, 2, 0, 0, 0, -2]),
        (31, "위험해, danger,=te+i-tr step=se to=tu the=x side=sa+I", [0, 0, 2, 0, 0, 2, 0, 0, -2]),
        (33, "Boom=tu boom=tu boom,=tu enjoy=e-tO+I the=x ride=a+I", [0, 0, 0, 2, 0, 0, -2]),
        (35, "Rain=e+i on=a the=x window,=i-to+u 눈물이 흘러", [4, 4, 4, 5, 4, 2, 2, 1, 2, 0]),
        (37, "우산 하나로 둘이 걸어", [4, 4, 5, 4, 2, 2, 1, 2, 4]),
        (39, "Every=e-I photo=so+u-to+u smiles=sa+I at=E me=I", [4, 4, 7, 5, 4, 2, 4]),
        (41, "추억은 별이 되었지", [5, 4, 2, 4, 2, 1, 2, 4]),
        (45, "Candy=tE-tI stars=sa are=a falling=sO-i on=a the=x floor=sO", [7, 7, 9, 8, 7, 5, 4, 5, 7]),
        (47, "꽃잎처럼 흩날려, give=ti me=I more=O", [7, 7, 9, 8, 7, 5, 4, 5, 5, 7]),
        (49, "Hands=hE up=x high,=ha+I we=I own=o+u the=x night=a+I", [7, 8, 9, 9, 8, 7, 8]),
        (51, "빛나는 너와 나, hold=ho+u on=a tight=ta+I", [9, 9, 8, 7, 5, 4, 5, 7, 7]),
        (53, "Saranghae,=sa-a-hE say=se+i it=i one=x more=O time=ta+I", [7, 7, 9, 8, 7, 5, 4, 5]),
        (55, "사랑해, everybody=e-I-a-tI cross=tO the=x line=a+I", [9, 9, 11, 9, 8, 7, 5, 5, 4, 7]),
    ],
    moods=[(0, "party"), (14, "euphoric"), (26, "fierce"), (35, "dreamy"), (45, "hyper")],
)


def hz(m):
    return 440 * 2 ** ((m - 69) / 12)


def ramp(n, a, d, s, r):
    """attack, decay, level, release (in seconds) over n samples"""
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4)) * (s + (1 - s) * np.exp(-np.maximum(0, t - a) / max(d, 1e-4)))
    k = min(n, int(r * SR))
    e[n - k:] *= np.linspace(1, 0, k) ** 1.5
    return e


def saw(f, n, phase=0.0):
    """a saw without the harsh part: the corner is rounded where it jumps"""
    ph = (np.cumsum(np.broadcast_to(f, n)) / SR + phase) % 1
    dt = np.broadcast_to(f, n) / SR
    y = 2 * ph - 1
    a, b = ph < dt, ph > 1 - dt
    q = ph[a] / dt[a]
    y[a] -= q + q - q * q - 1
    q = (ph[b] - 1) / dt[b]
    y[b] -= q * q + q + q + 1
    return y


def low(x, f, order=2):
    return sosfilt(butter(order, min(f, SR * 0.45), "low", fs=SR, output="sos"), x)


def high(x, f, order=2):
    return sosfilt(butter(order, f, "high", fs=SR, output="sos"), x)


def band(x, a, b):
    return sosfilt(butter(2, [a, b], "band", fs=SR, output="sos"), x)


class Song:
    def __init__(self, S):
        self.S = S
        self.beat = 60 / S["bpm"]
        self.bar = self.beat * 4
        self.n = int((S["bars"] * self.bar + 1.5) * SR)
        self.bus = {k: np.zeros((2, self.n)) for k in ("drums", "bass", "pad", "arp", "voice", "fx")}

    def put(self, bus, t, x, gain=1.0, pan=0.0):
        i = int(t * SR)
        if i < 0 or i >= self.n:
            return
        x = x[: self.n - i]
        self.bus[bus][0, i:i + len(x)] += x * gain * min(1, 1 - pan)
        self.bus[bus][1, i:i + len(x)] += x * gain * min(1, 1 + pan)

    def pitch(self, step):
        s = self.S["scale"]
        return self.S["root"] + 12 * (step // len(s)) + s[step % len(s)]

    # ----- drums
    def kit(self):
        t = np.arange(int(0.42 * SR)) / SR
        kick = np.sin(2 * np.pi * (47 * t + 34 * (1 - np.exp(-t * 34)) / 8.5 * 2.2)) * np.exp(-t * 8.5)
        kick[:200] += rng.normal(0, 0.25, 200) * np.linspace(1, 0, 200)
        t = np.arange(int(0.3 * SR)) / SR
        noise = rng.normal(0, 1, len(t))
        clap = band(noise, 900, 6200) * (np.exp(-t * 19) + 0.7 * np.exp(-((t - 0.012) * 260) ** 2) + 0.7 * np.exp(-((t - 0.024) * 260) ** 2))
        snare = clap * 0.62 + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 26) * 0.6
        t = np.arange(int(0.07 * SR)) / SR
        hat = high(rng.normal(0, 1, len(t)), 7800) * np.exp(-t * 70)
        t = np.arange(int(0.3 * SR)) / SR
        open_ = high(rng.normal(0, 1, len(t)), 7000) * np.exp(-t * 13)
        t = np.arange(int(1.9 * SR)) / SR
        crash = high(rng.normal(0, 1, len(t)), 4200) * np.exp(-t * 2.4)
        return dict(kick=np.tanh(kick * 1.7), clap=clap, snare=snare, hat=hat, open=open_, crash=crash)

    def make(self):
        S, k, b, B = self.S, self.kit(), self.beat, self.bar
        pump = np.ones(self.n)

        def kick(t, g=0.95):
            self.put("drums", t, k["kick"], g)
            i, m = int(t * SR), int(0.3 * SR)
            if 0 <= i < self.n - m:
                pump[i:i + m] = np.minimum(pump[i:i + m], 0.22 + 0.78 * np.linspace(0, 1, m) ** 1.4)

        at, arp = 0, 0
        for kind, bars, chords in S["parts"]:
            full, soft = kind == "chorus", kind in ("quiet", "intro", "end")
            for q in range(bars):
                t, c = (at + q) * B, chords[q % len(chords)]
                # drums
                if q == 0 and kind in ("chorus", "rap", "outro", "verse"):
                    self.put("fx", t, k["crash"], 0.16 if full else 0.09)
                if kind in ("verse", "outro", "fall"):
                    for x in (0, 2, 2.5) if q % 2 else (0, 1.5, 2):
                        kick(t + x * b, 0.8)
                    for x in (1, 3):
                        self.put("drums", t + x * b, k["snare"], 0.36)
                    for x in range(8):
                        self.put("drums", t + x * b / 2, k["hat"], 0.13 if x % 2 else 0.07, 0.25)
                elif full:
                    for x in range(4):
                        kick(t + x * b)
                        self.put("drums", t + (x + 0.5) * b, k["open"], 0.13, -0.2)
                    for x in (1, 3):
                        self.put("drums", t + x * b, k["clap"], 0.4)
                    for x in range(16):
                        self.put("drums", t + x * b / 4, k["hat"], 0.05 + 0.05 * (x % 4 == 2), 0.35)
                elif kind == "rap":
                    for x in (0, 0.75, 2.5):
                        kick(t + x * b, 1.0)
                    self.put("drums", t + 2 * b, k["snare"], 0.52)
                    for x in range(16):
                        self.put("drums", t + x * b / 4, k["hat"], 0.12 if x % 4 == 0 else 0.06, 0.3)
                    if q % 2:
                        for x in range(6):
                            self.put("drums", t + (3 + x / 6) * b, k["hat"], 0.05 + x * 0.014, 0.3)
                elif kind == "build":
                    for x in range(8 if q == 0 else 16):
                        self.put("drums", t + x * B / (8 if q == 0 else 16), k["snare"], 0.1 + 0.2 * (q + x / 16) / 2)
                    if q == 0:
                        n = int(2 * B * SR)
                        w = rng.normal(0, 1, n) * np.linspace(0, 1, n) ** 2
                        self.put("fx", t, band(w, 1200, 9000), 0.13)
                # bass
                root = self.pitch(c) - 24
                while root < 28:
                    root += 12
                if kind not in ("intro", "end", "build"):
                    steps = range(8) if kind in ("verse", "chorus", "outro", "fall") else ((0, 3, 5) if kind == "rap" else (0,))
                    for x in steps:
                        n = int((B if kind == "quiet" else b * (1.4 if kind == "rap" else 0.46)) * SR)
                        f = hz(root + (12 if full and x % 2 else 0))
                        y = np.sin(2 * np.pi * f * np.arange(n) / SR) * 0.8 + low(saw(f, n) + saw(f * 1.006, n), 950 if full else 520) * (0.42 if not soft and kind != "quiet" else 0.1)
                        self.put("bass", t + x * b / 2, y * ramp(n, 0.006, 0.3, 0.7, 0.05), 0.36)
                # chords: six voices that are slightly apart
                tri = [self.pitch(c + s) for s in (0, 2, 4)] + ([self.pitch(c + 7)] if full else [self.pitch(c + 6)])
                n = int(B * 1.04 * SR)
                env = ramp(n, 0.25 if soft or kind == "quiet" else 0.03, 1.2, 0.75, 0.18)
                for v, m in enumerate(tri):
                    for side, cents in ((-0.8, -9), (0.8, 8), (-0.25, 3), (0.25, -4)):
                        y = saw(hz(m + 12 * (m < 57) + cents / 100), n, rng.random())
                        self.put("pad", t, low(y, 3600 if full else 1500 if kind != "quiet" else 900) * env, 0.043 if full else 0.036, side)
                # little bells that run through the chord
                if kind != "rap":
                    sixteen = full or kind in ("verse", "outro", "fall")
                    for x in range(16 if sixteen else 8):
                        m = [tri[0], tri[1], tri[2], tri[1] + 12, tri[2], tri[0] + 12, tri[1], tri[2] + 12][arp % 8] + 12
                        arp += 1
                        n = int(0.34 * SR)
                        tt = np.arange(n) / SR
                        f = hz(m)
                        y = (np.sin(2 * np.pi * f * tt + 1.6 * np.sin(4 * np.pi * f * tt) * np.exp(-tt * 14))) * np.exp(-tt * 11)
                        self.put("arp", t + x * (b / 4 if sixteen else b / 2), y, 0.1 if full else 0.085, 0.55 * (1 if x % 2 else -1))
            at += bars
        self.sing()
        for bus in ("bass", "pad", "arp"):
            self.bus[bus] *= pump
        return self.mix()

    # ----- the singer
    def sing(self):
        S = self.S
        self.lrc, e8 = [], self.beat / 2
        for bar, text, tune in S["lines"]:
            words = [notes_of(w) for w in text.split()]
            syl = [s for _, l in words for s in l]
            assert len(syl) == len(tune), (text, len(syl), len(tune))
            spots = SPOTS[len(syl)]
            t0 = bar * self.bar
            i, line = 0, ""
            for w, (txt, l) in enumerate(words):
                line += ("" if not w else " ") + "<%s>" % stamp(t0 + spots[i] * e8) + txt
                i += len(l)
            self.lrc.append("[%s]%s" % (stamp(t0), line))
            loud = next(k for k, a, z in self.where() if a <= bar < z)
            for i, ((c, v), step) in enumerate(zip(syl, tune)):
                end = spots[i + 1] if i + 1 < len(spots) else spots[i] + 4
                d = (end - spots[i]) * e8
                m = self.pitch(step) + (12 if loud != "rap" else 0) - (0 if S["root"] < 56 else 0)
                self.note(t0 + spots[i] * e8, d, m, c, v, loud)

    def where(self):
        at, out = 0, []
        for kind, bars, _ in self.S["parts"]:
            out.append((kind, at, at + bars))
            at += bars
        return out

    def note(self, t, d, midi, cons, vow, part):
        full = part == "chorus"
        n = int((d * 0.97 + 0.05) * SR)
        tt = np.arange(n) / SR
        vib = np.clip((tt - 0.16) / 0.2, 0, 1) * 0.22 * np.sin(2 * np.pi * 5.6 * tt)
        slide = -0.8 * np.exp(-tt * 38)
        k = np.clip((tt / max(d, 0.1) - 0.35) / 0.4, 0, 1) if len(vow) > 1 else np.zeros(n)
        A, Z = np.array(VOWEL[vow[0]]) * 1.08, np.array(VOWEL[vow[-1]]) * 1.08
        F = A[:, None] + (Z - A)[:, None] * k
        out = np.zeros((2, n))
        voices = [(0, 0, 1.0)] + ([(0.09, -0.7, 0.5), (-0.1, 0.7, 0.5), (-12, 0, 0.32)] if full else [(0.07, 0.4, 0.3)])
        for det, pan, g in voices:
            f = hz(midi + det + vib + slide)
            ph = 2 * np.pi * np.cumsum(f) / SR + rng.random() * 6
            y = np.zeros(n)
            for h in range(1, int(min(42, 9000 / f.max())) + 1):
                q = f * h
                amp = sum(a / (1 + ((q - F[j]) / w) ** 2) for j, (a, w) in enumerate(((1.0, 95), (0.62, 130), (0.3, 190))))
                y += (amp + 0.05) * h ** -0.55 * np.sin(h * ph)
            out[0] += y * g * min(1, 1 - pan)
            out[1] += y * g * min(1, 1 + pan)
        breath = band(rng.normal(0, 1, n), 2500, 8000) * 0.018
        out += breath
        out *= ramp(n, 0.022 if cons != "t" else 0.012, 0.35, 0.78, 0.06)
        g = {"chorus": 0.17, "rap": 0.21, "quiet": 0.2}.get(part, 0.19)
        i = int(t * SR)
        self.bus["voice"][:, i:i + n] += out[:, : self.n - i] * g
        if cons:
            m = int({"s": 0.09, "t": 0.03, "h": 0.07}[cons] * SR)
            z = rng.normal(0, 1, m) * np.hanning(m) if cons != "t" else rng.normal(0, 1, m) * np.exp(-np.arange(m) / SR * 150)
            z = high(z, 4200) if cons == "s" else band(z, 1500, 6500)
            self.put("voice", max(0, t - (0.05 if cons != "t" else 0.012)), z, 0.07 if cons == "s" else 0.09)

    # ----- the notes for Hit the beat: the tune on five lanes, and where nobody sings the drums and the bells
    def map(self):
        B, sung, hard, more = 4, set(), {}, {}
        for bar, text, tune in self.S["lines"]:
            spots = SPOTS[len(tune)]
            lo, hi = min(tune), max(tune)
            kind = next(k for k, a, z in self.where() if a <= bar < z)
            for i, (s, step) in enumerate(zip(spots, tune)):
                b = bar * B + s / 2
                lane = 1 + round((step - lo) / max(1, hi - lo) * 4)
                long = 2 if i == len(tune) - 1 else 0
                two = kind == "chorus" and s % 4 == 0 and not long
                hard[b] = [lane, long, (lane + 2 if lane < 4 else lane - 2) if two else 0]
            sung.update({bar, bar + 1})
        run = [1, 2, 3, 4, 5, 4, 3, 2]
        for kind, a, z in self.where():
            for bar in range(a, z):
                for x in range(8):
                    b = bar * B + x / 2
                    if bar not in sung and kind != "end" and (x % 2 == 0 or kind == "build"):
                        hard[b] = [run[(bar * 8 + x) % 8], 0, 0]
                    near = [q for q in hard if abs(q - b) < 0.49 or (q < b < q + hard[q][1] + 0.4)]
                    if kind in ("chorus", "rap", "verse", "fall") and not near:
                        more[b] = [run[(bar * 3 + x) % 8], 0, 0]
        glow = {a * B + k for kind, a, z in self.where() if kind == "chorus" for k in range(16)}
        line = lambda b, n: "b%g %s%s%s" % (b, "%d+%d" % tuple(sorted((n[0], n[2]))) if n[2] else n[0], " b%g" % n[1] if n[1] else "", " *" if int(b) in glow else "")
        part = lambda d: "\n".join(line(b, d[b]) for b in sorted(d))
        return "bpm: %.4f\nfirst beat: 0\nlevel: Hard\n%s\nlevel: Expert\n%s\n" % (self.S["bpm"], part(hard), part({**more, **hard}))

    # ----- together
    def mix(self):
        n = int(2.3 * SR)
        tail = rng.normal(0, 1, (2, n)) * np.exp(-np.arange(n) / SR * 2.6)
        tail = np.stack([low(high(x, 260), 6500) for x in tail]) / 34
        B = self.bus
        B["voice"] = np.stack([high(x, 170) for x in B["voice"]])
        # how loud each part is while it plays
        for name, want in dict(drums=-16.5, bass=-18.5, pad=-24.5, arp=-27, voice=-18.5).items():
            x = B[name].mean(0)
            r = np.sqrt((x[: len(x) // 4410 * 4410].reshape(-1, 4410) ** 2).mean(1))
            r = r[r > r.max() * 0.06]
            B[name] *= 10 ** (want / 20) / np.sqrt((r ** 2).mean())
        d = int(self.beat * 0.75 * SR)
        echo = np.zeros_like(B["voice"])
        for r in (1, 2, 3):
            echo[r % 2, d * r:] += B["voice"].mean(0)[: self.n - d * r] * 0.3 ** r * 1.5
        wet = B["voice"] * 0.3 + echo * 0.5 + B["arp"] * 0.7 + B["pad"] * 0.22 + B["fx"] * 0.3 + B["drums"] * 0.03
        room = np.stack([fftconvolve(wet[c], tail[c])[: self.n] for c in (0, 1)])
        out = B["drums"] + B["bass"] + B["pad"] + B["arp"] + B["voice"] + echo * 0.4 + B["fx"] + room
        out = np.stack([high(x, 28) for x in out])
        out /= np.percentile(np.abs(out), 99.6)
        out = np.tanh(out * 1.05) * 0.9
        out[:, -int(1.4 * SR):] *= np.linspace(1, 0, int(1.4 * SR)) ** 1.5
        return out


def stamp(t):
    c = round(t * 100)
    return "%02d:%02d.%02d" % (c // 6000, c // 100 % 60, c % 100)


def main():
    os.makedirs(ROOT + "/web/demo", exist_ok=True)
    out = {}
    for S in (ONE, TWO):
        if len(sys.argv) > 1 and sys.argv[1] not in S["id"]:
            continue
        s = Song(S)
        x = s.make()
        f = f"{ROOT}/web/demo/{S['id']}.mp3"
        pcm = (np.clip(x.T, -1, 1) * 32767).astype("<i2").tobytes()
        cmd = ["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "2", "-i", "-", "-af", "loudnorm=I=-15:TP=-1.2:LRA=9", "-ar", str(SR), "-c:a", "libmp3lame", "-b:a", "112k", "-metadata", "title=" + S["id"], f]
        subprocess.run(cmd, input=pcm, check=True)
        out[S["id"]] = dict(dur=round(s.n / SR, 2), bpm=round(S["bpm"], 3), moods=[[round(b * s.bar, 2), m] for b, m in S["moods"]], lrc="\n".join(s.lrc), map=s.map())
        print(S["id"], out[S["id"]]["dur"], "seconds,", os.path.getsize(f) // 1024, "KB")
    if len(sys.argv) < 2:
        text = "// The words of the demo songs and the times at which they are sung. tools/music.py writes this file together with the music\n"
        text += "var DemoSongs = " + json.dumps(out, ensure_ascii=False, indent=2) + ";\n"
        open(ROOT + "/src/system/demo-songs.js", "w", encoding="utf-8").write(text)


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""Mix Kokoro narration + subtle tension/bed music + cut SFX for any project dir -> assets/audio.wav."""
import json
import sys
from pathlib import Path
import numpy as np
from scipy import signal
from scipy.io import wavfile

PROJ = Path(sys.argv[1]) if len(sys.argv) > 1 else Path('.')
SR = 48000
rng = np.random.default_rng(42)

lines_data = json.loads((PROJ / 'data' / 'lines.json').read_text())
script_data = json.loads((PROJ / 'script.json').read_text()) if (PROJ / 'script.json').exists() else {}
dur = float(lines_data['duration'])
N = int(dur * SR) + SR // 4


def db(x):
    return 10 ** (x / 20)


def lp(x, freq, order=2):
    b, a = signal.butter(order, min(freq, SR / 2 - 100) / (SR / 2), 'low')
    return signal.lfilter(b, a, x)


def tt(d):
    return np.arange(int(d * SR)) / SR


def env(n, attack=0.005, release=5.0):
    e = np.ones(n)
    na = max(1, int(attack * SR))
    e[:na] = np.linspace(0, 1, na)
    rest = n - na
    if rest > 0:
        e[na:] = np.exp(-np.linspace(0, release, rest))
    return e


def sweep(f0, f1, d):
    t = tt(d)
    f = f0 * (f1 / f0) ** (t / d)
    return np.sin(2 * np.pi * np.cumsum(f) / SR)


def sfx_whoosh(d=0.34):
    n = rng.standard_normal(int(d * SR))
    lo, hi = lp(n, 480), lp(n, 2000)
    k = np.sin(np.pi * np.linspace(0, 1, len(n)))
    x = (lo * (1 - k) + hi * k) * (k ** 1.5)
    return x / (np.abs(x).max() + 1e-9) * 0.42


def sfx_thump():
    d = 0.32
    t = tt(d)
    x = np.sin(2 * np.pi * (68 + 42 * np.exp(-t * 28)) * t) * env(len(t), 0.002, 7.0)
    return x * 0.8 + lp(rng.standard_normal(len(t)), 200) * env(len(t), 0.001, 11.0) * 0.22


def sfx_pop():
    d = 0.11
    x = sweep(540, 230, d) * env(int(d * SR), 0.002, 6.0)
    return lp(x, 2800) * 0.55


def add_at(buf, clip, t_sec, gain_db):
    i0 = max(0, int(t_sec * SR))
    i1 = min(len(buf), i0 + len(clip))
    if i1 > i0:
        buf[i0:i1] += clip[: i1 - i0] * db(gain_db)


# 1. Voice track (optional — supports captions-only mode)
voice = np.zeros(N)
nar_path = PROJ / 'data' / 'narration.wav'
if nar_path.exists():
    sr_v, v_raw = wavfile.read(nar_path)
    v_float = v_raw.astype(np.float64) / (32768.0 if v_raw.dtype == np.int16 else 1.0)
    if v_float.ndim > 1:
        v_float = v_float.mean(axis=1)
    v_48 = signal.resample_poly(v_float, SR, sr_v) if sr_v != SR else v_float
    voice[: min(N, len(v_48))] = v_48[:N]

# 2. Atmospheric score bed
t_all = np.arange(N) / SR
drone = (
    0.45 * np.sin(2 * np.pi * 73.42 * t_all)
    + 0.25 * np.sin(2 * np.pi * 110.0 * t_all)
    + 0.18 * np.sin(2 * np.pi * 146.83 * t_all)
    + 0.12 * np.sin(2 * np.pi * 174.61 * t_all)
)
music = lp(drone * (0.58 + 0.42 * np.sin(2 * np.pi * 1.0 * t_all)), 650) * db(-23)
fade_n = int(0.5 * SR)
if len(music) > fade_n * 2:
    music[:fade_n] *= np.linspace(0, 1, fade_n)
    music[-fade_n:] *= np.linspace(1, 0, fade_n)

if np.abs(voice).max() > 1e-4:
    v_env = lp(np.abs(voice), 6)
    music *= 1.0 - 0.38 * np.clip(v_env / (v_env.max() + 1e-6) * 2.5, 0, 1)

# 3. Automatic subtle SFX at line cuts (or per-line `sfx` hint in script.json)
sfx = np.zeros(N)
raw_lines = script_data.get('lines', [])
for idx, ln in enumerate(lines_data['lines']):
    hint = raw_lines[idx].get('sfx') if idx < len(raw_lines) else None
    t_cut = float(ln['start'])
    if hint == 'thump' or (hint is None and idx == 1):
        add_at(sfx, sfx_thump(), max(0, t_cut - 0.03), -10)
    elif hint == 'whoosh' or (hint is None and idx > 1 and idx % 3 == 0):
        add_at(sfx, sfx_whoosh(), max(0, t_cut - 0.06), -14)
    elif hint == 'pop':
        add_at(sfx, sfx_pop(), max(0, t_cut - 0.02), -14)

mix_mono = voice * db(-1.0) + music + sfx
rms = np.sqrt(np.mean(mix_mono ** 2)) + 1e-9
gain = min(db(-13.5) / rms, 0.92 / (np.abs(mix_mono).max() + 1e-9))
master = np.tanh(mix_mono * gain * 1.05) * 0.94

out_path = PROJ / 'assets' / 'audio.wav'
out_path.parent.mkdir(parents=True, exist_ok=True)
wavfile.write(out_path, SR, (np.column_stack([master, master]) * 32767).astype(np.int16))
print(f'Wrote {out_path} ({len(master)/SR:.2f}s, peak={np.abs(master).max():.3f})')

import re, sys, json, numpy as np, soundfile as sf, subprocess, tempfile, os
from kokoro_onnx import Kokoro
MD = os.environ.get('KOKORO_DIR', os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', 'tools', 'models'))
K = Kokoro(os.path.join(MD, 'kokoro-v1.0.onnx'), os.path.join(MD, 'voices-v1.0.bin'))
STY = {'normal': (1.0, 1.0), 'excited': (1.08, 1.12), 'dramatic': (0.94, 1.0), 'slow': (0.9, 0.95), 'fast': (1.12, 1.05), 'soft': (0.95, 0.72), 'shout': (1.05, 1.3)}
V = {'T': ('am_michael', 1.12, 0), 'M': ('af_heart', 1.0, 0), 'C': ('am_puck', 1.04, 1.0), 'D': ('am_eric', .98, 0), 'P': ('am_onyx', .95, 0), 'B': ('am_adam', 1.0, 0), 'N': ('am_santa', .98, 0), 'L': ('af_sky', 1.0, 2.5), 'S': ('bm_george', .98, 0), 'R': ('af_nicole', 1.05, 0), 'K': ('af_nova', 1.05, 2.0)}
def pitch(x, sr, semis):
    if not semis: return x
    f = 2 ** (semis / 12)
    with tempfile.TemporaryDirectory() as d:
        a, b = os.path.join(d, 'a.wav'), os.path.join(d, 'b.wav'); sf.write(a, x, sr)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', a, '-af', f'asetrate={int(sr*f)},aresample={sr},atempo={1/f:.5f}', b]); y, _ = sf.read(b); return y.astype(np.float32)
sr = 24000; parts = [np.zeros(int(.3 * sr), np.float32)]; LINES = []; SEGS = []; prev = None
for raw in open('script.txt').read().strip().split('\n'):
    raw = raw.strip()
    if raw == '#': parts.append(np.zeros(int(.7 * sr), np.float32)); continue
    spk, line = raw.split('|', 1); m = re.match(r'\[(\w+)\]\s*(.*)', line); style = 'normal'
    if m: style, line = m.group(1), m.group(2)
    sp, gain = STY[style]; voice, base, semi = V[spk]
    if prev is not None and prev != spk: parts.append(np.zeros(int(.22 * sr), np.float32))
    s, _ = K.create(line, voice=voice, speed=sp * base, lang='en-us'); s = pitch(s, sr, semi)
    s = s / max(1e-6, np.abs(s).max()) * .85 * min(gain, 1.15) / 1.15 * 1.1
    t0 = sum(len(p) for p in parts) / sr; parts.append(s.astype(np.float32)); t1 = t0 + len(s) / sr
    SEGS.append((line, t0, t1)); LINES.append({'spk': spk, 'text': line, 't0': t0, 't1': t1, 'style': style})
    parts.append(np.zeros(int(.3 * sr), np.float32)); prev = spk
parts.append(np.zeros(int(1.2 * sr), np.float32))
y = np.concatenate(parts); y = y / np.abs(y).max() * .9; sf.write('voices/v1.wav', y, sr)
json.dump(SEGS, open('voices/v1.wav.segs.json', 'w')); json.dump(LINES, open('work/lines.json', 'w'))
TOTAL = int(len(y) / sr * 30) + 6
os.makedirs('web', exist_ok=True)
open('web/ph.js', 'w').write('export const LN = ' + json.dumps([[round(l['t0'] * 30), round(l['t1'] * 30), l['spk']] for l in LINES]) + ';\nexport const TOTAL = %d;\n' % TOTAL)
print(len(y) / sr, len(LINES), 'frames', TOTAL)

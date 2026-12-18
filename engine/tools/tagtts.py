# Tagged TTS director on Kokoro (open source, Apache-2.0).
# Tags (at line start): [excited] [dramatic] [slow] [fast] [soft] [shout]  and inline [pause=0.6]
import re, sys, numpy as np, soundfile as sf, subprocess, tempfile, os
from kokoro_onnx import Kokoro
MD = os.environ.get('KOKORO_DIR', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'models'))
K = Kokoro(os.path.join(MD, 'kokoro-v1.0.onnx'), os.path.join(MD, 'voices-v1.0.bin'))
STY = {'normal': (1.0, 0, 1.0), 'excited': (1.08, 0, 1.12), 'dramatic': (0.94, 0, 1.0), 'slow': (0.9, 0, 0.95), 'fast': (1.12, 0, 1.05), 'soft': (0.95, 0, 0.7), 'shout': (1.05, 0, 1.3)}
def pitch(x, sr, semis):
    if not semis: return x
    f = 2 ** (semis / 12) * 0 + 2 ** (semis / 12)
    with tempfile.TemporaryDirectory() as d:
        a, b = os.path.join(d, 'a.wav'), os.path.join(d, 'b.wav'); sf.write(a, x, sr)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', a, '-af', f'asetrate={int(sr*f)},aresample={sr},atempo={1/f:.5f}', b]); y, _ = sf.read(b); return y.astype(np.float32)
SEGS = []
GAP = float(os.environ.get('GAP', '.14'))
def render(text, voice, out, base_speed=float(os.environ.get('SPEED', '1.0'))):
    sr = 24000; parts = []
    for line in [l.strip() for l in text.strip().split('\n') if l.strip()]:
        m = re.match(r'\[(\w+)\]\s*(.*)', line); style = 'normal'
        if m and m.group(1) in STY: style, line = m.group(1), m.group(2)
        sp, semi, gain = STY[style]
        for seg in re.split(r'(\[pause=[0-9.]+\])', line):
            pm = re.match(r'\[pause=([0-9.]+)\]', seg)
            if pm: parts.append(np.zeros(int(float(pm.group(1)) * sr), np.float32)); continue
            if not seg.strip(): continue
            s, sr = K.create(seg.strip(), voice=voice, speed=sp * base_speed, lang='en-us')
            s = pitch(s, sr, semi * .5) * gain; t0 = sum(len(p) for p in parts) / sr; parts.append(s.astype(np.float32)); SEGS.append((seg.strip(), t0, t0 + len(s) / sr))
        parts.append(np.zeros(int(GAP * sr), np.float32))
    y = np.concatenate(parts); y = y / max(1e-6, np.abs(y).max()) * .9; sf.write(out, y, sr); return len(y) / sr
if __name__ == '__main__':
    print(render(open(sys.argv[1]).read(), sys.argv[2], sys.argv[3]))
    import json; json.dump(SEGS, open(sys.argv[3] + '.segs.json', 'w'))

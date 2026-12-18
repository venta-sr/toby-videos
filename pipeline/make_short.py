#!/usr/bin/env python3
"""Toby Tales Short maker.

Usage: python3 make_short.py script.json out.mp4

script.json:
{
  "title": "...",
  "scenes": [
    {"bg": "bedroom", "emotion": "happy", "tag": "excited", "text": "One spoken line or short paragraph."},
    ...
  ]
}
bg: bedroom, school, classroom, street, night, park, kitchen, store, space, beach
emotion: happy, shocked, sad, angry, smirk, scared
tag: dramatic, excited, fast, slow, soft, shout, or empty
"""
import json, math, os, subprocess, sys, random
import numpy as np
import cairocffi as cairo

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
W, H, FPS = 1080, 1920, 30
MODEL_DIR = os.environ.get("KOKORO_DIR", "/home/claude/models")
OUTLINE = (0.165, 0.08, 0.21)

# ---------------- voice ----------------
TAGS = {  # speed multiplier, volume
    "dramatic": (0.95, 1.0), "excited": (1.08, 1.15), "fast": (1.15, 1.0),
    "slow": (0.9, 1.0), "soft": (1.0, 0.7), "shout": (1.05, 1.35), "": (1.0, 1.0),
}

def ensure_models():
    os.makedirs(MODEL_DIR, exist_ok=True)
    base = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/"
    for f in ("kokoro-v1.0.onnx", "voices-v1.0.bin"):
        p = os.path.join(MODEL_DIR, f)
        if not os.path.exists(p) or os.path.getsize(p) < 1_000_000:
            subprocess.run(["curl", "-sSL", "-o", p, base + f], check=True)

def make_voice(scenes):
    from kokoro_onnx import Kokoro
    ensure_models()
    k = Kokoro(os.path.join(MODEL_DIR, "kokoro-v1.0.onnx"), os.path.join(MODEL_DIR, "voices-v1.0.bin"))
    sr = 24000
    pieces, spans, t = [], [], 0.35
    lead = np.zeros(int(0.35 * sr), dtype=np.float32)
    pieces.append(lead)
    for s in scenes:
        sp, vol = TAGS.get(s.get("tag", ""), TAGS[""])
        a, sr = k.create(s["text"], voice="am_michael", speed=min(1.12 * sp, 1.6), lang="en-us")
        a = np.clip(a.astype(np.float32) * vol, -1, 1)
        d = len(a) / sr
        spans.append((t, t + d))
        pieces += [a, np.zeros(int(0.16 * sr), dtype=np.float32)]
        t += d + 0.16
    tail = np.zeros(int(0.6 * sr), dtype=np.float32)
    audio = np.concatenate(pieces + [tail])
    return audio, sr, spans

# ---------------- music (simple original loop) ----------------
def make_music(dur, sr=24000, seed=0):
    rng = np.random.default_rng(seed)
    t = np.arange(int(dur * sr)) / sr
    bpm = 100; beat = 60 / bpm
    roots = [[220, 277.2, 329.6], [196, 246.9, 293.7], [174.6, 220, 261.6], [196, 246.9, 293.7]]
    out = np.zeros_like(t)
    for i, chord in enumerate(roots * int(dur / (4 * beat * 4) + 2)):
        st = i * beat * 4
        if st > dur: break
        m = (t >= st) & (t < st + beat * 4)
        tt = t[m] - st
        env = np.minimum(1, tt * 4) * np.exp(-tt * 0.6)
        for f in chord:
            out[m] += 0.05 * env * np.sin(2 * np.pi * f * tt)
    for b in np.arange(0, dur, beat):  # soft kick
        m = (t >= b) & (t < b + 0.15)
        tt = t[m] - b
        out[m] += 0.12 * np.sin(2 * np.pi * (90 - 200 * tt) * tt) * np.exp(-tt * 30)
    for b in np.arange(beat / 2, dur, beat):  # hat
        n = int(0.03 * sr); s = int(b * sr)
        if s + n < len(out): out[s:s + n] += 0.02 * rng.standard_normal(n) * np.linspace(1, 0, n)
    return out.astype(np.float32)

# ---------------- drawing helpers ----------------
def rrect(c, x, y, w, h, r):
    c.new_sub_path()
    c.arc(x + w - r, y + r, r, -math.pi / 2, 0); c.arc(x + w - r, y + h - r, r, 0, math.pi / 2)
    c.arc(x + r, y + h - r, r, math.pi / 2, math.pi); c.arc(x + r, y + r, r, math.pi, 1.5 * math.pi)
    c.close_path()

def fill_stroke(c, rgb, lw=10):
    c.set_source_rgb(*rgb); c.fill_preserve()
    c.set_source_rgb(*OUTLINE); c.set_line_width(lw); c.stroke()

def hexc(h):
    h = h.lstrip("#"); return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))

def vgrad(c, top, bot, y0=0, y1=H):
    g = cairo.LinearGradient(0, y0, 0, y1); g.add_color_stop_rgb(0, *hexc(top)); g.add_color_stop_rgb(1, *hexc(bot))
    c.set_source(g); c.rectangle(0, y0, W, y1 - y0); c.fill()

# ---------------- backgrounds ----------------
def bg_surface(kind, seed):
    rnd = random.Random(seed)
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); c = cairo.Context(s)
    floor_y = 1500
    if kind in ("bedroom", "kitchen", "classroom", "school", "store"):
        walls = {"bedroom": ("#8fb8e8", "#6f9ad6"), "kitchen": ("#f3dfa2", "#e8c97a"), "classroom": ("#bfe3c0", "#9fcfa2"),
                 "school": ("#c9d3e8", "#a9b6d6"), "store": ("#f4f4f4", "#dcdcdc")}[kind]
        vgrad(c, *walls, 0, floor_y)
        vgrad(c, "#b9875a", "#8e6440", floor_y, H)
        c.set_source_rgba(*OUTLINE, 0.5); c.set_line_width(6); c.move_to(0, floor_y); c.line_to(W, floor_y); c.stroke()
        if kind == "bedroom":
            rrect(c, 640, 260, 320, 380, 18); fill_stroke(c, hexc("#cfeaff"))
            c.move_to(800, 260); c.line_to(800, 640); c.move_to(640, 450); c.line_to(960, 450); c.stroke()
            rrect(c, 60, 300, 220, 160, 14); fill_stroke(c, hexc("#f7b267"))  # poster
            rrect(c, -40, 1330, 460, 220, 30); fill_stroke(c, hexc("#5a7bd8"))  # bed
            rrect(c, 20, 1290, 150, 80, 30); fill_stroke(c, hexc("#ffffff"))
        elif kind == "kitchen":
            for i in range(9):
                for j in range(4):
                    c.rectangle(i * 130, 700 + j * 110, 120, 100)
            c.set_source_rgba(1, 1, 1, 0.35); c.fill()
            rrect(c, -20, 1180, W + 40, 340, 10); fill_stroke(c, hexc("#d9d9d9"))
            rrect(c, 760, 250, 240, 420, 16); fill_stroke(c, hexc("#e9f2f7"))  # fridge
        elif kind == "classroom":
            rrect(c, 90, 230, 900, 480, 16); fill_stroke(c, hexc("#2f5d43"), 14)
            c.set_source_rgba(1, 1, 1, 0.7); c.set_line_width(6)
            for i in range(3):
                y = 330 + i * 110; c.move_to(170, y); c.curve_to(350, y - 30, 550, y + 30, 640 + rnd.randint(0, 200), y); c.stroke()
        elif kind == "school":
            for i in range(6):
                rrect(c, 20 + i * 180, 300, 165, 1150, 8); fill_stroke(c, hexc("#4f7fd1"), 8)
                c.set_source_rgba(*OUTLINE, 0.6)
                for j in range(3): c.rectangle(60 + i * 180, 360 + j * 22, 85, 8)
                c.fill()
        elif kind == "store":
            for row in range(3):
                y = 420 + row * 300
                rrect(c, 0, y + 200, W, 30, 4); fill_stroke(c, hexc("#a0a0a0"), 6)
                for i in range(9):
                    col = rnd.choice(["#ff6b6b", "#ffd93d", "#6bcB77", "#4d96ff", "#c77dff"])
                    rrect(c, 20 + i * 118, y + 60, 95, 140, 10); fill_stroke(c, hexc(col), 6)
    elif kind in ("street", "park", "beach"):
        sky = {"street": ("#7ec8ff", "#c9ecff"), "park": ("#86d0ff", "#d8f3ff"), "beach": ("#5ec4ff", "#bdefff")}[kind]
        vgrad(c, *sky, 0, floor_y)
        c.set_source_rgba(1, 1, 1, 0.9)
        for _ in range(4):
            x, y = rnd.randint(0, W), rnd.randint(120, 600)
            for dx, r in ((0, 60), (60, 75), (130, 55)): c.arc(x + dx, y, r, 0, 2 * math.pi); c.fill()
        if kind == "street":
            x = -20
            while x < W:
                w = rnd.randint(170, 260); h = rnd.randint(500, 1000)
                c.rectangle(x, floor_y - h, w, h); fill_stroke(c, hexc(rnd.choice(["#e07a5f", "#81b29a", "#f2cc8f", "#3d405b", "#9c89b8"])), 8)
                c.set_source_rgba(1, 1, 0.8, 0.8)
                for wy in range(floor_y - h + 40, floor_y - 60, 110):
                    for wx in range(x + 25, x + w - 50, 70): c.rectangle(wx, wy, 40, 60)
                c.fill(); x += w
            vgrad(c, "#555555", "#3c3c3c", floor_y, H)
            c.set_source_rgb(1, 1, 1)
            for i in range(0, W, 220): c.rectangle(i, 1700, 120, 18)
            c.fill()
        elif kind == "park":
            vgrad(c, "#7ccf5b", "#4ea83a", floor_y - 200, H)
            for x0 in (120, 900):
                c.rectangle(x0 - 25, 900, 50, 450); fill_stroke(c, hexc("#8b5a2b"), 8)
                for dx, dy, r in ((0, 820, 190), (-120, 900, 140), (120, 900, 140)):
                    c.arc(x0 + dx, dy, r, 0, 2 * math.pi); fill_stroke(c, hexc("#3fa34d"), 8)
        else:
            vgrad(c, "#2a9df4", "#1b6fb3", floor_y - 350, floor_y - 120)
            vgrad(c, "#f6d7a7", "#e9bd7a", floor_y - 120, H)
            c.set_source_rgb(1, 0.85, 0.2); c.arc(860, 300, 110, 0, 2 * math.pi); c.fill()
    elif kind == "night":
        vgrad(c, "#0b1026", "#2b2f77", 0, floor_y)
        c.set_source_rgb(1, 1, 1)
        for _ in range(90): c.arc(rnd.randint(0, W), rnd.randint(0, 1300), rnd.choice([2, 3, 4]), 0, 2 * math.pi); c.fill()
        c.set_source_rgb(1, 0.97, 0.8); c.arc(820, 320, 110, 0, 2 * math.pi); c.fill()
        c.set_source_rgb(*hexc("#0b1026")); c.arc(770, 290, 100, 0, 2 * math.pi); c.fill()
        vgrad(c, "#1d2a3a", "#101822", floor_y, H)
    elif kind == "space":
        vgrad(c, "#05010f", "#1a0b3d", 0, H)
        c.set_source_rgb(1, 1, 1)
        for _ in range(160): c.arc(rnd.randint(0, W), rnd.randint(0, H), rnd.choice([1.5, 2.5, 3.5]), 0, 2 * math.pi); c.fill()
        c.arc(200, 400, 140, 0, 2 * math.pi); fill_stroke(c, hexc("#e76f51"), 8)
    else:
        vgrad(c, "#3a7bd5", "#00d2ff")
    # soft vignette
    g = cairo.RadialGradient(W / 2, H / 2, 500, W / 2, H / 2, 1250)
    g.add_color_stop_rgba(0, 0, 0, 0, 0); g.add_color_stop_rgba(1, 0, 0, 0, 0.35)
    c.set_source(g); c.paint()
    return s

# ---------------- Toby ----------------
SKIN, CAP, CAP_D, HAIR, HOOD = hexc("#f2c49b"), hexc("#e0473b"), hexc("#a82a22"), hexc("#7a4520"), hexc("#ff7f1f")

def draw_toby(c, cx, cy, scale, emotion, mouth, blink, tilt):
    c.save(); c.translate(cx, cy); c.scale(scale, scale); c.rotate(tilt)
    # body / hoodie
    c.move_to(-230, 560); c.curve_to(-230, 330, -170, 250, 0, 250); c.curve_to(170, 250, 230, 330, 230, 560); c.close_path()
    fill_stroke(c, HOOD, 12)
    for sx in (-1, 1):  # arms
        rrect(c, sx * 175 - 55, 300, 110, 300, 55); fill_stroke(c, HOOD, 12)
    c.set_source_rgb(*OUTLINE); c.set_line_width(7)
    for sx in (-45, 45): c.move_to(sx, 330); c.line_to(sx, 440); c.stroke(); c.arc(sx, 450, 10, 0, 2 * math.pi); c.fill()
    # ears / hair puffs
    for sx in (-1, 1):
        c.save(); c.translate(sx * 205, 10); c.scale(0.62, 1); c.arc(0, 0, 95, 0, 2 * math.pi); c.restore(); fill_stroke(c, HAIR, 10)
    # head
    c.arc(0, 0, 200, 0, 2 * math.pi); fill_stroke(c, SKIN, 12)
    # cap dome
    c.move_to(-200, -40); c.curve_to(-200, -250, 200, -250, 200, -40); c.curve_to(100, -60, -100, -60, -200, -40); c.close_path()
    fill_stroke(c, CAP, 12)
    c.set_source_rgba(1, 1, 1, 0.35); c.save(); c.translate(-80, -170); c.rotate(-0.3); c.scale(1.6, 0.6); c.arc(0, 0, 40, 0, 2 * math.pi); c.restore(); c.fill()
    # backward brim on top
    c.save(); c.translate(0, -230); c.scale(1, 0.32); c.arc(0, 0, 175, 0, 2 * math.pi); c.restore(); fill_stroke(c, CAP_D, 10)
    c.arc(0, -225, 28, 0, 2 * math.pi); fill_stroke(c, CAP_D, 8)
    # side tabs
    for sx in (-1, 1):
        c.move_to(sx * 190, -70); c.line_to(sx * 245, -45); c.line_to(sx * 195, -15); c.close_path(); fill_stroke(c, HAIR, 8)
    # hair fringe
    c.move_to(-70, -55); c.curve_to(-40, -110, 40, -110, 70, -55); c.close_path(); fill_stroke(c, HAIR, 8)
    # eyebrows
    brows = {"happy": (-0.1, 0), "smirk": (0.15, -0.1), "shocked": (-0.25, -25), "sad": (-0.35, -5),
             "angry": (0.4, 5), "scared": (-0.4, -20)}.get(emotion, (0, 0))
    c.set_source_rgb(*OUTLINE); c.set_line_width(14); c.set_line_cap(cairo.LINE_CAP_ROUND)
    for sx in (-1, 1):
        a = brows[0] * sx
        c.save(); c.translate(sx * 78, -40 + brows[1]); c.rotate(a); c.move_to(-38, 0); c.line_to(38, 0); c.stroke(); c.restore()
    # eyes
    eye_r = 52 if emotion in ("shocked", "scared") else 46
    for sx in (-1, 1):
        c.save(); c.translate(sx * 78, 30)
        if blink:
            c.set_line_width(10); c.move_to(-35, 0); c.curve_to(-15, 12, 15, 12, 35, 0); c.stroke()
        else:
            c.save(); c.scale(0.85, 1); c.arc(0, 0, eye_r, 0, 2 * math.pi); c.restore(); fill_stroke(c, (1, 1, 1), 9)
            pr = 13 if emotion in ("shocked", "scared") else 19
            px = 8 * sx if emotion != "smirk" else 12
            c.set_source_rgb(*OUTLINE); c.arc(px, 6, pr, 0, 2 * math.pi); c.fill()
            c.set_source_rgb(1, 1, 1); c.arc(px + 6, 0, 5, 0, 2 * math.pi); c.fill()
        c.restore()
    # nose & cheeks
    c.set_source_rgb(*hexc("#d4936b")); c.arc(0, 85, 22, 0, 2 * math.pi); c.fill()
    c.set_source_rgba(*hexc("#f4a38c"), 0.8)
    for sx in (-1, 1): c.save(); c.translate(sx * 120, 115); c.scale(1.4, 1); c.arc(0, 0, 26, 0, 2 * math.pi); c.restore(); c.fill()
    # mouth
    o = max(0.0, min(1.0, mouth))
    c.save(); c.translate(0, 140)
    if emotion in ("sad", "scared"):
        w, h = 55, 12 + 45 * o
        c.move_to(-w, 15); c.curve_to(-w / 2, -h, w / 2, -h, w, 15)
        c.curve_to(w / 2, 15 + h * 0.3, -w / 2, 15 + h * 0.3, -w, 15); c.close_path()
    elif emotion == "shocked":
        c.save(); c.scale(0.8, 1); c.arc(0, 10, 28 + 28 * o, 0, 2 * math.pi); c.restore()
    elif emotion == "angry":
        w, h = 60, 8 + 40 * o
        rrect(c, -w, -h / 2, 2 * w, h, min(h / 2, 15))
    else:
        w = 85 if emotion == "happy" else 65
        h = 18 + 55 * o
        sk = 15 if emotion == "smirk" else 0
        c.move_to(-w, -5 + sk); c.line_to(w, -5 - sk); c.curve_to(w * 0.6, h + 10, -w * 0.6, h + 10, -w, -5 + sk); c.close_path()
    c.set_source_rgb(*hexc("#7e1f2c")); c.fill_preserve(); c.set_source_rgb(*OUTLINE); c.set_line_width(9); c.stroke()
    c.restore()
    c.restore()

# ---------------- captions ----------------
def caption_chunks(scene, start, end):
    words = scene["text"].split()
    chunks, cur = [], []
    for w in words:
        cur.append(w)
        if len(cur) >= 3 or w[-1] in ".,!?;:":
            chunks.append(" ".join(cur)); cur = []
    if cur: chunks.append(" ".join(cur))
    total = sum(len(x) + 2 for x in chunks); t = start; out = []
    for ch in chunks:
        d = (end - start) * (len(ch) + 2) / total
        out.append((t, t + d, ch)); t += d
    return out

def draw_caption(c, text, pop, font_face, y=640):
    text = text.upper()
    size = 104
    c.set_font_face(font_face); c.set_font_size(size)
    while c.text_extents(text)[4] > W - 120 and size > 60:
        size -= 4; c.set_font_size(size)
    ext = c.text_extents(text); adv, th = ext[4], ext[3]
    c.save(); c.translate(W / 2, y); s = 1 + 0.18 * pop; c.scale(s, s)
    c.move_to(-adv / 2, th / 2)
    c.text_path(text)
    c.set_line_join(cairo.LINE_JOIN_ROUND); c.set_source_rgb(*OUTLINE); c.set_line_width(18); c.stroke_preserve()
    c.set_source_rgb(1, 1, 1) if pop < 0.5 else c.set_source_rgb(1, 0.85, 0.15)
    c.fill(); c.restore()

def load_font():
    path = os.path.join(ROOT, "assets", "fonts", "Poppins-Bold.ttf")
    try:
        from fontTools.ttLib import TTFont  # noqa: F401
    except Exception:
        pass
    # cairocffi has no direct FT loader; use toy face with family name (font installed below)
    fontdir = os.path.expanduser("~/.fonts"); os.makedirs(fontdir, exist_ok=True)
    dst = os.path.join(fontdir, "Poppins-Bold.ttf")
    if not os.path.exists(dst):
        import shutil; shutil.copy(path, dst); subprocess.run(["fc-cache", "-f"], capture_output=True)
    return cairo.ToyFontFace("Poppins", cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD)

# ---------------- main ----------------
def main(script_path, out_path):
    spec = json.load(open(script_path))
    scenes = spec["scenes"]
    audio, sr, spans = make_voice(scenes)
    dur = len(audio) / sr
    music = make_music(dur, sr, seed=hash(spec.get("title", "")) % 1000)
    mix = np.clip(audio + 0.35 * music[:len(audio)], -1, 1)
    wav = out_path + ".wav"
    import soundfile as sf; sf.write(wav, mix, sr)
    # mouth envelope from voice only
    hop = sr // FPS
    nfr = int(dur * FPS)
    env = np.array([np.sqrt(np.mean(audio[i * hop:(i + 1) * hop] ** 2) + 1e-9) for i in range(nfr)])
    env = np.clip(env / (np.percentile(env, 95) + 1e-6), 0, 1)
    bgs = [bg_surface(s.get("bg", "bedroom"), i) for i, s in enumerate(scenes)]
    wm = cairo.ImageSurface.create_from_png(os.path.join(ROOT, "assets", "toby_watermark.png"))
    wm_scale = 340 / wm.get_width()
    font = load_font()
    caps = []
    for s, (a, b) in zip(scenes, spans): caps += caption_chunks(s, a, b)
    blinks = set()
    t = 1.7
    rnd = random.Random(7)
    while t < dur: blinks.update(range(int(t * FPS), int(t * FPS) + 4)); t += rnd.uniform(2.2, 4.0)
    surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); c = cairo.Context(surf)
    ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgra", "-s", f"{W}x{H}", "-r", str(FPS),
                           "-i", "-", "-i", wav, "-c:v", "libx264", "-preset", "veryfast", "-crf", "21", "-pix_fmt", "yuv420p",
                           "-c:a", "aac", "-b:a", "160k", "-shortest", "-movflags", "+faststart", out_path], stdin=subprocess.PIPE)
    for f in range(nfr):
        t = f / FPS
        si = 0
        for i, (a, b) in enumerate(spans):
            if t >= a - 0.08: si = i
        a0 = spans[si][0]
        k = max(0.0, t - a0)
        zoom = 1.0 + 0.02 * k  # slow push-in per scene
        c.save(); c.translate(W / 2, H / 2); c.scale(zoom, zoom); c.translate(-W / 2, -H / 2)
        c.set_source_surface(bgs[si], 0, 0); c.paint(); c.restore()
        pop = 1 + 0.12 * math.exp(-k * 9) * math.cos(k * 25)  # spring at scene start
        bob = 10 * math.sin(t * 2 * math.pi / 1.6)
        tilt = 0.035 * math.sin(t * 2 * math.pi / 3.1)
        talking = any(a <= t <= b for a, b in spans)
        m = env[f] * 1.2 if talking else 0
        draw_toby(c, W / 2, 1210 + bob, 1.18 * pop, scenes[si].get("emotion", "happy"), m, f in blinks, tilt)
        for a, b, txt in caps:
            if a <= t < b:
                p = max(0, 1 - (t - a) * 8)
                draw_caption(c, txt, p, font); break
        c.save(); c.translate(36, 70); c.scale(wm_scale, wm_scale); c.set_source_surface(wm, 0, 0); c.paint(); c.restore()
        surf.flush()
        ff.stdin.write(bytes(surf.get_data()))
    ff.stdin.close(); ff.wait()
    os.remove(wav)
    print(f"done {out_path} {dur:.1f}s")

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])

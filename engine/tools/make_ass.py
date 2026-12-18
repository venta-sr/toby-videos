"""Turn work/caps.json (from captions.py) into burned-in subtitles work/caps.ass.
Usage:  python3 make_ass.py short    -> 1080x1920, big 2-line captions (Shorts)
        python3 make_ass.py long     -> 1920x1080, one-line captions (long video)
Also rewrites captions.srt without double quotes and (for long) on one line."""
import json, re, sys
mode = sys.argv[1] if len(sys.argv) > 1 else 'short'
if mode == 'long':
    res, style, join = (1920, 1080), 'Style: Default,Poppins,60,&H00FFFFFF,&H00FFFFFF,&H002B1536,&H80000000,-1,0,0,0,100,100,0,0,1,6,2,2,120,120,48,1', ' '
else:
    res, style, join = (1080, 1920), 'Style: Default,Poppins,88,&H00FFFFFF,&H00FFFFFF,&H002B1536,&H80000000,-1,0,0,0,100,100,0,0,1,9,3,2,60,60,340,1', r'\N'
hdr = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {res[0]}
PlayResY: {res[1]}
ScaledBorderAndShadow: yes
YCbCr Matrix: None

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
{style}

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
def t(x): h = int(x // 3600); m = int(x % 3600 // 60); s = x % 60; return f"{h}:{m:02d}:{s:05.2f}"
caps = json.load(open('work/caps.json'))
open('work/caps.ass', 'w').write(hdr + ''.join(f"Dialogue: 0,{t(a)},{t(b)},Default,,0,0,0,,{x.replace(chr(34), '').replace(chr(10), join)}\n" for a, b, x in caps))
s = open('captions.srt').read().replace('"', '')
if mode == 'long': s = re.sub(r'(--> [\d:,]+\n)([^\n]+)\n([^\n]+)\n', lambda m: m.group(1) + m.group(2) + ' ' + m.group(3) + '\n', s)
open('captions.srt', 'w').write(s)
print('wrote work/caps.ass', mode, len(caps), 'captions')

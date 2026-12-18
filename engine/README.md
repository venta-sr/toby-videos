# Toby Tales animation engine

This folder is the 2D cartoon engine behind the Toby Tales videos. It makes the Shorts (1080×1920) and the long
horizontal movies (1920×1080), for example "The $2 Shoes", "I Gave a Homeless Man My Lunch" and
"Toby's Worst Christmas Ever".

How it works: every character is a flat 2D cartoon drawn on a canvas (a "card"). Each card stands in a simple
three.js 3D set with thick ink outlines. A headless browser (Playwright) renders the video one JPEG frame at a
time. Python makes the voice, caption timing, music and sound effects. ffmpeg joins it all into the final MP4.

```
engine/
├── web/                     shared engine (copied into every build)
│   ├── engine.js            renderer, camera, lights, ink outlines, FX sprites, Card class, overlay/vignette
│   ├── chars.js             every character outfit, hat, face, pose and prop (Toby, Mom, Chad, Santa, Lily…)
│   ├── world.js             every set: classroom, Toby's street, thrift store, mansion, kitchen, hallway,
│   │                        shoe studio, school front, limo, office, tower, shelter, snowy home, inside home,
│   │                        mall + Santa's village, Chad's party, news studio; light presets
│   ├── render.mjs           frame renderer (Playwright + a tiny local web server)
│   ├── index.html           loads main.js
│   └── package.json         three 0.160.0, playwright 1.63.0
├── episodes/                one folder per video: the script plus the shot list
│   ├── ep2-billionaire-lunch/   Short example: tagged.txt (script), main.js (shots), audio.py (music + SFX)
│   └── xmas-movie/              long-video example: script.txt, tts.py (multi-voice), main.js, audio.py
└── tools/
    ├── tagtts.py            Michael voice from a tagged script (one narrator, Shorts)
    ├── phrases.py           finds when every phrase/word is spoken → work/phrases.json (+ web/ph.js)
    ├── captions.py          phrases.json → captions.srt + work/caps.json
    ├── make_ass.py          caps.json → work/caps.ass (burned-in captions, `short` or `long`)
    ├── new_episode.sh       makes build/<episode>/ with the engine + episode files
    └── get_voice_model.sh   downloads the Kokoro voice model into tools/models/
```

The watermark and logo live in `../assets/` (`toby_watermark.png`, `toby_logo.png`).

## One-time setup

```bash
sudo apt-get install -y ffmpeg fonts-dejavu       # ffmpeg + fallback font
cp ../assets/fonts/Poppins-Bold.ttf ~/.local/share/fonts/ && fc-cache -f   # caption/overlay font
pip install --break-system-packages kokoro-onnx soundfile numpy pillow
cd web && npm install && npx playwright install chromium && cd ..
tools/get_voice_model.sh                           # Kokoro v1.0 model (open source, Apache-2.0)
```

## Fixed channel rules (do not change)

- Everything in English, set in the USA, for a US audience. Never mention India.
- Main character: Toby, with the backwards red cap, orange hoodie and brown hair puffs (`toby` outfit in
  `chars.js`; `tobyelf` is his elf costume).
- Style: this 2D card cartoon style. Do not make Toby episodes in 3D.
- Voice: Kokoro `am_michael`, speed 1.12, 0.16 s gaps, tags only change speed and volume (no pitch shift).
- Watermark: `assets/toby_watermark.png`, top-left, medium size: 260 px wide at (32,110) on Shorts and
  300 px wide at (40,36) on long videos.
- Music sits at about half the voice level, sound effects at about a third.

## From script to final MP4 (a Short)

All commands run from `engine/`, except where it says to `cd` into the build folder.

**1. Write the script.** Make `episodes/<name>/tagged.txt`, one paragraph per line. A tag at the start of a
line sets the delivery: `[excited] [dramatic] [slow] [fast] [soft] [shout]`. Keep it 45–60 s: a hook in the
first line, a twist, and the ending `[excited] Follow for more of my crazy life.`

**2. Make the build folder.**
```bash
tools/new_episode.sh <name>            # → build/<name>/{web,work,voices,frames}
cd build/<name>
```

**3. Voice.**
```bash
SPEED=1.12 GAP=.16 KOKORO_DIR=../../tools/models python3 ../../tools/tagtts.py tagged.txt am_michael voices/v1.wav
```
This writes `voices/v1.wav` and `voices/v1.wav.segs.json` (the start/end of every line).

**4. Timing.**
```bash
python3 ../../tools/phrases.py voices/v1.wav      # → work/phrases.json and web/ph.js (PH, TOTAL)
```
It prints every phrase with its start/end frame (30 fps). You need these frame numbers for the shots.

**5. Shots.** Write `episodes/<name>/main.js` (copy `episodes/ep2-billionaire-lunch/main.js` as the
template) and copy it into `build/<name>/web/main.js`. Every shot is one line:
```js
D(startFrame, 'set', 'light', [camX,camY,camZ, lookX,lookY,lookZ, fov], [same at end of shot], { act: 'name', label: 'ON-SCREEN TAG' });
```
The camera glides from the first array to the second during the shot. Camera values are relative to the
set's origin (`SETS` in `world.js`). In `act()`, each `case` places the characters with
`ad({ o: 'toby', x, y, z, pose: [leftArm, rightArm, 1], face, prop, talk, walk, look, sc })`.
- faces: `neutral grin shock worry smug tired angry talk`
- arm poses: `hang hip up point pointL temple hold wave shrug cross`
- props: `phone cash shoes sandwich star envelope globe shovel bowl gift ladle mic2 …`
- `y: -.38` makes a character sit; `sc: .72` makes a small kid
- FX sprites (`L.push`): `spark dust puff tear bill snow heart note pop flame glow`
- big text and tags go in `overlay()`
To change the classroom chalkboard, call `world.setBoard('line 1', 'line 2')` at the top of main.js.

**6. Check stills before the full render.** Render one frame per shot and look at them:
```bash
cd web && node render.mjs 0 0 /tmp/check 8901 x 30,120,300,450 && cd ..
```
Fix any frame where a face is cut off, a character is hidden behind something, or text covers a face.

**7. Full render** (two processes, about 5 frames/s in total):
```bash
cd web
RESUME=1 node render.mjs 0 900 ../frames 8901 &
RESUME=1 node render.mjs 900 <TOTAL> ../frames 8902 &
wait; cd ..
```
`RESUME=1` skips frames that already exist, so a stopped render can just be started again.

**8. Music and sound effects.** Copy `episodes/ep2-billionaire-lunch/audio.py` to `work/audio.py`, change
the sound cues and mood sections to your frame numbers, then:
```bash
python3 work/audio.py                               # → work/mix_raw.wav
I=$(ffmpeg -i work/mix_raw.wav -af ebur128 -f null - 2>&1 | grep "I:" | tail -1 | awk '{print $2}')
ffmpeg -y -i work/mix_raw.wav -af "volume=$(python3 -c "print(-12.5-($I))")dB,alimiter=limit=0.891" -ar 48000 -ac 2 work/final_audio.wav
```

**9. Captions.**
```bash
python3 ../../tools/captions.py && python3 ../../tools/make_ass.py short
```

**10. Final MP4** (captions + watermark):
```bash
ffmpeg -y -framerate 30 -i frames/%05d.jpg -i work/final_audio.wav -i ../../../assets/toby_watermark.png \
  -filter_complex "[0:v]ass=work/caps.ass[v];[2:v]scale=260:-1,format=rgba,colorchannelmixer=aa=0.92[wm];[v][wm]overlay=32:110[o]" \
  -map "[o]" -map 1:a -c:v libx264 -preset veryfast -b:v 9M -maxrate 12M -bufsize 18M -pix_fmt yuv420p \
  -c:a aac -b:a 192k -shortest My_Episode_TobyTales.mp4
```
Before uploading, look at about 10 stills from the MP4.

## Long horizontal video (movie)

The flow is the same, with these differences (see `episodes/xmas-movie/`):

- **Script** `script.txt`: one line per line of dialogue, `SPEAKER|[tag] text`. A line with only `#` is a
  scene break (a longer pause). Speakers and voices are in `tts.py`: `T` Toby/narrator = `am_michael` 1.12,
  `M` Mom `af_heart`, `C` Chad `am_puck`, `D` Chad's dad `am_eric`, `S` Mr. Sterling `bm_george`,
  `N` Santa `am_santa`, `L` Lily `af_sky`, `P` Mr. Pike `am_onyx`, `B` mall manager `am_adam`,
  `R` reporter `af_nicole`, `K` kid `af_nova`. About 1,600 words ≈ 9 minutes.
- **Voice + timing:** `python3 work/tts.py` → `voices/v1.wav`, `work/lines.json` and `web/ph.js` (`LN` = start
  frame, end frame and speaker of every line). Then run `python3 ../../tools/phrases.py voices/v1.wav --no-ph`
  for the caption timing.
- **Shots** are tied to line numbers, not frames: `D(lineIndex, offsetFrames, set, light, cam0, cam1, fn, opts)`.
  Mouths move by themselves for whoever is speaking that line (`SPK` map); for Toby only on the lines in `TD`
  (the rest is narration). `{ fade: 1 }` fades through black at scene changes.
- **Render size:** run every render with `W=1920 H=1080` in front, for example
  `W=1920 H=1080 RESUME=1 node render.mjs 0 8174 ../frames 8931 &`. The movie took about 55 minutes to render.
- **Music:** `audio.py` builds the whole score from `SEC` (line index → mood: jolly, mall, montage, warm, sad,
  tense, sneaky, party, partyM, storm, sing, finale). Melodies are public domain (Jingle Bells, Silent Night,
  Deck the Halls, We Wish You a Merry Christmas). Music ducks under the voice. Normalize to −14 LUFS.
- **Captions:** `python3 ../../tools/make_ass.py long` (one line, 60 px).
- **Watermark:** `scale=300:-1 … overlay=40:36`.
- **Thumbnail:** 1280×720 from a frame with both faces visible, 3–4 big words on the side away from the faces.

## Tips

- Close-ups: Toby's face sits at about y 1.6–1.75 (an elf on the Santa platform is about 0.3 higher). If the
  head is cut off, raise the camera and look-at y, or move the camera back.
- In 16:9, a two-shot needs fov 34–40 at 4–6 m; a 9:16 Short needs the characters much closer together.
- If a shot goes black, the camera is inside something (a car, the limo, a snowbank). Move it.
- Cars, the limo and the snowbank stay hidden at y −80 until a shot places them.

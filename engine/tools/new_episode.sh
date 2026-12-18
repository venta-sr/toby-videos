#!/usr/bin/env bash
# Make a build folder for one episode:  tools/new_episode.sh <episode-folder-name>
# Creates build/<name>/{web,work,voices,frames}, copies the shared engine + the episode files into it.
set -e
cd "$(dirname "$0")/.."
NAME="$1"; [ -z "$NAME" ] && { echo "usage: tools/new_episode.sh <name>"; exit 1; }
EP="episodes/$NAME"; B="build/$NAME"
mkdir -p "$EP" "$B/web" "$B/work" "$B/voices" "$B/frames"
cp web/*.js web/*.mjs web/index.html "$B/web/"
[ -d web/node_modules ] && ln -sfn "$(pwd)/web/node_modules" "$B/web/node_modules"
[ -f "$EP/main.js" ] && cp "$EP/main.js" "$B/web/main.js"
for f in tagged.txt script.txt audio.py tts.py; do [ -f "$EP/$f" ] && cp "$EP/$f" "$B/"; done
[ -f "$B/audio.py" ] && mkdir -p "$B/work" && mv "$B/audio.py" "$B/work/audio.py"
[ -f "$B/tts.py" ] && mv "$B/tts.py" "$B/work/tts.py"
echo "ready: $B"

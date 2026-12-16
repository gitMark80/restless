#!/bin/bash
# Builds the web copies of each audiobook's retail sample and square cover.
#
#   scripts/audiobook-assets.sh <audiobooks output folder> <ffmpeg>
#
# Reads <folder>/<audiobook folder>/RetailSample.mp3 and *AudiobookCover2400.jpg
# and writes public/audio/samples/<book id>.mp3 and public/covers/audio/<book id>.webp.
# The book ids match src/books.js. Add a line to the list when a new audiobook is ready.
set -e
SRC="$1"
FFMPEG="${2:-ffmpeg}"
ROOT="$(dirname "$0")/.."
mkdir -p "$ROOT/public/audio/samples" "$ROOT/public/covers/audio"

while read -r dir id; do
  [ -z "$dir" ] && continue
  "$FFMPEG" -nostdin -loglevel error -y -i "$SRC/$dir/RetailSample.mp3" \
    -map 0:a -map_metadata -1 -ac 1 -ar 44100 -b:a 64k "$ROOT/public/audio/samples/$id.mp3"
  for cover in "$SRC/$dir"/*AudiobookCover2400.jpg; do
    "$FFMPEG" -nostdin -loglevel error -y -i "$cover" -vf scale=480:480 -quality 80 "$ROOT/public/covers/audio/$id.webp"
  done
  echo "ok $id"
done <<'EOF'
why-good-protestants-become-catholic-john protestants
why-do-catholics-confess-to-a-priest confess-priest
i-was-raised-catholic raised-catholic
online-mass-doesnt-count online-mass
the-point the-point
what-jesus-taught-us jesus-taught
the-goal the-goal
hate-the-sin-love-the-sinner hate-sin
i-thought-that-was-idolatry idolatry
the-sinner-in-the-mirror sinner-mirror
seven-sins-seven-virtues seven-sins-seven-virtues
is-that-what-jesus-meant is-that-what-jesus-meant
EOF

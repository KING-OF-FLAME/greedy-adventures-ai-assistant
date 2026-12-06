#!/usr/bin/env bash
# Builds docs/demo/demo.mp4 from the screen recording and the ElevenLabs voiceover.
#   scripts/demo/make-video.sh <raw.webm from record.mjs> <voiceover.mp3>
# Each voiceover sentence group is cut at its word timings and placed where its
# step happens on screen; captions come from docs/demo/captions.ass.
set -euo pipefail
RAW=$1; VO=$2; OUT=${3:-docs/demo/demo.mp4}
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$RAW")
# audio_start audio_end video_at (seconds)
SEGS="0 8.10 1.0
8.12 16.06 11.0
16.08 23.96 24.0
23.98 31.90 34.0
31.92 36.02 44.6
36.03 43.04 52.6"
F=""; M=""; i=0
while read -r a b v; do
  d=$(awk "BEGIN{print int($v*1000)}"); fo=$(awk "BEGIN{print $b-$a-0.04}")
  F="$F[1:a]atrim=$a:$b,asetpts=PTS-STARTPTS,afade=t=in:d=0.03,afade=t=out:st=$fo:d=0.04,adelay=$d|$d[s$i];"
  M="$M[s$i]"; i=$((i+1))
done <<< "$SEGS"
F="$F${M}amix=inputs=$i:normalize=0,apad=whole_dur=$DUR[aout];[0:v]ass=docs/demo/captions.ass,fade=t=out:st=62:d=1[vout]"
ffmpeg -loglevel error -y -i "$RAW" -i "$VO" -filter_complex "$F" -map "[vout]" -map "[aout]" -t "$DUR" \
  -c:v libx264 -preset slow -crf 22 -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart "$OUT"
echo "wrote $OUT"

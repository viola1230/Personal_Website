#!/usr/bin/env bash
set -euo pipefail

# Optimize local portfolio media for upload to Cloudflare R2 / Vercel Blob CDN.
# Outputs compressed files into .cdn-staging/ (gitignored) without mutating public/portfolio/.

SRC_DIR="${1:-public/portfolio}"
OUT_DIR="${2:-.cdn-staging}"

if ! command -v ffmpeg >/dev/null 2>&1; then
  echo "Error: ffmpeg is required but not installed." >&2
  exit 1
fi

mkdir -p "$OUT_DIR"

echo "==> Optimizing videos in $SRC_DIR -> $OUT_DIR"
for file in "$SRC_DIR"/*.mp4; do
  [ -e "$file" ] || continue
  base="$(basename "$file")"
  case "$base" in
    *-loop.mp4)
      echo "  [loop] $base"
      ffmpeg -y -loglevel error -i "$file" \
        -an -vf "scale='min(720,iw)':-2" \
        -c:v libx264 -preset slow -crf 30 -pix_fmt yuv420p \
        -movflags +faststart \
        "$OUT_DIR/$base"
      ;;
    *)
      echo "  [full] $base"
      ffmpeg -y -loglevel error -i "$file" \
        -vf "scale='min(1280,iw)':-2" \
        -c:v libx264 -preset slow -crf 26 -pix_fmt yuv420p \
        -c:a aac -b:a 96k \
        -movflags +faststart \
        "$OUT_DIR/$base"
      ;;
  esac
done

# Ensure before-loop.mp4 exists for the Aurora dots V1 preview
if [ -f "$SRC_DIR/before.mp4" ] && [ ! -f "$OUT_DIR/before-loop.mp4" ]; then
  echo "  [gen-loop] before-loop.mp4"
  ffmpeg -y -loglevel error -i "$SRC_DIR/before.mp4" \
    -t 6 -an -vf "scale='min(720,iw)':-2" \
    -c:v libx264 -preset slow -crf 30 -pix_fmt yuv420p \
    -movflags +faststart \
    "$OUT_DIR/before-loop.mp4"
fi

echo "==> Copying static images in $SRC_DIR -> $OUT_DIR"
for img in "$SRC_DIR"/*.jpg "$SRC_DIR"/*.jpeg "$SRC_DIR"/*.png "$SRC_DIR"/*.webp; do
  [ -e "$img" ] || continue
  cp -f "$img" "$OUT_DIR/$(basename "$img")"
done

echo "==> Done. Staged size:"
du -sh "$OUT_DIR"

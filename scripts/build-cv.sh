#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
CV_SOURCE="$ROOT_DIR/cv/soonho_kim_cv.tex"
BUILD_DIR="$ROOT_DIR/cv/build"
OUTPUT_DIR="$ROOT_DIR/assets/cv"
OUTPUT_NAME="soonho_kim_cv.pdf"

if ! command -v latexmk >/dev/null 2>&1; then
  echo "Error: latexmk is required to build the CV PDF." >&2
  echo "Install a TeX distribution, then rerun: scripts/build-cv.sh" >&2
  exit 1
fi

mkdir -p "$BUILD_DIR" "$OUTPUT_DIR"
latexmk -pdf -interaction=nonstopmode -halt-on-error -outdir="$BUILD_DIR" "$CV_SOURCE"
cp "$BUILD_DIR/soonho_kim_cv.pdf" "$OUTPUT_DIR/$OUTPUT_NAME"

echo "Updated $OUTPUT_DIR/$OUTPUT_NAME"

#!/usr/bin/env bash
# Installs everything the pipeline needs. Safe to run again.
set -euo pipefail
cd "$(dirname "$0")/.."
[ -d node_modules ] || npm ci
[ -x .venv/bin/python ] || python3 -m venv .venv
.venv/bin/python -c 'import kokoro_onnx, soundfile, numpy, pocketsphinx' 2>/dev/null || .venv/bin/pip install -q kokoro-onnx soundfile numpy pocketsphinx
if [ ! -f "$HOME/.cache/hyperframes/tts/models/kokoro-v1.0.onnx" ]; then
  # HyperFrames downloads the voice model on first use.
  PATH="$PWD/.venv/bin:$PATH" npx hyperframes tts "Ready." --voice bm_george -o /tmp/voice-check.wav
fi
echo "Setup complete."

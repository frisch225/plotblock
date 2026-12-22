#!/bin/bash
# Richtet eine frische Umgebung ein. Mehrfach ausfuehrbar.
set -e; cd "$(dirname "$0")"
[ -d node_modules/three ] || npm i --no-audit --no-fund three@0.170.0 >/dev/null
python3 -c "import soundfile,scipy,playwright" 2>/dev/null || pip install --break-system-packages -q soundfile scipy playwright
if [ ! -x .stimme/bin/python ] || ! .stimme/bin/python -c "import chatterbox,sherpa_onnx" 2>/dev/null; then
  python3 -m venv .stimme; .stimme/bin/pip install -q chatterbox-tts==0.1.7 "setuptools<81" sherpa-onnx soundfile scipy --extra-index-url https://download.pytorch.org/whl/cpu
fi
W=.modelle/sherpa-onnx-whisper-small
if [ ! -f $W/.fertig ]; then
  rm -rf .modelle; mkdir -p .modelle
  curl -sSL --retry 5 --retry-all-errors -C - -o .modelle/w.tar.bz2 https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-whisper-small.tar.bz2
  tar xjf .modelle/w.tar.bz2 -C .modelle && rm .modelle/w.tar.bz2 && touch $W/.fertig
fi
echo "Setup fertig"

#!/bin/sh
# what "By computer" in the voice recorder needs: sh voice/setup.sh [folder]. A Mac with Apple Silicon, about 4 GB in .tools/voice of the main folder. Nothing in it is ever published
# with "check" as the second word also the recogniser for life/voices/check.py (1.6 GB more)
set -e
[ "$(uname -sm)" = "Darwin arm64" ] || { echo "only for a Mac with Apple Silicon"; exit 1; }
HERE=$(cd "$(dirname "$0")" && pwd); T=${1:-$(dirname "$(git -C "$HERE" rev-parse --path-format=absolute --git-common-dir)")/.tools/voice}
mkdir -p "$T"; cd "$T"; export UV_PYTHON_INSTALL_DIR="$T/py" UV_CACHE_DIR="$T/uv" HF_HOME="$T/hf"
[ -x boot/bin/uv ] || { python3 -m venv boot; boot/bin/pip install -q uv; }
[ -x env/bin/python ] || boot/bin/uv venv -q --python 3.12 env
boot/bin/uv pip install -q --python env/bin/python "mlx-audio==0.6.13" "faster-whisper==1.2.1" scipy soundfile lameenc
rm -rf uv
env/bin/python - "$2" <<'P'
import sys
from huggingface_hub import snapshot_download as d
d('mlx-community/Qwen3-TTS-12Hz-1.7B-VoiceDesign-8bit')
if sys.argv[1]=='check':d('gcoli/whisper-large-v3-turbo-swiss-german-mit',allow_patterns=['ct2/*'])
P
echo "ready: $T"

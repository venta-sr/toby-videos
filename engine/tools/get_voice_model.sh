#!/usr/bin/env bash
# Downloads the open-source Kokoro voice model (Apache-2.0) into tools/models/
set -e
cd "$(dirname "$0")"; mkdir -p models
base=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0
for f in kokoro-v1.0.onnx voices-v1.0.bin; do [ -f models/$f ] || curl -L -o models/$f $base/$f; done
ls -la models

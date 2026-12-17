# AI Lie Detector

A one-screen, phone-first lie detector that reads a face in a video clip. Built for entertainment: facial cues cannot prove that someone is lying.

## Live site

https://jpd-coder.github.io/AI-Lie-Detector/ — open it in Safari or Chrome and tap LIVE to read a face in real time.

## What it does

- **Live mode:** real-time reading from the back camera, spoken words shown in the lip reader row, and a LIGHT toggle where the browser allows it.

- **Face mapping:** green dot mesh over the face with corner brackets and a LYING / UNSURE / TRUTH tag.
- **Raw index (0–100):** live score with a verdict: Truth, Leans Truth, Unsure, Leans Lie, Lie. Color runs from dark red at 0 (not lying) through yellow at 50 to bright green at 100 (lying).
- **Lie/truth trace:** the index over the whole clip; tap to jump to a moment.
- **Microexpressions:** flags expression flashes under half a second (brow, eyelid, nose, lip).
- **Telemetry:** blink rate, gaze breaks with a gaze reticle, head movement, clip average and peak.
- **Lip reader:** magnified mouth view, current mouth shape (AH, EE, EH, OH, OO, MBP, FV), speech rate and lip press.
- **Spoken words:** shown in the lip reader row, from the live microphone or transcribed from a clip's audio.
- **Answers:** Mark and Lock an answer to score it on its own, with its spoken words.

Everything runs on the device. No video or audio is uploaded.

## Run it

The page needs to be served over HTTP (it loads a web worker and model files), not opened as a file.

```
python3 -m http.server 8000
```

Then open http://localhost:8000. LIVE starts the camera; LOAD records or picks a saved clip.

## How the score works

The first second of tracking sets the face's resting state. The index rises with brief expression flashes, unusual blink rates, looks away and head movement, and settles back toward the truth side when the face is calm and steady.

## Files

| Path | What it is |
| --- | --- |
| `index.html` | The whole app: layout, scoring and drawing |
| `vision_bundle.js`, `wasm/` | MediaPipe Tasks Vision runtime |
| `face_model_b64.txt` | MediaPipe Face Landmarker model, base64 encoded |
| `asr_worker.js`, `transformers.min.js`, `ort/` | Speech-to-text worker (Transformers.js + ONNX Runtime Web) |
| `models/`, `asr/` | Whisper tiny (quantized) config and weights, weights base64 encoded in parts |

## Third-party components

- MediaPipe Tasks Vision 0.10.14 and Face Landmarker model: Apache License 2.0, Google
- Transformers.js 2.17.2: Apache License 2.0, Hugging Face
- ONNX Runtime Web: MIT License, Microsoft
- Whisper tiny weights (Xenova ONNX export): MIT License, OpenAI

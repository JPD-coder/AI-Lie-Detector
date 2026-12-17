/* Speech-to-text worker: Whisper tiny, run fully in the browser. Model weights ship as base64 text parts. */
import { pipeline, env } from './transformers.min.js';

const MODEL_PARTS = {"encoder_model_quantized.onnx": {"size": 10124910, "parts": ["asr/enc_0.txt", "asr/enc_1.txt"]}, "decoder_model_merged_quantized.onnx": {"size": 30727765, "parts": ["asr/dec_0.txt", "asr/dec_1.txt", "asr/dec_2.txt", "asr/dec_3.txt"]}};
const here = p => new URL(p, self.location).href;
const total = Object.values(MODEL_PARTS).reduce((n, m) => n + m.size, 0);
let got = 0;
const weights = {};
async function loadWeights(name){
  if (weights[name]) return weights[name];
  const m = MODEL_PARTS[name], out = new Uint8Array(m.size);
  let off = 0;
  for (const part of m.parts) {
    const r = await fetch(here('./' + part));
    if (!r.ok) throw new Error('model part ' + part + ' ' + r.status);
    const bin = atob((await r.text()).trim());
    for (let i = 0; i < bin.length; i++) out[off + i] = bin.charCodeAt(i);
    off += bin.length; got += bin.length;
    self.postMessage({ type: 'progress', pct: Math.round(got / total * 100) });
  }
  return (weights[name] = out);
}
env.allowRemoteModels = false; env.allowLocalModels = true;
env.localModelPath = here('./models/');
env.useBrowserCache = false; env.useCustomCache = true;
env.customCache = {
  async match(key){
    const name = String(key).split('/').pop();
    if (!MODEL_PARTS[name]) return undefined;
    const buf = await loadWeights(name);
    return new Response(buf, { headers: { 'content-length': String(buf.length) } });
  },
  async put(){}
};
env.backends.onnx.wasm.wasmPaths = here('./ort/');
env.backends.onnx.wasm.numThreads = 1;

let asr = null;
self.onmessage = async e => {
  const { id, audio } = e.data;
  try {
    if (!asr) asr = pipeline('automatic-speech-recognition', 'Xenova/whisper-tiny', { quantized: true });
    const run = await asr;
    self.postMessage({ type: 'stage', id, stage: 'transcribing' });
    const out = await run(audio, { chunk_length_s: 30, stride_length_s: 5, return_timestamps: true, language: 'english', task: 'transcribe' });
    self.postMessage({ type: 'done', id, text: out.text, chunks: out.chunks || [] });
  } catch (err) {
    asr = null;
    self.postMessage({ type: 'error', id, message: String(err && err.message || err) });
  }
};

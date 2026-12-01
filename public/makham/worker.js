import * as ort from "./lib/ort-browser.min.js";
import { G2P } from "./g2p.js";

const MAX_PHONEMES = 510;
const assetUrl = (name) => new URL(name, import.meta.url).href;

ort.env.wasm.numThreads = 1;
ort.env.wasm.wasmPaths = {
  mjs: assetUrl("./lib/ort-wasm-simd-threaded.js"),
  wasm: assetUrl("./lib/ort-wasm-simd-threaded.wasm"),
};

async function fetchAsset(name) {
  const response = await fetch(assetUrl(name));
  if (!response.ok) throw new Error("Could not load MakHamTTS asset: " + name);
  return response;
}

let engine;
function getEngine() {
  if (!engine) {
    engine = Promise.all([
      fetchAsset("config.json").then((response) => response.json()),
      fetchAsset("dict.json").then((response) => response.json()),
      fetchAsset("paradee_thai_int8.onnx").then((response) => response.arrayBuffer()),
    ]).then(async ([config, dictionary, model]) => ({
      vocab: config.vocab,
      sampleRate: config.sample_rate,
      g2p: new G2P(dictionary),
      session: await ort.InferenceSession.create(model, { executionProviders: ["wasm"] }),
    })).catch((error) => {
      engine = undefined;
      throw error;
    });
  }
  return engine;
}

function* phonemeChunks(text, g2p) {
  for (const sentence of text.split(/(?<=[.!?…])\s+|\n+/)) {
    let phonemes = g2p.convert(sentence);
    while (phonemes.length > MAX_PHONEMES) {
      const boundary = phonemes.lastIndexOf(" ", MAX_PHONEMES);
      const end = boundary > 0 ? boundary : MAX_PHONEMES;
      yield phonemes.slice(0, end);
      phonemes = phonemes.slice(end).trimStart();
    }
    if (phonemes) yield phonemes;
  }
}

function encodeWav(parts, sampleRate) {
  const sampleCount = parts.reduce((total, samples) => total + samples.length, 0);
  if (!sampleCount) throw new Error("MakHamTTS produced no speech");
  const data = new ArrayBuffer(44 + sampleCount * 2);
  const view = new DataView(data);
  const bytes = new Uint8Array(data);
  bytes.set([82, 73, 70, 70], 0); // RIFF
  bytes.set([87, 65, 86, 69, 102, 109, 116, 32], 8); // WAVEfmt
  bytes.set([100, 97, 116, 97], 36); // data
  view.setUint32(4, data.byteLength - 8, true);
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  view.setUint32(40, sampleCount * 2, true);

  let offset = 44;
  for (const samples of parts) {
    for (const sample of samples) {
      const pcm = Math.max(-1, Math.min(1, sample));
      view.setInt16(offset, pcm < 0 ? pcm * 32768 : pcm * 32767, true);
      offset += 2;
    }
  }
  return data;
}

async function synthesize(text) {
  const { session, g2p, vocab, sampleRate } = await getEngine();
  const audio = [];
  for (const phonemes of phonemeChunks(text, g2p)) {
    const ids = [0n];
    for (const phoneme of phonemes) {
      if (Object.hasOwn(vocab, phoneme)) ids.push(BigInt(vocab[phoneme]));
    }
    if (ids.length === 1) continue;
    ids.push(0n);
    const input = new ort.Tensor("int64", BigInt64Array.from(ids), [1, ids.length]);
    const speed = new ort.Tensor("float32", Float32Array.of(1), [1]);
    const result = await session.run({ input_ids: input, speed });
    audio.push(result[session.outputNames[0]].data);
  }
  return encodeWav(audio, sampleRate);
}

self.addEventListener("message", async ({ data }) => {
  try {
    if (typeof data !== "string" || !data.trim()) throw new Error("Missing Thai speech text");
    const wav = await synthesize(data);
    self.postMessage({ wav }, [wav]);
  } catch (error) {
    self.postMessage({ error: String(error) });
  }
});


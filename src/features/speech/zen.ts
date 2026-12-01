import { buildUrl } from "@/utils/buildUrl";

type ZenVoice = "marine" | "kikka";
export type JapaneseVoice = ZenVoice | "windows";

export function readJapaneseVoice(value: unknown): JapaneseVoice {
  return value === "kikka" || value === "windows" ? value : "marine";
}

type ZenEngine = {
  speakStream(text: string): AsyncIterable<{ pcm: Float32Array; sampleRate: number }>;
  destroy(): void;
};
type ZenModule = {
  ZenTts: { load(options: { model: string; modelsUrl: string; cpuWasmUrl: string; backend: "cpu" }): Promise<ZenEngine> };
  ztmUrl(voice: ZenVoice): string;
  wavBlob(pcm: Float32Array, sampleRate: number): Blob;
};

const upstream = "https://raw.githubusercontent.com/zenryokukikai/zen-tts/16b12ff6a3eec71ab0bcc7054b5901f5ff3b25cc";
let active: { voice: ZenVoice; engine: ZenEngine } | undefined;

export async function* synthesizeJapanese(text: string, voice: ZenVoice): AsyncGenerator<ArrayBuffer> {
  const url = buildUrl("/zen-tts/index.js");
  const runtime: ZenModule = await import(/* webpackIgnore: true */ url);
  if (active?.voice !== voice) {
    active?.engine.destroy();
    active = undefined;
    const engine = await runtime.ZenTts.load({
      model: runtime.ztmUrl(voice),
      modelsUrl: upstream + "/models",
      cpuWasmUrl: upstream + "/cpu/tts-cpu.wasm",
      backend: "cpu",
    });
    active = { voice, engine };
  }

  try {
    for await (const { pcm, sampleRate } of active.engine.speakStream(text)) {
      if (pcm.length) yield await runtime.wavBlob(pcm, sampleRate).arrayBuffer();
    }
  } catch (error) {
    active.engine.destroy();
    active = undefined;
    throw error;
  }
}


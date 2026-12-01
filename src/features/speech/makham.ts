import { buildUrl } from "@/utils/buildUrl";

let thaiWorker: Worker | undefined;

export function synthesizeThai(text: string): Promise<ArrayBuffer> {
  const worker = thaiWorker ??= new Worker(buildUrl("/makham/worker.js"), { type: "module" });
  return new Promise((resolve, reject) => {
    const cleanup = () => {
      worker.onmessage = null;
      worker.onerror = null;
      worker.onmessageerror = null;
    };
    const fail = (error: Error) => {
      cleanup();
      worker.terminate();
      thaiWorker = undefined;
      reject(error);
    };
    worker.onmessage = ({ data }: MessageEvent<{ wav?: ArrayBuffer; error?: string }>) => {
      cleanup();
      if (data.wav instanceof ArrayBuffer) resolve(data.wav);
      else reject(new Error(data.error ?? "MakHamTTS did not return audio"));
    };
    worker.onerror = (event) => fail(new Error(event.message || "Could not start MakHamTTS"));
    worker.onmessageerror = () => fail(new Error("Could not receive MakHamTTS audio"));
    try {
      worker.postMessage(text);
    } catch (error) {
      fail(error instanceof Error ? error : new Error(String(error)));
    }
  });
}


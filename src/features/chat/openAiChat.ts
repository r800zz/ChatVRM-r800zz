import type { TranslationKey } from "../i18n/messages";
import type { Message } from "../messages/messages";
import { fitPrompt } from "./promptLimit";

export class ChatRequestError extends Error {
  constructor(public translationKey: TranslationKey, public status?: number) {
    super(translationKey);
  }
}

export const DEFAULT_AI_BASE_URL = "http://127.0.0.1:8080/v1";

export function resolveApiBaseUrl(value: unknown): string {
  const url = typeof value === "string" ? value.trim() : "";
  if (!/^https?:\/\//i.test(url)) return DEFAULT_AI_BASE_URL;
  try {
    const parsed = new URL(url);
    return parsed.username || parsed.password ? DEFAULT_AI_BASE_URL : url;
  } catch {
    return DEFAULT_AI_BASE_URL;
  }
}

export type ChatConnection = {
  baseUrl: string;
  model: string;
  apiKey: string;
};

export async function* getChatResponseStream(
  messages: Message[],
  { baseUrl, model, apiKey }: ChatConnection,
  maxPrompt?: number
) {
  const resolvedBaseUrl = resolveApiBaseUrl(baseUrl);
  const endpoint = new URL(resolvedBaseUrl);

  endpoint.hash = "";
  const path = endpoint.pathname.replace(/\/+$/, "");
  endpoint.pathname = path.endsWith("/chat/completions")
    ? path
    : path + "/chat/completions";

  const prompt = maxPrompt === undefined ? messages : fitPrompt(messages, maxPrompt);
  if (!prompt) throw new ChatRequestError("promptTooLong");

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (apiKey.trim() && resolvedBaseUrl === baseUrl.trim()) {
    headers.Authorization = "Bearer " + apiKey.trim();
  }

  const response = await fetch(endpoint, {
    method: "POST",
    headers,
    body: JSON.stringify({ model: model.trim() || undefined, messages: prompt, stream: true }),
  }).catch(() => {
    throw new ChatRequestError("connectionFailed");
  });
  if (!response.ok) {
    throw new ChatRequestError("httpError", response.status);
  }
  if (!response.body) {
    throw new ChatRequestError("emptyReply");
  }

  if (response.headers.get("content-type")?.includes("application/json")) {
    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;
    if (typeof content === "string") yield content;
    return;
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let pending = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      pending += done ? decoder.decode() + "\n" : decoder.decode(value, { stream: true });
      const lines = pending.split("\n");
      pending = lines.pop() ?? "";
      for (const line of lines) {
        if (!line.startsWith("data:")) continue;
        const data = line.slice(5).trim();
        if (data === "[DONE]") return;
        if (!data) continue;
        const chunk = JSON.parse(data);
        if (chunk.error) throw new ChatRequestError("responseFailed");
        const content = chunk.choices?.[0]?.delta?.content;
        if (typeof content === "string") yield content;
      }
      if (done) return;
    }
  } finally {
    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}

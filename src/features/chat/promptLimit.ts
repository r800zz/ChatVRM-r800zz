import type { Message } from "../messages/messages";

export type PromptLimit = { enabled: boolean; tokens: number };

export const MIN_PROMPT_TOKENS = 128;
export const MAX_PROMPT_TOKENS = 8192;
export const PROMPT_TOKEN_STEP = 32;
export const DEFAULT_PROMPT_LIMIT: PromptLimit = { enabled: false, tokens: 384 };

export function fitPrompt(messages: Message[], limit: number): Message[] | undefined {
  const encoder = new TextEncoder();
  // Remote APIs can use different tokenizers and chat templates.
  const costs = messages.map(({ content }) => Math.ceil(encoder.encode(content).length / 2) + 6);
  const replyPrefixTokens = 4;
  if (costs.reduce((total, cost) => total + cost, replyPrefixTokens) <= limit) return messages;

  const last = messages.length - 1;
  let used = replyPrefixTokens + costs[last];
  for (let i = 0; i < last; i++) {
    if (messages[i].role === "system") used += costs[i];
  }
  if (used > limit) return undefined;

  let first = last;
  let turnCost = 0;
  for (let i = last - 1; i >= 0; i--) {
    const { role } = messages[i];
    if (role === "system") continue;
    turnCost += costs[i];
    if (role === "user") {
      if (used + turnCost > limit) break;
      used += turnCost;
      first = i;
      turnCost = 0;
    }
  }
  return messages.filter(({ role }, index) => role === "system" || index >= first);
}

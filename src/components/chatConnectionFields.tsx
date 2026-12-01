import { useState } from "react";
import { TextButton } from "./textButton";
import { useLanguage } from "@/features/i18n/language";
import { DEFAULT_AI_BASE_URL, resolveApiBaseUrl } from "@/features/chat/openAiChat";
import type { ChatConnection } from "@/features/chat/openAiChat";
import { MAX_PROMPT_TOKENS, MIN_PROMPT_TOKENS, PROMPT_TOKEN_STEP } from "@/features/chat/promptLimit";
import type { PromptLimit } from "@/features/chat/promptLimit";

const aiPresets = [
  { label: "ChatR800ZZ", value: "r800zz" },
  { label: "OpenAI(gpt-4.1-mini)", value: "gpt-4.1-mini" },
];

export type ChatConnectionProps = {
  connection: ChatConnection;
  onChangeConnection: (connection: ChatConnection) => void;
  promptLimit: PromptLimit;
  onChangePromptLimit: (limit: PromptLimit) => void;
};

export function ChatConnectionFields({
  connection,
  onChangeConnection,
  promptLimit,
  onChangePromptLimit,
}: ChatConnectionProps) {
  const inputClass = "my-4 px-16 py-8 w-full bg-surface3 hover:bg-surface3-hover rounded-4";
  const { text } = useLanguage();
  const [draftUrl, setDraftUrl] = useState<string>();
  const urlPresets = [
    { label: "ChatR800ZZ Local", value: DEFAULT_AI_BASE_URL },
    { label: text.lanExample, value: "http://192.168.1.1:8080/v1" },
    { label: "OpenAI", value: "https://api.openai.com/v1" },
  ];

  const commitBaseUrl = (value: string) => {
    setDraftUrl(undefined);
    const baseUrl = resolveApiBaseUrl(value);
    if (baseUrl === connection.baseUrl) return;
    const sameOrigin = new URL(baseUrl).origin === new URL(connection.baseUrl).origin;
    onChangeConnection({ ...connection, baseUrl, apiKey: sameOrigin ? connection.apiKey : "" });
  };
  return (
    <div className="my-24">
      <label className="block my-8">
        {text.baseUrl}
        <input
          className={inputClass}
          type="url"
          placeholder={DEFAULT_AI_BASE_URL}
          value={draftUrl ?? connection.baseUrl}
          onChange={(event) => setDraftUrl(event.target.value)}
          onBlur={(event) => commitBaseUrl(event.currentTarget.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.nativeEvent.isComposing) {
              event.preventDefault();
              event.currentTarget.blur();
            }
          }}
        />
      </label>
      <div className="flex flex-wrap gap-8">
        {urlPresets.map(({ label, value }) => (
          <TextButton key={value} type="button" onClick={() => commitBaseUrl(value)}>
            {label}
          </TextButton>
        ))}
      </div>
      <label className="block my-8">
        {text.model}
        <input
          className={inputClass}
          value={connection.model}
          onChange={(event) =>
            onChangeConnection({ ...connection, model: event.target.value })
          }
        />
      </label>
      <div className="flex flex-wrap gap-8">
        {aiPresets.map(({ label, value }) => (
          <TextButton
            key={value}
            type="button"
            onClick={() => onChangeConnection({ ...connection, model: value })}
          >
            {label}
          </TextButton>
        ))}
      </div>
      <label className="block my-8">
        {text.apiKey}
        <input
          className={inputClass}
          type="password"
          autoComplete="off"
          value={connection.apiKey}
          onChange={(event) =>
            onChangeConnection({ ...connection, apiKey: event.target.value })
          }
        />
      </label>
      <p>{text.direct}</p>
      <div className="my-16">
        <label className="flex cursor-pointer items-center gap-8">
          <input
            type="checkbox"
            checked={promptLimit.enabled}
            onChange={(event) =>
              onChangePromptLimit({ ...promptLimit, enabled: event.target.checked })
            }
          />
          {text.enablePromptLimit}
        </label>
        <label className="my-8 block">
          {text.promptLimit} <output>{promptLimit.tokens}</output>
          <input
            className="mt-4 block w-full"
            type="range"
            min={MIN_PROMPT_TOKENS}
            max={MAX_PROMPT_TOKENS}
            step={PROMPT_TOKEN_STEP}
            value={promptLimit.tokens}
            disabled={!promptLimit.enabled}
            onChange={(event) =>
              onChangePromptLimit({ ...promptLimit, tokens: event.target.valueAsNumber })
            }
          />
        </label>
      </div>
    </div>
  );
}

import { LanguageSelector } from "./languageSelector";
import { useLanguage } from "@/features/i18n/language";
import { ChatConnectionFields, ChatConnectionProps } from "./chatConnectionFields";
import React from "react";
import { IconButton } from "./iconButton";
import { TextButton } from "./textButton";
import { ProjectLinks } from "./projectLinks";
import { Message } from "@/features/messages/messages";
import { SpeechLanguageSelector } from "./speechLanguageSelector";
import type { SpeechLanguageProps } from "./speechLanguageSelector";
type Props = ChatConnectionProps & SpeechLanguageProps & {
  systemPrompt: string;
  chatLog: Message[];
  onClickClose: () => void;
  onChangeSystemPrompt: (event: React.ChangeEvent<HTMLTextAreaElement>) => void;
  onChangeChatLog: (index: number, text: string) => void;
  onClickOpenVrmFile: () => void;
  onClickResetChatLog: () => void;
  onClickResetSystemPrompt: () => void;
};
export const Settings = ({
  chatLog,
  systemPrompt,
  onClickClose,
  onChangeSystemPrompt,
  onChangeChatLog,
  onClickOpenVrmFile,
  onClickResetChatLog,
  onClickResetSystemPrompt,
  connection,
  onChangeConnection,
  promptLimit,
  onChangePromptLimit,
  speechMuted,
  onChangeSpeechMuted,
  speechLanguage,
  onChangeSpeechLanguage,
  japaneseVoice,
  onChangeJapaneseVoice,
}: Props) => {
  const { text } = useLanguage();
  return (
    <div className="absolute z-40 w-full h-full bg-white/80 backdrop-blur ">
      <div className="absolute m-24">
        <IconButton
          iconName="24/Close"
          aria-label={text.close}
          isProcessing={false}
          onClick={onClickClose}
        ></IconButton>
      </div>
      <div className="max-h-full overflow-auto">
        <div className="text-text1 max-w-3xl mx-auto px-24 py-64 ">
          <div className="my-24 typography-32 font-bold">{text.settings}</div>
          <ProjectLinks />
          <LanguageSelector />
          <SpeechLanguageSelector
            speechMuted={speechMuted}
            onChangeSpeechMuted={onChangeSpeechMuted}
            speechLanguage={speechLanguage}
            onChangeSpeechLanguage={onChangeSpeechLanguage}
            japaneseVoice={japaneseVoice}
            onChangeJapaneseVoice={onChangeJapaneseVoice}
          />
          <ChatConnectionFields
            connection={connection}
            onChangeConnection={onChangeConnection}
            promptLimit={promptLimit}
            onChangePromptLimit={onChangePromptLimit}
          />
          <div className="my-40">
            <div className="my-16 typography-20 font-bold">
              {text.avatar}
            </div>
            <div className="my-8">
              <TextButton onClick={onClickOpenVrmFile}>{text.openVrm}</TextButton>
            </div>
          </div>
          <div className="my-40">
            <div className="my-8">
              <div className="my-16 typography-20 font-bold">
                {text.prompt}
              </div>
              <TextButton onClick={onClickResetSystemPrompt}>
                {text.resetPrompt}
              </TextButton>
            </div>

            <textarea
              aria-label={text.prompt}
              value={systemPrompt}
              onChange={onChangeSystemPrompt}
              className="px-16 py-8  bg-surface1 hover:bg-surface1-hover h-168 rounded-8 w-full"
            ></textarea>
          </div>
          {chatLog.length > 0 && (
            <div className="my-40">
              <div className="my-8 grid-cols-2">
                <div className="my-16 typography-20 font-bold">{text.history}</div>
                <TextButton onClick={onClickResetChatLog}>
                  {text.resetHistory}
                </TextButton>
              </div>
              <div className="my-8">
                {chatLog.map((value, index) => {
                  return (
                    <div
                      key={index}
                      className="my-8 grid grid-flow-col  grid-cols-[min-content_1fr] gap-x-fixed"
                    >
                      <div className="w-[64px] py-8">
                        {value.role === "assistant" ? text.character : text.you}
                      </div>
                      <input
                        key={index}
                        className="bg-surface1 hover:bg-surface1-hover rounded-8 w-full px-16 py-8"
                        type="text"
                        value={value.content}
                        onChange={(event) => {
                          onChangeChatLog(index, event.target.value);
                        }}
                      ></input>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

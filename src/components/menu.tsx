import { useLanguage } from "@/features/i18n/language";
import type { ChatConnectionProps } from "./chatConnectionFields";
import { IconButton } from "./iconButton";
import { Message } from "@/features/messages/messages";
import { ChatLog } from "./chatLog";
import React, { useCallback, useContext, useRef, useState } from "react";
import { Settings } from "./settings";
import { ViewerContext } from "@/features/vrmViewer/viewerContext";
import { AssistantText } from "./assistantText";
import type { SpeechLanguageProps } from "./speechLanguageSelector";

type Props = ChatConnectionProps & SpeechLanguageProps & {
  systemPrompt: string;
  chatLog: Message[];
  assistantMessage: string;
  isChatError: boolean;
  onChangeSystemPrompt: (systemPrompt: string) => void;
  onChangeChatLog: (index: number, text: string) => void;
  handleClickResetChatLog: () => void;
  handleClickResetSystemPrompt: () => void;
};
export const Menu = ({
  systemPrompt,
  chatLog,
  assistantMessage,
  isChatError,
  onChangeSystemPrompt,
  onChangeChatLog,
  handleClickResetChatLog,
  handleClickResetSystemPrompt,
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
  const [showSettings, setShowSettings] = useState(false);
  const [showChatLog, setShowChatLog] = useState(false);
  const { viewer } = useContext(ViewerContext);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleChangeSystemPrompt = useCallback(
    (event: React.ChangeEvent<HTMLTextAreaElement>) => {
      onChangeSystemPrompt(event.target.value);
    },
    [onChangeSystemPrompt]
  );

  const handleClickOpenVrmFile = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleChangeVrmFile = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const files = event.target.files;
      if (!files) return;

      const file = files[0];
      if (!file) return;

      const file_type = file.name.split(".").pop();

      if (file_type === "vrm") {
        const blob = new Blob([file], { type: "application/octet-stream" });
        const url = window.URL.createObjectURL(blob);
        viewer.loadVrm(url);
      }

      event.target.value = "";
    },
    [viewer]
  );

  const { text } = useLanguage();
  return (
    <>
      <div className="absolute z-10 m-24">
        <div className="grid grid-flow-col gap-[8px]">
          <IconButton
            iconName="24/Menu"
            label={text.settings}
            isProcessing={false}
            onClick={() => setShowSettings(true)}
          ></IconButton>
          {showChatLog ? (
            <IconButton
              iconName="24/CommentOutline"
              label={text.history}
              isProcessing={false}
              onClick={() => setShowChatLog(false)}
            />
          ) : (
            <IconButton
              iconName="24/CommentFill"
              label={text.history}
              isProcessing={false}
              disabled={chatLog.length <= 0}
              onClick={() => setShowChatLog(true)}
            />
          )}
        </div>
      </div>
      {showChatLog && <ChatLog messages={chatLog} />}
      {showSettings && (
        <Settings
          connection={connection}
          onChangeConnection={onChangeConnection}
          promptLimit={promptLimit}
          onChangePromptLimit={onChangePromptLimit}
          speechMuted={speechMuted}
          onChangeSpeechMuted={onChangeSpeechMuted}
          speechLanguage={speechLanguage}
          onChangeSpeechLanguage={onChangeSpeechLanguage}
          japaneseVoice={japaneseVoice}
          onChangeJapaneseVoice={onChangeJapaneseVoice}
          chatLog={chatLog}
          systemPrompt={systemPrompt}
          onClickClose={() => setShowSettings(false)}
          onChangeSystemPrompt={handleChangeSystemPrompt}
          onChangeChatLog={onChangeChatLog}
          onClickOpenVrmFile={handleClickOpenVrmFile}
          onClickResetChatLog={handleClickResetChatLog}
          onClickResetSystemPrompt={handleClickResetSystemPrompt}
        />
      )}
      {!showChatLog && assistantMessage && (
        <AssistantText message={assistantMessage} isError={isChatError} />
      )}
      <input
        type="file"
        className="hidden"
        accept=".vrm"
        ref={fileInputRef}
        onChange={handleChangeVrmFile}
      />
    </>
  );
};

import { useLanguage } from "@/features/i18n/language";
import { IconButton } from "./iconButton";
import { useRef } from "react";

type Props = {
  userMessage: string;
  isMicRecording: boolean;
  isChatProcessing: boolean;
  onChangeUserMessage: (
    event: React.ChangeEvent<HTMLInputElement>
  ) => void;
  onSend: () => void;
  onClickMicButton: (event: React.MouseEvent<HTMLButtonElement>) => void;
};
export const MessageInput = ({
  userMessage,
  isMicRecording,
  isChatProcessing,
  onChangeUserMessage,
  onClickMicButton,
  onSend,
}: Props) => {
  const { text } = useLanguage();
  const inputRef = useRef<HTMLInputElement>(null);
  const canSend = !isChatProcessing && Boolean(userMessage.trim());
  const send = () => {
    if (!canSend) return;
    inputRef.current?.focus({ preventScroll: true });
    onSend();
  };
  return (
    <div className="absolute bottom-0 z-20 w-screen">
      <div className="bg-base text-black">
        <div className="mx-auto max-w-4xl p-16">
          <div className="grid grid-flow-col gap-[8px] grid-cols-[min-content_1fr_min-content]">
            <IconButton
              iconName="24/Microphone"
              aria-label={text.microphone}
              aria-pressed={isMicRecording}
              className="bg-secondary hover:bg-secondary-hover active:bg-secondary-press disabled:bg-secondary-disabled"
              isProcessing={isMicRecording}
              disabled={isChatProcessing}
              onClick={onClickMicButton}
            />
            <input
              ref={inputRef}
              type="text"
              enterKeyHint="send"
              placeholder={text.message}
              aria-label={text.message}
              onChange={onChangeUserMessage}
              onKeyDown={(event) => {
                if (event.key !== "Enter" || event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) return;
                event.preventDefault();
                if (!event.repeat) send();
              }}
              readOnly={isChatProcessing}
              className="bg-surface1 hover:bg-surface1-hover focus:bg-surface1 read-only:bg-surface1-disabled read-only:text-primary-disabled rounded-16 w-full px-16 text-text-primary typography-16 font-bold"
              value={userMessage}
            ></input>

            <IconButton
              iconName="24/Send"
              aria-label={text.send}
              className="bg-secondary hover:bg-secondary-hover active:bg-secondary-press disabled:bg-secondary-disabled"
              isProcessing={isChatProcessing}
              disabled={!canSend}
              onClick={send}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

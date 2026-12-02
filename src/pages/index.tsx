import { XrControls } from "@/components/xrControls";
import { ViewerContext } from "@/features/vrmViewer/viewerContext";
import { getLanguage, LanguageCode, LanguageContext, useLanguage } from "@/features/i18n/language";
import { useCallback, useContext, useEffect, useState } from "react";
import { createEmotionCommandPattern, EmotionType, Message } from "@/features/messages/messages";
import VrmViewer from "@/components/vrmViewer";
import { MessageInputContainer } from "@/components/messageInputContainer";
import { LEGACY_SYSTEM_PROMPT } from "@/features/constants/systemPromptConstants";
import { ChatConnection, ChatRequestError, DEFAULT_AI_BASE_URL, getChatResponseStream, resolveApiBaseUrl } from "@/features/chat/openAiChat";
import { DEFAULT_PROMPT_LIMIT, MAX_PROMPT_TOKENS, MIN_PROMPT_TOKENS, PROMPT_TOKEN_STEP } from "@/features/chat/promptLimit";
import { Introduction } from "@/components/introduction";
import { Menu } from "@/components/menu";
import { Meta } from "@/components/meta";
import { matchLocalAction } from "@/features/localActions/dictionary";
import { speakLocalAction } from "@/features/localActions/presentation";
import { canonicalSpeechLocale, resolveSpeechLocale } from "@/features/speech/language";
import { setSpeechMuted, speakText } from "@/features/speech/synthesis";
import { readJapaneseVoice } from "@/features/speech/zen";
import type { JapaneseVoice } from "@/features/speech/zen";

export default function Home() {
  const [language, setLanguage] = useState<ReturnType<typeof getLanguage>>();

  useEffect(() => {
    const readLanguage = () => {
      const { searchParams } = new URL(window.location.href);
      const language = getLanguage(searchParams.get("l"));
      document.documentElement.lang = language.langlang;
      setLanguage(language);
    };

    readLanguage();
    window.addEventListener("popstate", readLanguage);
    return () => window.removeEventListener("popstate", readLanguage);
  }, []);

  const selectLanguage = useCallback((lass: LanguageCode) => {
    const url = new URL(window.location.href);
    if (url.searchParams.get("l") !== lass) {
      url.searchParams.set("l", lass);
      window.history.pushState(window.history.state, "", url);
    }
    const language = getLanguage(lass);
    document.documentElement.lang = language.langlang;
    setLanguage(language);
  }, []);

  if (!language) return null;

  return (
    <LanguageContext.Provider value={{ language, selectLanguage }}>
      <ChatPage />
    </LanguageContext.Provider>
  );
}

function ChatPage() {
  const { viewer } = useContext(ViewerContext);
  const { text, lass, speechLocale } = useLanguage();
  const [speechMuted, setSpeechMutedPreference] = useState(false);
  const handleChangeSpeechMuted = useCallback((muted: boolean) => {
    setSpeechMuted(muted);
    setSpeechMutedPreference(muted);
  }, []);
  const [speechLanguage, setSpeechLanguage] = useState("");
  const [japaneseVoice, setJapaneseVoice] = useState<JapaneseVoice>("marine");
  const [customPrompt, setCustomPrompt] = useState<string>();
  const systemPrompt = customPrompt ?? text.defaultPrompt;
  const [connection, setConnection] = useState<ChatConnection>({
    baseUrl: DEFAULT_AI_BASE_URL,
    model: "",
    apiKey: "",
  });
  const { baseUrl, model } = connection;
  const [promptLimit, setPromptLimit] = useState(DEFAULT_PROMPT_LIMIT);
  const [loaded, setLoaded] = useState(false);
  const [chatProcessing, setChatProcessing] = useState(false);
  const [chatLog, setChatLog] = useState<Message[]>([]);
  const [assistantMessage, setAssistantMessage] = useState("");
  const [chatError, setChatError] = useState<ChatRequestError>();
  const connectionHint = chatError?.translationKey === "connectionFailed" &&
    !/\bWindows\b/i.test(window.navigator.userAgent)
    ? text.vrHeadsetConnectionHint + "\n"
    : "";
  const displayedMessage = chatError
    ? connectionHint + text[chatError.translationKey] + (chatError.status ? ` (HTTP ${chatError.status})` : "")
    : assistantMessage;

  useEffect(() => {
    window.speechSynthesis?.getVoices();
    if (window.localStorage.getItem("chatVRMParams")) {
      const params = JSON.parse(
        window.localStorage.getItem("chatVRMParams") as string
      );
      if (typeof params.systemPrompt === "string" && params.systemPrompt !== LEGACY_SYSTEM_PROMPT) {
        setCustomPrompt(params.systemPrompt);
      }
      setConnection({
        baseUrl: resolveApiBaseUrl(params.baseUrl),
        model: params.model ?? "",
        apiKey: "",
      });
      setChatLog(params.chatLog ?? []);
      handleChangeSpeechMuted(params.speechMuted === true);
      setSpeechLanguage(canonicalSpeechLocale(params.speechLanguage));
      setJapaneseVoice(readJapaneseVoice(params.japaneseVoice));
      const limit = params.promptLimit;
      if (typeof limit?.enabled === "boolean" && Number.isInteger(limit.tokens) &&
          limit.tokens >= MIN_PROMPT_TOKENS && limit.tokens <= MAX_PROMPT_TOKENS &&
          (limit.tokens - MIN_PROMPT_TOKENS) % PROMPT_TOKEN_STEP === 0) {
        setPromptLimit({ enabled: limit.enabled, tokens: limit.tokens });
      }
    } else {
      handleChangeSpeechMuted(false);
    }
    setLoaded(true);
  }, [handleChangeSpeechMuted]);

  useEffect(() => {
    if (!loaded) return;
    window.localStorage.setItem(
      "chatVRMParams",
      JSON.stringify({ systemPrompt: customPrompt, baseUrl, model, chatLog, promptLimit, speechMuted, speechLanguage, japaneseVoice })
    );
  }, [loaded, customPrompt, baseUrl, model, chatLog, promptLimit, speechMuted, speechLanguage, japaneseVoice]);

  const handleChangeChatLog = useCallback(
    (targetIndex: number, text: string) => {
      const newChatLog = chatLog.map((v: Message, i) => {
        return i === targetIndex ? { role: v.role, content: text } : v;
      });

      setChatLog(newChatLog);
    },
    [chatLog]
  );

  const handleSendChat = useCallback(
    async (input: string) => {
      if (!input.trim()) return;

      const action = matchLocalAction(input, lass);
      if (action) {
        void viewer.playLocalAction(action.id).catch((error) => console.warn("Local action motion is unavailable", error));
        speakLocalAction(action, undefined, japaneseVoice);
      }

      setChatProcessing(true);
      setAssistantMessage("");
      setChatError(undefined);
      const messageLog: Message[] = [...chatLog, { role: "user", content: input }];
      setChatLog(messageLog);
      let reply = "";
      let displayReply = "";
      let commandEnd = 0;
      const commands = createEmotionCommandPattern();
      try {
        const messages: Message[] = [
          { role: "system", content: systemPrompt },
          ...messageLog,
        ];
        const maxPrompt = promptLimit.enabled ? promptLimit.tokens : undefined;
        const response = getChatResponseStream(messages, connection, maxPrompt);
        for await (const piece of response) {
          reply += piece;
          let expression: EmotionType | undefined;
          commands.lastIndex = commandEnd;
          for (let command = commands.exec(reply); command; command = commands.exec(reply)) {
            expression = command[1] as EmotionType;
            commandEnd = commands.lastIndex;
          }
          if (expression) viewer.model?.emoteController?.playEmotion(expression);
          displayReply = reply.replace(createEmotionCommandPattern(), "");
          setAssistantMessage(displayReply.replace(/\[[a-z]*$/, ""));
        }
        if (!displayReply.trim()) throw new ChatRequestError("emptyReply");
        setAssistantMessage(displayReply);
        setChatLog([...messageLog, { role: "assistant", content: reply }]);
        speakText(displayReply, resolveSpeechLocale(displayReply, speechLanguage, speechLocale), false, japaneseVoice);
      } catch (error) {
        setChatLog(chatLog);
        const requestError = error instanceof ChatRequestError ? error : new ChatRequestError("responseFailed");
        setChatError(requestError);
        if (requestError.translationKey === "connectionFailed") {
          speakText(text.installChatR800ZZ, speechLocale, false, japaneseVoice);
        }
      } finally {
        setChatProcessing(false);
      }
    },
    [systemPrompt, chatLog, connection, promptLimit, viewer, lass, speechLanguage, speechLocale, japaneseVoice, text.installChatR800ZZ]
  );

  return (
    <div className={"font-M_PLUS_2"}>
      <Meta />
      <Introduction
        connection={connection}
        onChangeConnection={setConnection}
        promptLimit={promptLimit}
        onChangePromptLimit={setPromptLimit}
      />
      <VrmViewer />
      <XrControls viewer={viewer} />
      <MessageInputContainer
        isChatProcessing={chatProcessing}
        onChatProcessStart={handleSendChat}
      />
      <Menu
        speechMuted={speechMuted}
        onChangeSpeechMuted={handleChangeSpeechMuted}
        speechLanguage={speechLanguage}
        onChangeSpeechLanguage={setSpeechLanguage}
        japaneseVoice={japaneseVoice}
        onChangeJapaneseVoice={setJapaneseVoice}
        connection={connection}
        onChangeConnection={setConnection}
        promptLimit={promptLimit}
        onChangePromptLimit={setPromptLimit}
        systemPrompt={systemPrompt}
        chatLog={chatLog}
        assistantMessage={displayedMessage}
        isChatError={Boolean(chatError)}
        onChangeSystemPrompt={setCustomPrompt}
        onChangeChatLog={handleChangeChatLog}
        handleClickResetChatLog={() => setChatLog([])}
        handleClickResetSystemPrompt={() => setCustomPrompt(undefined)}
      />
    </div>
  );
}

import { useEffect, useState } from "react";
import { useLanguage } from "@/features/i18n/language";
import { canonicalSpeechLocale, commonSpeechLocales } from "@/features/speech/language";
import { readJapaneseVoice } from "@/features/speech/zen";
import type { JapaneseVoice } from "@/features/speech/zen";

export type SpeechLanguageProps = {
  speechMuted: boolean;
  onChangeSpeechMuted: (muted: boolean) => void;
  speechLanguage: string;
  onChangeSpeechLanguage: (locale: string) => void;
  japaneseVoice: JapaneseVoice;
  onChangeJapaneseVoice: (voice: JapaneseVoice) => void;
};

export function SpeechLanguageSelector({
  speechMuted,
  onChangeSpeechMuted,
  speechLanguage,
  onChangeSpeechLanguage,
  japaneseVoice,
  onChangeJapaneseVoice,
}: SpeechLanguageProps) {
  const { langlang, text } = useLanguage();
  const [voiceLocales, setVoiceLocales] = useState<string[]>([]);

  useEffect(() => {
    const synth = window.speechSynthesis;
    if (!synth) return;
    const refresh = () => setVoiceLocales(synth.getVoices()
      .filter(({ localService }) => localService)
      .map(({ lang }) => canonicalSpeechLocale(lang))
      .filter(Boolean));
    refresh();
    synth.addEventListener("voiceschanged", refresh);
    return () => synth.removeEventListener("voiceschanged", refresh);
  }, []);

  const names = typeof Intl.DisplayNames === "function"
    ? new Intl.DisplayNames([langlang], { type: "language" })
    : undefined;
  const options = Array.from(new Set([...commonSpeechLocales, ...voiceLocales, speechLanguage].filter(Boolean)))
    .map((locale) => ({ locale, label: names?.of(locale) ?? locale }))
    .sort((a, b) => a.label.localeCompare(b.label, langlang));

  return (
    <div className="my-24">
      <label className="flex cursor-pointer items-center gap-8">
        <input
          type="checkbox"
          checked={speechMuted}
          onChange={(event) => onChangeSpeechMuted(event.target.checked)}
        />
        {text.speechMute}
      </label>
      <label className="mt-16 block">
        {text.speechLanguage}
        <select
          className="my-8 px-16 py-8 w-full bg-surface3 hover:bg-surface3-hover rounded-4"
          value={speechLanguage ?? ""}
          onChange={(event) => onChangeSpeechLanguage(event.target.value)}
        >
          <option value="">{text.speechAutomatic}</option>
          {options.map(({ locale, label }) => (
            <option key={locale} value={locale}>{label}</option>
          ))}
        </select>
        <span className="block text-sm">{text.speechLocalVoice}</span>
      </label>
      <label className="mt-16 block">
        {text.speechJapaneseVoice}
        <select
          className="my-8 px-16 py-8 w-full bg-surface3 hover:bg-surface3-hover rounded-4"
          value={japaneseVoice ?? "marine"}
          onChange={(event) => onChangeJapaneseVoice(readJapaneseVoice(event.target.value))}
        >
          <option value="marine">{langlang === "ja" ? "マリン" : "Marine"}</option>
          <option value="kikka">{langlang === "ja" ? "キッカ" : "Kikka"}</option>
          <option value="windows">Windows TTS</option>
        </select>
      </label>
      <p className="text-sm">
        {langlang === "ja" ? "音声合成：ZEN-TTS（" : "Speech synthesis: ZEN-TTS ("}
        <a className="underline" href="https://zenryokukikai.com">https://zenryokukikai.com</a>
        {langlang === "ja" ? "）" : ")"}
      </p>
    </div>
  );
}


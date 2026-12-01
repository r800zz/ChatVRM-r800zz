import { canonicalSpeechLocale } from "./language";
import { synthesizeThai } from "./makham";
import { synthesizeJapanese } from "./zen";
import type { JapaneseVoice } from "./zen";

// The Web Speech API supplies voice names but no gender attribute.
const knownFemaleVoices: Partial<Record<string, RegExp>> = {
  en: /^Microsoft\s+(?:Zira|Hazel)\b/i,
  ja: /^Microsoft\s+Haruka\b/i,
  zh: /^Microsoft\s+(?:Huihui|Hanhan|Tracy)\b/i,
  ko: /^Microsoft\s+Heami\b/i,
  ru: /^Microsoft\s+Irina\b/i,
  es: /^Microsoft\s+(?:Helena|Sabina)\b/i,
  fr: /^Microsoft\s+Hortense\b/i,
  de: /^Microsoft\s+Hedda\b/i,
  it: /^Microsoft\s+Elsa\b/i,
  th: /\b(?:Kanya|Narisa)\b/i,
};

function primaryLanguage(locale: string): string {
  const language = locale.toLowerCase().split(/[-_]/)[0];
  return language === "tl" ? "fil" : language;
}

let speechQueue = Promise.resolve();
let generation = 0;
let speechMuted = false;
let stopPlayback: (() => void) | undefined;

function stopSpeech(): void {
  generation++;
  stopPlayback?.();
}

export function setSpeechMuted(muted: boolean): void {
  speechMuted = muted;
  if (muted) stopSpeech();
}

export function speakText(text: string, locale: string, interrupt = false, japaneseVoice: JapaneseVoice = "marine"): void {
  const content = text.trim();
  if (speechMuted || !content) return;
  if (interrupt) stopSpeech();
  const requestedGeneration = generation;
  const language = primaryLanguage(locale);
  speechQueue = speechQueue.then(async () => {
    if (requestedGeneration !== generation) return;

    if (language === "ja" && japaneseVoice !== "windows") {
      let played = false;
      try {
        for await (const wav of synthesizeJapanese(content, japaneseVoice)) {
          if (requestedGeneration !== generation) return;
          await playWav(wav);
          played = true;
        }
        if (played) return;
      } catch (error) {
        console.warn("ZEN-TTS is unavailable", error);
        if (played) return;
      }
    }

    if (language === "th") {
      try {
        const wav = await synthesizeThai(content);
        if (requestedGeneration === generation) await playWav(wav);
        return;
      } catch (error) {
        console.warn("MakHamTTS is unavailable", error);
      }
    }

    if (requestedGeneration === generation) await speakWithBrowser(content, locale, language);
  }).catch((error) => console.warn("Local speech is unavailable", error));
}

function playWav(wav: ArrayBuffer): Promise<void> {
  const audio = new Audio();
  const url = URL.createObjectURL(new Blob([wav], { type: "audio/wav" }));
  return new Promise((resolve, reject) => {
    const finish = (error?: unknown) => {
      if (stopPlayback !== stop) return;
      stopPlayback = undefined;
      audio.onended = audio.onerror = null;
      URL.revokeObjectURL(url);
      if (error) reject(error);
      else resolve();
    };
    const stop = () => {
      audio.pause();
      finish();
    };

    stopPlayback = stop;
    audio.onended = () => finish();
    audio.onerror = () => finish(new Error("Could not play the synthesized audio"));
    audio.src = url;
    try {
      void audio.play().catch(finish);
    } catch (error) {
      finish(error);
    }
  });
}

function speakWithBrowser(content: string, locale: string, language: string): Promise<void> | undefined {
  const synth = window.speechSynthesis;
  if (!synth || typeof SpeechSynthesisUtterance !== "function") return;

  const voices = synth.getVoices().filter(({ lang, localService }) =>
    localService && primaryLanguage(lang) === language
  );
  const sameLocale = ({ lang }: SpeechSynthesisVoice) => canonicalSpeechLocale(lang) === locale;
  const femaleVoice = knownFemaleVoices[language];
  const isKnownFemale = ({ name }: SpeechSynthesisVoice) => femaleVoice?.test(name) ?? false;
  const voice = voices.find((candidate) => sameLocale(candidate) && isKnownFemale(candidate))
    ?? voices.find(isKnownFemale)
    ?? voices.find(sameLocale)
    ?? voices[0];
  if (!voice) return;

  const utterance = new SpeechSynthesisUtterance(content);
  utterance.lang = locale;
  utterance.voice = voice;
  return new Promise((resolve, reject) => {
    const finish = () => {
      if (stopPlayback !== stop) return;
      stopPlayback = undefined;
      utterance.onend = utterance.onerror = null;
      resolve();
    };
    const stop = () => {
      synth.cancel();
      finish();
    };

    stopPlayback = stop;
    utterance.onend = utterance.onerror = finish;
    try {
      synth.speak(utterance);
    } catch (error) {
      stopPlayback = undefined;
      reject(error);
    }
  });
}


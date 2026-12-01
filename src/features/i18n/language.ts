import { createContext, useContext } from "react";
import { translations } from "./messages";

export const languages = [
  { lass: "en", langlang: "en", speechLocale: "en-US", label: "English" },
  { lass: "ru", langlang: "ru", speechLocale: "ru-RU", label: "Русский" },
  { lass: "es", langlang: "es", speechLocale: "es-ES", label: "Español" },
  { lass: "th", langlang: "th", speechLocale: "th-TH", label: "ภาษาไทย" },
  { lass: "cn", langlang: "zh", speechLocale: "zh-CN", label: "中文" },
  { lass: "kr", langlang: "ko", speechLocale: "ko-KR", label: "한국어" },
  { lass: "jp", langlang: "ja", speechLocale: "ja-JP", label: "日本語" },
] as const;

export type LanguageCode = (typeof languages)[number]["lass"];

export function getLanguage(code: string | null) {
  return languages.find(({ lass }) => lass === code) ?? languages[0];
}

export const LanguageContext = createContext({
  language: getLanguage(null),
  selectLanguage: (_lass: LanguageCode) => {},
});

export function useLanguage() {
  const { language, selectLanguage } = useContext(LanguageContext);
  return { ...language, selectLanguage, text: translations[language.lass] };
}

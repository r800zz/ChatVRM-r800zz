export const commonSpeechLocales = [
  "af-ZA", "am-ET", "ar-SA", "az-AZ", "bg-BG", "bn-BD", "bs-BA", "ca-ES",
  "cs-CZ", "cy-GB", "da-DK", "de-DE", "el-GR", "en-AU", "en-GB", "en-IN",
  "en-US", "es-ES", "es-MX", "et-EE", "eu-ES", "fa-IR", "fi-FI", "fil-PH",
  "fr-CA", "fr-FR", "ga-IE", "gl-ES", "gu-IN", "he-IL", "hi-IN", "hr-HR",
  "hu-HU", "hy-AM", "id-ID", "is-IS", "it-IT", "ja-JP", "jv-ID", "ka-GE",
  "kk-KZ", "km-KH", "kn-IN", "ko-KR", "lo-LA", "lt-LT", "lv-LV", "mk-MK",
  "ml-IN", "mr-IN", "ms-MY", "my-MM", "nb-NO", "ne-NP", "nl-NL", "or-IN",
  "pa-IN", "pl-PL", "pt-BR", "pt-PT", "ro-RO", "ru-RU", "si-LK", "sk-SK",
  "sl-SI", "sq-AL", "sr-Cyrl-RS", "sr-Latn-RS", "su-ID", "sv-SE", "sw-KE",
  "ta-IN", "te-IN", "th-TH", "tr-TR", "uk-UA", "ur-PK", "uz-UZ", "vi-VN",
  "yue-HK", "zh-CN", "zh-HK", "zh-TW", "zu-ZA",
];

export function canonicalSpeechLocale(value: unknown): string {
  if (typeof value !== "string" || !value.trim()) return "";
  try {
    return new Intl.Locale(value.trim().replace(/_/g, "-")).toString();
  } catch {
    return "";
  }
}

const scriptTest = (name: string) => new RegExp("\\p{Script=" + name + "}", "u");
const kana = new RegExp("[\\p{Script=Hiragana}\\p{Script=Katakana}]", "u");
const han = scriptTest("Han");
// Common distinct forms are hints; many Han characters are shared.
const chineseForms = /[这這们們说說话吗嗎请谢让讓觉覺欢歡还听聽读讀语态汉爱书东对发给车过么麼]/;
const japaneseForms = /[働峠畑辻榊凪込枠栃躾沢円辺竜広転気実応変図]/;

const scriptLocales = [
  ["Hangul", "ko-KR"], ["Lao", "lo-LA"], ["Khmer", "km-KH"], ["Thai", "th-TH"],
  ["Myanmar", "my-MM"], ["Cyrillic", "ru-RU"], ["Greek", "el-GR"], ["Hebrew", "he-IL"],
  ["Arabic", "ar-SA"], ["Devanagari", "hi-IN"], ["Bengali", "bn-BD"], ["Gujarati", "gu-IN"],
  ["Gurmukhi", "pa-IN"], ["Tamil", "ta-IN"], ["Telugu", "te-IN"], ["Kannada", "kn-IN"],
  ["Malayalam", "ml-IN"], ["Sinhala", "si-LK"], ["Oriya", "or-IN"], ["Georgian", "ka-GE"],
  ["Armenian", "hy-AM"], ["Ethiopic", "am-ET"],
].map(([script, locale]) => ({ test: scriptTest(script), locale }));

const latinClues: ReadonlyArray<[RegExp, string]> = [
  [/[\u1EA0-\u1EF9ƠơƯư]/, "vi-VN"],
  [/[¿¡ñÑ]/, "es-ES"],
  [/[ßẞ]/, "de-DE"],
  [/[œŒ]/, "fr-FR"],
  [/[ğĞıİ]/, "tr-TR"],
  [/[łŁ]/, "pl-PL"],
  [/[řŘůŮ]/, "cs-CZ"],
  [/[őŐűŰ]/, "hu-HU"],
  [/[șȘțȚ]/, "ro-RO"],
  [/[þÞ]/, "is-IS"],
];

export function resolveSpeechLocale(text: string, selected: string, interfaceLocale: string): string {
  const normalized = text.normalize("NFKC");
  const asciiWithLetters = /[A-Za-z]/.test(normalized) && /^[\x20-\x7e\t\r\n]+$/.test(normalized);
  if (selected) {
    const script = typeof Intl.Locale === "function" ? new Intl.Locale(selected).maximize().script : undefined;
    return asciiWithLetters && script && script !== "Latn" ? "en-US" : selected;
  }

  if (asciiWithLetters) return interfaceLocale.startsWith("es-") ? interfaceLocale : "en-US";
  if (kana.test(normalized)) return "ja-JP";
  if (han.test(normalized)) {
    if (chineseForms.test(normalized)) return "zh-CN";
    if (japaneseForms.test(normalized)) return "ja-JP";
    return interfaceLocale.startsWith("zh-") ? interfaceLocale : "ja-JP";
  }
  for (const { test, locale } of scriptLocales) {
    if (test.test(normalized)) return locale;
  }
  return latinClues.find(([test]) => test.test(normalized))?.[1] ?? interfaceLocale;
}


import type { LocalActionId, LocalActionMatch } from "./dictionary";
import { speakText } from "@/features/speech/synthesis";
import type { JapaneseVoice } from "@/features/speech/zen";

export const IDLE_MOTION_PATH = "/idle_loop.vrma";

// Set a path for an action when its dedicated VRMA is available.
const motionPaths: Partial<Record<LocalActionId, string>> = {
  squat: "/squat.vrma",
  stretch: "/stretch.vrma",
  yoga: "/yoga.vrma",
  manse: "/doublehandup.vrma",
  lefthandup: "/lefthandup.vrma",
  righthandup: "/righthandup.vrma",
  kiss: "/kiss.vrma",
  rotate: "/rotaate.vrma",
  boxing: "/boxing.vrma",
  jump: "/jump.vrma",
  sitdown: "/sitdown.vrma",
  situp: "/standup.vrma",
  die: "/die.vrma",
};

export function localActionMotionPath(id: LocalActionId): string {
  return motionPaths[id] ?? (id === "handupw" ? motionPaths.manse : undefined) ?? IDLE_MOTION_PATH;
}

const speech = {
  jp: { locale: "ja-JP", acknowledgement: "わかった。" },
  en: { locale: "en-US", acknowledgement: "Okay." },
  ru: { locale: "ru-RU", acknowledgement: "Хорошо." },
  es: { locale: "es-ES", acknowledgement: "De acuerdo." },
  th: { locale: "th-TH", acknowledgement: "ได้เลย" },
  cn: { locale: "zh-CN", acknowledgement: "好的。" },
  kr: { locale: "ko-KR", acknowledgement: "알겠어요." },
  fr: { locale: "fr-FR", acknowledgement: "D'accord." },
  de: { locale: "de-DE", acknowledgement: "Alles klar." },
  it: { locale: "it-IT", acknowledgement: "Va bene." },
  id: { locale: "id-ID", acknowledgement: "Baik." },
  tl: { locale: "fil-PH", acknowledgement: "Sige." },
  lo: { locale: "lo-LA", acknowledgement: "ໄດ້ເລີຍ" },
  km: { locale: "km-KH", acknowledgement: "បាន។" },
  vi: { locale: "vi-VN", acknowledgement: "Được rồi." },
} satisfies Record<LocalActionMatch["language"], { locale: string; acknowledgement: string }>;

export function speakLocalAction(action: LocalActionMatch, now = new Date(), japaneseVoice?: JapaneseVoice): void {
  const { locale, acknowledgement } = speech[action.language];
  const text = action.id === "whattime"
    ? new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit" }).format(now)
    : acknowledgement;
  speakText(text, locale, true, japaneseVoice);
}

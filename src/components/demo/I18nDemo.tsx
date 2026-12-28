"use client";

import { useState } from "react";
import { DemoButton, DemoFrame, DemoHint, DemoStatus, ModeSwitch, Segmented, type Mode } from "./kit";

type Language = "ko" | "en" | "jp";

const LANGUAGE_OPTIONS = [
  { value: "ko", label: "한국어" },
  { value: "en", label: "English" },
  { value: "jp", label: "日本語" },
] as const;

const LANGUAGE_NAME: Record<Language, string> = { ko: "한국어", en: "영어", jp: "일본어" };

type Key = "map" | "monitoring" | "support" | "vessels" | "status" | "usage";

/** 번역 파일 역할 */
const MESSAGES: Record<Language, Record<Key, string>> = {
  ko: {
    map: "지도",
    monitoring: "모니터링",
    support: "기술 지원",
    vessels: "선박 목록",
    status: "통신 상태",
    usage: "데이터 사용량",
  },
  en: {
    map: "Map",
    monitoring: "Monitoring",
    support: "Support",
    vessels: "Vessels",
    status: "Link status",
    usage: "Data usage",
  },
  jp: {
    map: "地図",
    monitoring: "モニタリング",
    support: "技術サポート",
    vessels: "船舶一覧",
    status: "通信状態",
    usage: "データ使用量",
  },
};

const MENU: Key[] = ["map", "monitoring", "support"];
const PANEL: Key[] = ["vessels", "status", "usage"];

/** 개선 전에 번역 키를 쓰지 않고 코드에 한국어로 직접 적혀 있던 문구 (예시) */
const HARD_CODED: Key[] = ["support", "status"];

/** 번역 파일만 추가했을 때와 문구를 번역 키로 옮긴 뒤, 그리고 언어 설정을 계정에 저장할 때 */
export default function I18nDemo() {
  const [mode, setMode] = useState<Mode>("before");
  const [language, setLanguage] = useState<Language>("jp");
  /** 다른 기기에서 로그인했는지 */
  const [otherDevice, setOtherDevice] = useState(false);

  /** 개선 전에는 언어 설정이 브라우저에만 저장되어, 다른 기기에서는 기본 언어로 열린다 */
  const shown: Language = otherDevice && mode === "before" ? "ko" : language;

  const text = (key: Key) => {
    const hardCoded = mode === "before" && HARD_CODED.includes(key);
    return { label: MESSAGES[hardCoded ? "ko" : shown][key], missed: hardCoded && shown !== "ko" };
  };

  const changeMode = (next: Mode) => {
    setMode(next);
    setOtherDevice(false);
  };

  const pickLanguage = (next: Language) => {
    setLanguage(next);
    setOtherDevice(false);
  };

  const missedCount = [...MENU, ...PANEL].filter((key) => text(key).missed).length;
  const reset = otherDevice && mode === "before" && language !== "ko";

  return (
    <DemoFrame
      title="언어를 바꿨을 때 화면의 문구"
      toolbar={<ModeSwitch mode={mode} onChange={changeMode} />}
      footer={
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Segmented label="언어 선택" options={LANGUAGE_OPTIONS} value={language} onChange={pickLanguage} />
          <DemoButton onClick={() => setOtherDevice(!otherDevice)}>
            {otherDevice ? "원래 기기로 돌아가기" : "다른 기기에서 로그인"}
          </DemoButton>
        </div>
      }
    >
      <DemoHint>
        아래에서 언어를 고르면 화면의 문구가 바뀜. 다른 기기에서 로그인했을 때 고른 언어가
        유지되는지도 볼 수 있음
      </DemoHint>

      <div className="mt-3 overflow-hidden rounded-xl border border-line bg-white/[0.055]">
        <p className="flex items-center justify-between gap-3 border-b border-line px-3 py-1.5 text-[10.5px] text-fg/68">
          {otherDevice ? "다른 기기에서 본 화면" : "원래 기기에서 본 화면"}
          <span key={shown} className="animate-feed-in font-semibold text-fg/81">
            표시 언어 {LANGUAGE_NAME[shown]}
          </span>
        </p>
        <ul className="flex gap-1.5 border-b border-line px-3 py-2.5 text-[11px] sm:text-xs">
          {MENU.map((key) => {
            const { label, missed } = text(key);
            return (
              <li
                key={`${key}-${label}`}
                className={`animate-feed-in rounded-md px-2 py-1.5 font-semibold whitespace-nowrap sm:px-2.5 ${
                  missed ? "bg-accent/14 text-accent" : "bg-white/[0.085] text-fg/91"
                }`}
              >
                {label}
              </li>
            );
          })}
        </ul>
        <ul className="grid grid-cols-3 gap-2 p-3">
          {PANEL.map((key) => {
            const { label, missed } = text(key);
            return (
              <li
                key={`${key}-${label}`}
                className={`animate-feed-in flex min-h-[3.25rem] items-center justify-center rounded-lg border px-1.5 text-center text-[11px] leading-snug font-semibold sm:text-xs ${
                  missed ? "border-accent/50 bg-accent/10 text-accent" : "border-line text-fg/91"
                }`}
              >
                {label}
              </li>
            );
          })}
        </ul>
      </div>

      <div className="mt-3">
        <DemoStatus warn={missedCount > 0 || reset}>
          {reset
            ? `언어 설정이 브라우저에만 저장되어 있어, 다른 기기에서는 고른 ${LANGUAGE_NAME[language]}가 아니라 기본 언어로 열림`
            : missedCount > 0
              ? `코드에 직접 적혀 있던 문구 ${missedCount}개는 번역 파일을 추가해도 바뀌지 않음`
              : mode === "before"
                ? "한국어에서는 차이가 보이지 않음. 다른 언어를 골라 보기"
                : otherDevice
                  ? "언어 설정을 계정 정보에 저장해, 다른 기기에서 로그인해도 같은 언어로 열림"
                  : "코드에 직접 적혀 있던 문구를 번역 키로 옮겨, 모든 문구가 고른 언어로 바뀜"}
        </DemoStatus>
      </div>
    </DemoFrame>
  );
}

"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Close, Expand } from "@/components/ui/icons";
import type { ScreenKind, Screenshot } from "@/data/projects";

type Props = {
  screens: Screenshot[];
  projectName: string;
  kind: ScreenKind;
};

/** 화면 종류별 표기. 실제 화면과 다시 그린 예시 화면을 구분해 보여 준다. */
const KIND_TEXT: Record<ScreenKind, { label: string; note: string }> = {
  real: {
    label: "실제 화면",
    note: "실제 서비스 화면이며, 화면 속 이름과 수치는 샘플 데이터임",
  },
  example: {
    label: "화면 예시",
    note: "기능을 일반화해 다시 그린 예시 화면이며, 화면 속 이름과 수치는 샘플 데이터임",
  },
};

/** 주요 화면 보기. 오른쪽 목록으로 화면을 바꾸고, 화면을 누르면 크게 본다. */
export default function ScreenGallery({ screens, projectName, kind }: Props) {
  const [active, setActive] = useState(0);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const current = screens[active];
  const { label, note } = KIND_TEXT[kind];
  // 화면이 4장이면 좁은 화면에서 두 줄로 나눠 썸네일이 너무 작아지지 않게 한다
  const thumbColumns = screens.length === 4 ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-3";

  const move = (step: number) =>
    setActive((index) => (index + step + screens.length) % screens.length);

  return (
    <div className="grid gap-4 lg:grid-cols-12">
      <figure className="overflow-hidden rounded-2xl border border-line bg-ink-2 shadow-[0_50px_120px_-50px_color-mix(in_oklab,var(--pa)_55%,transparent)] lg:col-span-9">
        <div className="flex items-center gap-3 border-b border-line px-4 py-2.5">
          <span className="flex gap-1.5" aria-hidden="true">
            <span className="size-2.5 rounded-full bg-white/15" />
            <span className="size-2.5 rounded-full bg-white/15" />
            <span className="size-2.5 rounded-full bg-white/15" />
          </span>
          <figcaption className="min-w-0 flex-1 truncate rounded-md bg-white/[0.04] px-3 py-1 text-xs text-fg/60">
            <span className="font-medium text-fg/85">{current.name}</span>
            <span className="mx-2 text-fg/25">|</span>
            {current.caption}
          </figcaption>
          <span className="shrink-0 rounded-full border border-(--pa)/40 bg-(--pa)/10 px-2.5 py-0.5 text-[11px] font-medium text-(--pa)">
            {label}
          </span>
        </div>

        <button
          type="button"
          onClick={() => dialogRef.current?.showModal()}
          className="group relative block aspect-[16/9] w-full cursor-zoom-in overflow-hidden"
          aria-label={`${projectName} ${current.name} 화면 크게 보기`}
        >
          {screens.map((screen, index) => (
            <Image
              key={screen.src}
              src={screen.src}
              alt={index === active ? `${projectName} ${screen.name} ${label}` : ""}
              fill
              quality={90}
              sizes="(min-width: 1152px) 830px, (min-width: 1024px) 72vw, 100vw"
              className={`object-cover object-top transition-opacity duration-500 ${
                index === active ? "opacity-100" : "opacity-0"
              }`}
            />
          ))}
          <span className="absolute right-3 bottom-3 flex items-center gap-1.5 rounded-full bg-ink/80 px-3 py-1.5 text-xs text-fg/85 opacity-0 backdrop-blur transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
            <Expand className="size-3.5" />
            크게 보기
          </span>
        </button>
      </figure>

      <div className="flex flex-col gap-3 lg:col-span-3">
        <ul className={`grid gap-2 lg:grid-cols-1 lg:gap-3 ${thumbColumns}`}>
          {screens.map((screen, index) => {
            const selected = index === active;
            return (
              <li key={screen.src}>
                <button
                  type="button"
                  onClick={() => setActive(index)}
                  aria-pressed={selected}
                  className={`flex w-full flex-col gap-2 rounded-xl border p-2 text-left transition lg:flex-row lg:items-center lg:gap-3 lg:p-2.5 ${
                    selected
                      ? "border-(--pa)/60 bg-(--pa)/10"
                      : "border-line bg-white/[0.02] hover:border-fg/25"
                  }`}
                >
                  <span className="relative block aspect-[16/9] w-full shrink-0 overflow-hidden rounded-md lg:w-24">
                    <Image
                      src={screen.src}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 96px, 30vw"
                      className="object-cover object-top"
                    />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-xs font-semibold sm:text-[13px]">
                      {screen.name}
                    </span>
                    <span className="mt-0.5 hidden text-[11px] leading-snug text-fg/50 lg:line-clamp-2">
                      {screen.caption}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        <p className="rounded-xl border border-dashed border-line px-3.5 py-3 text-[11px] leading-relaxed text-fg/45">
          {note}
        </p>
      </div>

      <dialog
        ref={dialogRef}
        className="lightbox m-auto w-[min(94vw,1400px)] bg-transparent p-0 text-fg"
        aria-label={`${projectName} 화면 크게 보기`}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") move(1);
          if (event.key === "ArrowLeft") move(-1);
        }}
      >
        <div className="overflow-hidden rounded-2xl border border-line bg-ink-2">
          <div className="flex items-center justify-between gap-4 border-b border-line px-4 py-2.5">
            <p className="min-w-0 truncate text-sm">
              <span className="font-semibold">{current.name}</span>
              <span className="ml-2.5 text-fg/55 max-sm:hidden">{current.caption}</span>
            </p>
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => move(-1)}
                aria-label="이전 화면"
                className="rounded-lg p-1.5 text-fg/70 transition hover:bg-white/10 hover:text-fg"
              >
                <ChevronLeft className="size-4" />
              </button>
              <span className="px-1 font-mono text-xs text-fg/50">
                {active + 1} / {screens.length}
              </span>
              <button
                type="button"
                onClick={() => move(1)}
                aria-label="다음 화면"
                className="rounded-lg p-1.5 text-fg/70 transition hover:bg-white/10 hover:text-fg"
              >
                <ChevronRight className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                aria-label="닫기"
                className="ml-1 rounded-lg p-1.5 text-fg/70 transition hover:bg-white/10 hover:text-fg"
              >
                <Close className="size-4" />
              </button>
            </div>
          </div>
          <Image
            src={current.src}
            alt={`${projectName} ${current.name} ${label}`}
            width={1600}
            height={900}
            quality={90}
            sizes="94vw"
            className="h-auto w-full"
          />
        </div>
      </dialog>
    </div>
  );
}

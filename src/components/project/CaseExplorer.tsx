"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import DemoSlot from "@/components/demo/DemoSlot";
import { ArrowRight, Gauge, Screen } from "@/components/ui/icons";
import type { Compare, Fact, Highlight } from "@/data/projects";

function subscribeHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}
const readHash = () => window.location.hash;
const readServerHash = () => "";

function BarRow({
  tag,
  text,
  ratio,
  muted,
}: {
  tag: string;
  text: string;
  ratio: number;
  muted?: boolean;
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="w-4 shrink-0 text-[11px] text-fg/68">{tag}</span>
      <div className="h-2 flex-1 rounded-full bg-white/9">
        {ratio > 0 && (
          <div
            className={`bar-fill h-full rounded-full ${
              muted ? "bg-fg/32" : "bg-(--pa) shadow-[0_0_12px_var(--pa)]"
            }`}
            style={
              {
                "--w": Math.max(ratio, 0.02),
                "--d": muted ? "0ms" : "200ms",
              } as CSSProperties
            }
          />
        )}
      </div>
      <span
        className={`w-[5.25rem] shrink-0 text-right text-sm font-semibold tabular-nums ${
          muted ? "text-fg/75" : "text-(--pa)"
        }`}
      >
        {text}
      </span>
    </div>
  );
}

function CompareBars({ compares }: { compares: Compare[] }) {
  return (
    <div className={`grid gap-3 ${compares.length > 1 ? "sm:grid-cols-2" : ""}`}>
      {compares.map((compare) => {
        const max = Math.max(compare.before, compare.after) || 1;
        return (
          <div key={compare.label} className="rounded-xl border border-line bg-ink/45 p-4">
            <div className="flex items-start justify-between gap-3">
              <p className="text-[13px] leading-snug font-medium text-fg/91">{compare.label}</p>
              {compare.delta && (
                <span className="shrink-0 rounded-full bg-(--pa)/12 px-2 py-0.5 text-[11px] font-semibold text-(--pa)">
                  {compare.delta}
                </span>
              )}
            </div>
            <div className="mt-3.5 space-y-2.5">
              <BarRow tag="전" text={compare.beforeText} ratio={compare.before / max} muted />
              <BarRow tag="후" text={compare.afterText} ratio={compare.after / max} />
            </div>
            {compare.note && (
              <p className="mt-3 text-xs leading-relaxed text-fg/72">{compare.note}</p>
            )}
          </div>
        );
      })}
    </div>
  );
}

function FactTiles({ facts }: { facts: Fact[] }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {facts.map((fact) => (
        <li key={fact.label} className="rounded-xl border border-line bg-ink/45 p-4">
          <p className="text-xl font-bold tracking-tight text-(--pa)">{fact.value}</p>
          <p className="mt-1 text-[13px] leading-snug text-fg/78">{fact.label}</p>
        </li>
      ))}
    </ul>
  );
}

function Row({ label, tone, children }: { label: string; tone: string; children: ReactNode }) {
  return (
    <div className="sm:grid sm:grid-cols-[4.25rem_1fr] sm:gap-5">
      <dt>
        <span
          className={`inline-block rounded-md px-2.5 py-1 text-xs font-semibold ${tone}`}
        >
          {label}
        </span>
      </dt>
      <dd className="mt-3 sm:mt-0">{children}</dd>
    </div>
  );
}

function PagerButton({
  item,
  direction,
  onGo,
}: {
  item: Highlight;
  direction: "prev" | "next";
  onGo: (id: string) => void;
}) {
  const next = direction === "next";
  return (
    <button
      type="button"
      onClick={() => onGo(item.id)}
      className={`group flex max-w-full min-w-0 items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm text-fg/78 transition hover:text-fg ${
        next ? "flex-row-reverse justify-self-end text-right" : "justify-self-start"
      }`}
    >
      <ArrowRight
        className={`size-4 shrink-0 text-(--pa) transition-transform ${
          next ? "group-hover:translate-x-0.5" : "rotate-180 group-hover:-translate-x-0.5"
        }`}
      />
      <span className="min-w-0">
        <span className="block text-[11px] text-fg/65">{next ? "다음" : "이전"}</span>
        <span className="block truncate font-medium">{item.tab}</span>
      </span>
    </button>
  );
}

/** 프로젝트의 구현 내용을 탭으로 넘겨 보는 영역. 주소의 #id로 특정 탭을 바로 열 수 있다. */
export default function CaseExplorer({ highlights }: { highlights: Highlight[] }) {
  const hash = useSyncExternalStore(subscribeHash, readHash, readServerHash);
  const [activeId, setActiveId] = useState(highlights[0].id);
  const [seenHash, setSeenHash] = useState("");

  // 주소의 #id가 바뀌면 해당 탭을 연다 (렌더링 중 상태 보정)
  if (hash !== seenHash) {
    setSeenHash(hash);
    const target = highlights.find((item) => `#${item.id}` === hash);
    if (target) setActiveId(target.id);
  }

  const select = (id: string) => {
    setActiveId(id);
    // 이 영역의 탭을 가리키던 #id는 지워, 같은 링크를 다시 눌러도 동작하게 한다
    const current = window.location.hash;
    if (highlights.some((item) => `#${item.id}` === current)) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    }
  };

  const rootRef = useRef<HTMLDivElement>(null);
  const tablistRef = useRef<HTMLDivElement>(null);

  // 열린 탭이 바뀌면(클릭·키보드·이전/다음·주소의 #id) 목록 안에서 보이도록 목록만 스크롤한다.
  // 페이지 스크롤은 건드리지 않는다.
  useEffect(() => {
    const list = tablistRef.current;
    const tab = document.getElementById(activeId);
    if (!list || !tab) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    list.scrollTo({
      left: tab.offsetLeft - (list.clientWidth - tab.offsetWidth) / 2,
      top: tab.offsetTop - (list.clientHeight - tab.offsetHeight) / 2,
      behavior: reduced ? "auto" : "smooth",
    });
  }, [activeId]);

  /** 이전·다음 버튼: 탭을 바꾸고, 내용의 시작이 화면 위로 벗어나 있으면 그 위치로 올린다 */
  const step = (id: string) => {
    select(id);
    const root = rootRef.current;
    if (!root) return;
    const top = root.getBoundingClientRect().top;
    if (top < 80) {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: window.scrollY + top - 100, behavior: reduced ? "auto" : "smooth" });
    }
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const index = highlights.findIndex((item) => item.id === activeId);
    let next = index;
    if (event.key === "ArrowDown" || event.key === "ArrowRight") next = (index + 1) % highlights.length;
    else if (event.key === "ArrowUp" || event.key === "ArrowLeft")
      next = (index - 1 + highlights.length) % highlights.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = highlights.length - 1;
    else return;
    event.preventDefault();
    const id = highlights[next].id;
    select(id);
    document.getElementById(id)?.focus({ preventScroll: true });
  };

  const total = String(highlights.length).padStart(2, "0");

  return (
    <div ref={rootRef} className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-6">
      <div
        ref={tablistRef}
        role="tablist"
        aria-label="구현 내용"
        aria-orientation="vertical"
        onKeyDown={onKeyDown}
        className="no-scrollbar print-hidden relative -mx-5 flex gap-2 overflow-x-auto px-5 py-1 sm:-mx-8 sm:px-8 lg:sticky lg:top-24 lg:col-span-4 lg:-m-1 lg:max-h-[calc(100dvh-7rem)] lg:flex-col lg:self-start lg:overflow-y-auto lg:p-1"
      >
        {highlights.map((item, index) => {
          const active = item.id === activeId;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              id={item.id}
              aria-selected={active}
              aria-controls={`${item.id}-panel`}
              tabIndex={active ? 0 : -1}
              onClick={() => select(item.id)}
              className={`w-[13.5rem] shrink-0 rounded-xl border px-3.5 py-2.5 text-left transition duration-300 lg:w-full ${
                active
                  ? "border-(--pa)/55 bg-(--pa)/10 shadow-[0_14px_40px_-26px_var(--pa)]"
                  : "border-line bg-white/[0.04] hover:border-fg/34 hover:bg-white/[0.07]"
              }`}
            >
              <span className="flex items-baseline gap-2.5">
                <span className={`font-mono text-[11px] ${active ? "text-(--pa)" : "text-fg/65"}`}>
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="text-[14.5px] leading-snug font-semibold">{item.tab}</span>
              </span>
              <span className="mt-1.5 flex items-center gap-2 pl-[1.55rem] text-xs">
                <span
                  className={`shrink-0 rounded px-1.5 py-px text-[10.5px] font-medium ${
                    active ? "bg-(--pa)/18 text-(--pa)" : "bg-white/10 text-fg/75"
                  }`}
                >
                  {item.kind}
                </span>
                <span className={`truncate ${active ? "text-fg/91" : "text-fg/72"}`}>{item.chip}</span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="min-w-0 lg:col-span-8">
        {highlights.map((item, index) => (
          <div
            key={item.id}
            role="tabpanel"
            id={`${item.id}-panel`}
            aria-labelledby={item.id}
            hidden={item.id !== activeId}
            className="card animate-panel-in p-6 sm:p-8 print:mb-6 print:break-inside-avoid"
          >
            <p className="flex items-center gap-2.5 text-xs">
              <span className="rounded bg-(--pa)/15 px-2 py-0.5 font-semibold text-(--pa)">
                {item.kind}
              </span>
              <span className="font-mono text-fg/65">
                {String(index + 1).padStart(2, "0")} / {total}
              </span>
            </p>
            <h4 className="mt-3 text-xl leading-snug font-bold tracking-[-0.01em] sm:text-2xl">
              {item.title}
            </h4>
            {item.scene && (
              <p className="mt-4 flex gap-2.5 rounded-xl border border-line bg-white/[0.045] px-4 py-3 text-sm leading-relaxed text-fg/85">
                <Screen className="mt-0.5 size-4 shrink-0 text-(--pa)" />
                <span>
                  <span className="mr-2 font-semibold text-fg/96">화면에서는</span>
                  {item.scene}
                </span>
              </p>
            )}

            <dl className="mt-7">
              <Row label="문제" tone="bg-accent/12 text-accent">
                <p className="leading-[1.8] text-fg/91">{item.problem}</p>
              </Row>
            </dl>

            {/* 데모는 열려 있는 탭에서만 만든다 */}
            {item.demo && item.id === activeId && (
              <div className="mt-7">
                <DemoSlot demo={item.demo} />
              </div>
            )}

            <dl className="mt-7 space-y-7">
              <Row label="해결" tone="bg-white/13 text-fg/88">
                <ol className="space-y-3.5">
                  {item.solution.map((step, index) => (
                    <li key={step} className="flex gap-3.5">
                      <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border border-(--pa)/45 font-mono text-[11px] font-semibold text-(--pa)">
                        {index + 1}
                      </span>
                      <p className="leading-[1.8] text-fg/91">{step}</p>
                    </li>
                  ))}
                </ol>
              </Row>

              <Row label="결과" tone="bg-(--pa)/15 text-(--pa)">
                <p className="leading-[1.8] font-medium text-fg">{item.result}</p>
                {item.compares && (
                  <div className="mt-5">
                    <CompareBars compares={item.compares} />
                  </div>
                )}
                {item.facts && (
                  <div className="mt-5">
                    <FactTiles facts={item.facts} />
                  </div>
                )}
                {item.conditions && (
                  <p className="mt-4 flex gap-2 text-xs leading-relaxed text-fg/75">
                    <Gauge className="mt-0.5 size-3.5 shrink-0 text-fg/65" />
                    <span>
                      <span className="mr-1.5 font-semibold text-fg/88">측정 조건</span>
                      {item.conditions}
                    </span>
                  </p>
                )}
              </Row>
            </dl>

            {highlights.length > 1 && (
              <div className="print-hidden mt-8 grid grid-cols-2 items-center gap-3 border-t border-line pt-5">
                <PagerButton
                  item={highlights[(index - 1 + highlights.length) % highlights.length]}
                  direction="prev"
                  onGo={step}
                />
                <PagerButton
                  item={highlights[(index + 1) % highlights.length]}
                  direction="next"
                  onGo={step}
                />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

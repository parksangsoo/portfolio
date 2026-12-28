"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

export type Mode = "before" | "after";

/** 데모 하나를 감싸는 틀: 머리(제목·전환 버튼), 무대, 바닥(수치·버튼) */
export function DemoFrame({
  title,
  toolbar,
  children,
  footer,
}: {
  title: string;
  toolbar?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <section
      aria-label={`데모: ${title}`}
      className="relative overflow-hidden rounded-2xl border border-(--pa)/30 bg-page shadow-[0_26px_60px_-42px_var(--pa)]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-(--pa)/80 to-transparent"
      />
      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5 border-b border-line px-3.5 py-3 sm:px-5">
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-[11px] font-semibold text-(--pa)">
            <span className="relative flex size-1.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-(--pa) opacity-60" />
              <span className="relative inline-flex size-1.5 rounded-full bg-(--pa)" />
            </span>
            직접 해 보는 데모
          </p>
          <p className="mt-1 text-sm leading-snug font-semibold text-fg/96">{title}</p>
        </div>
        {toolbar}
      </header>
      <div className="px-3.5 py-4 sm:px-5">{children}</div>
      {footer && (
        <div className="border-t border-line bg-fg/[0.03] px-3.5 py-3 sm:px-5">{footer}</div>
      )}
    </section>
  );
}

/** 무대 위의 한 줄 안내 */
export function DemoHint({ children }: { children: ReactNode }) {
  return <p className="text-xs leading-relaxed text-fg/75">{children}</p>;
}

/** 지금 일어난 일을 알려 주는 줄 (화면 낭독기에도 전달) */
export function DemoStatus({ children, warn }: { children: ReactNode; warn?: boolean }) {
  return (
    <p
      role="status"
      className={`rounded-lg border px-3 py-2 text-xs leading-relaxed ${
        warn
          ? "border-accent/30 bg-accent/8 text-accent"
          : "border-line bg-surface text-fg/85"
      }`}
    >
      {children}
    </p>
  );
}

type Option<T extends string> = { value: T; label: string; tone?: "warn" };

/** 둘 이상 중 하나를 고르는 버튼 묶음 */
export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
  disabled,
}: {
  label: string;
  options: readonly Option<T>[];
  value: T;
  onChange: (value: T) => void;
  disabled?: boolean;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex shrink-0 rounded-full border border-line bg-fg/[0.06] p-0.5 text-xs"
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            disabled={disabled}
            onClick={() => onChange(option.value)}
            className={`rounded-full px-3 py-1.5 font-semibold transition disabled:opacity-50 ${
              active
                ? option.tone === "warn"
                  ? "bg-accent text-on-accent"
                  : "bg-(--pa) text-on-accent"
                : "text-fg/78 hover:text-fg"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

const MODE_OPTIONS = [
  { value: "before", label: "개선 전", tone: "warn" },
  { value: "after", label: "개선 후" },
] as const;

/** 개선 전·후 전환 */
export function ModeSwitch({
  mode,
  onChange,
  disabled,
}: {
  mode: Mode;
  onChange: (mode: Mode) => void;
  disabled?: boolean;
}) {
  return (
    <Segmented
      label="개선 전후 전환"
      options={MODE_OPTIONS}
      value={mode}
      onChange={onChange}
      disabled={disabled}
    />
  );
}

export function DemoButton({
  children,
  onClick,
  disabled,
  tone,
}: {
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
  tone?: "primary" | "warn";
}) {
  const color =
    tone === "primary"
      ? "border-(--pa)/50 bg-(--pa)/14 text-fg hover:bg-(--pa)/22"
      : tone === "warn"
        ? "border-accent/45 bg-accent/12 text-fg hover:bg-accent/20"
        : "border-line bg-surface text-fg/91 hover:border-fg/40 hover:text-fg";
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition active:scale-[0.97] disabled:pointer-events-none disabled:opacity-40 ${color}`}
    >
      {children}
    </button>
  );
}

/** 이름표가 붙은 큰 숫자 */
export function Stat({
  label,
  children,
  tone,
}: {
  label: string;
  children: ReactNode;
  tone?: "warn" | "muted";
}) {
  const color = tone === "warn" ? "text-accent" : tone === "muted" ? "text-fg/78" : "text-(--pa)";
  return (
    <div className="min-w-0">
      <p className="text-[11px] leading-snug text-fg/72">{label}</p>
      <p className={`mt-0.5 text-xl leading-tight font-bold tabular-nums ${color}`}>{children}</p>
    </div>
  );
}

/**
 * 화면을 다시 그리지 않고 숫자만 바꾸는 계수기.
 * 렌더링 횟수를 세는 쪽이 상태를 바꾸면 그 때문에 다시 렌더링이 일어나므로, 글자만 직접 바꾼다.
 */
export function useTally() {
  const count = useRef(0);
  const el = useRef<HTMLSpanElement>(null);
  const add = useCallback(() => {
    count.current += 1;
    if (el.current) el.current.textContent = String(count.current);
  }, []);
  const reset = useCallback(() => {
    count.current = 0;
    if (el.current) el.current.textContent = "0";
  }, []);
  return [el, add, reset] as const;
}

/** 다시 그려졌음을 알리는 주황색 깜빡임 */
const FLASH = {
  backgroundColor: "color-mix(in srgb, var(--grad-from) 24%, transparent)",
  boxShadow:
    "0 0 0 1.5px var(--grad-from), 0 0 18px color-mix(in srgb, var(--grad-from) 45%, transparent)",
};

/**
 * 컴포넌트가 다시 그려질 때마다 요소를 깜빡이고 onRender를 부른다.
 * 처음 그려질 때는 세지 않는다.
 */
export function useRenderFlash<T extends HTMLElement>(onRender?: () => void) {
  const ref = useRef<T>(null);
  const mounted = useRef(false);

  // 의존성 배열이 없으므로 이 컴포넌트가 그려질 때마다 실행된다
  useEffect(() => {
    if (!mounted.current) return;
    onRender?.();
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // 끝 프레임을 적지 않아, 깜빡인 뒤 원래 모양으로 돌아간다
    el.animate(
      [
        { offset: 0, ...FLASH },
        { offset: 0.3, ...FLASH },
      ],
      { duration: 900, easing: "ease-out" },
    );
  });

  // 위 효과보다 뒤에 두어, 처음 그려질 때는 위 효과가 세지 않고 지나가게 한다
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  return ref;
}

/** 다시 그려지면 깜빡이는 상자 */
export function RenderBox({
  onRender,
  className,
  children,
}: {
  onRender?: () => void;
  className?: string;
  children?: ReactNode;
}) {
  const ref = useRenderFlash<HTMLDivElement>(onRender);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

/** 요소가 화면에 들어왔는지 알려 준다 (한 번 들어오면 계속 true) */
export function useSeen<T extends Element>() {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, seen] as const;
}

"use client";

import { memo, useEffect, useEffectEvent, useRef, useState, type PointerEvent } from "react";
import {
  DemoButton,
  DemoFrame,
  DemoHint,
  DemoStatus,
  ModeSwitch,
  RenderBox,
  useTally,
  type Mode,
} from "./kit";

/** 지도를 끌 수 있는 범위(px) */
const LIMIT = 84;
const clamp = (value: number) => Math.max(-LIMIT, Math.min(LIMIT, value));
const place = (x: number, y: number) => `translate3d(${x}px, ${y}px, 0)`;

const WIDGETS = ["운행 지표", "이벤트 목록", "차량 상세"];

type Drag = { pointer: number; startX: number; startY: number; fromX: number; fromY: number };
type View = { x: number; y: number };

/** 화면 상태(지도 위치)를 쓰는 화면 요소. 화면 상태가 바뀔 때만 다시 그려진다 */
const Widget = memo(function Widget({ name, view }: { name: string; view: View }) {
  return (
    <RenderBox className="rounded-lg border border-line bg-white/[0.03] px-2.5 py-2">
      <p className="text-[11px] font-semibold text-fg/75">{name}</p>
      <p className="mt-1 font-mono text-[10px] text-fg/40">
        {Math.round(view.x)}, {Math.round(view.y)}
      </p>
    </RenderBox>
  );
});

/** 지도를 끄는 동안 화면 상태를 매번 바꾸는 경우와, 끝났을 때 한 번만 바꾸는 경우 */
export default function MapFramesDemo() {
  const [mode, setMode] = useState<Mode>("before");
  /** 화면 상태: 이 값이 바뀌면 이 화면 전체가 다시 그려진다 */
  const [view, setView] = useState<View>({ x: 0, y: 0 });
  const [playing, setPlaying] = useState(false);

  const position = useRef<View>({ x: 0, y: 0 });
  /** 화면 상태에 아직 반영하지 않은 이동이 있는지 */
  const pending = useRef(false);
  const layer = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const [movesEl, addMove, resetMoves] = useTally();
  const [updatesEl, addUpdate, resetUpdates] = useTally();

  const moveTo = (x: number, y: number) => {
    position.current = { x: clamp(x), y: clamp(y) };
    addMove();
    if (mode === "before") {
      // 개선 전: 움직일 때마다 화면 상태를 바꿈
      addUpdate();
      setView(position.current);
    } else if (layer.current) {
      // 개선 후: 움직이는 동안에는 지도만 옮기고 화면 상태는 그대로 둠
      pending.current = true;
      layer.current.style.transform = place(position.current.x, position.current.y);
    }
  };

  const finish = () => {
    if (!pending.current) return;
    // 개선 후: 움직임이 끝났을 때 한 번만 화면 상태에 반영
    pending.current = false;
    addUpdate();
    setView(position.current);
  };

  const resetCounts = () => {
    resetMoves();
    resetUpdates();
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (playing) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = {
      pointer: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      fromX: position.current.x,
      fromY: position.current.y,
    };
    resetCounts();
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const current = drag.current;
    if (!current || current.pointer !== event.pointerId) return;
    moveTo(
      current.fromX + event.clientX - current.startX,
      current.fromY + event.clientY - current.startY,
    );
  };

  const onPointerEnd = (event: PointerEvent<HTMLDivElement>) => {
    if (!drag.current || drag.current.pointer !== event.pointerId) return;
    drag.current = null;
    finish();
  };

  // 자동 조작: 한 바퀴 돌아 제자리로 오는 움직임을 프레임마다 보낸다
  const autoStep = useEffectEvent((progress: number) => {
    moveTo(Math.sin(progress * Math.PI * 2) * 70, Math.sin(progress * Math.PI * 4) * 34);
    if (progress >= 1) {
      finish();
      setPlaying(false);
    }
  });

  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min((now - start) / 1500, 1);
      autoStep(progress);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  const changeMode = (next: Mode) => {
    resetCounts();
    setMode(next);
  };

  const play = () => {
    resetCounts();
    setPlaying(true);
  };

  return (
    <DemoFrame
      title="지도를 움직이는 동안의 화면 상태 갱신"
      toolbar={<ModeSwitch mode={mode} onChange={changeMode} disabled={playing} />}
      footer={
        <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
          <div className="min-w-0">
            <p className="text-[11px] text-fg/50">지도 이동</p>
            <p className="mt-0.5 text-xl leading-tight font-bold tabular-nums text-fg/70">
              <span ref={movesEl}>0</span>
              <span className="ml-0.5 text-sm font-semibold">회</span>
            </p>
          </div>
          <div className="min-w-0">
            <p className="text-[11px] text-fg/50">화면 상태 갱신</p>
            <p
              className={`mt-0.5 text-xl leading-tight font-bold tabular-nums ${
                mode === "before" ? "text-accent" : "text-(--pa)"
              }`}
            >
              <span ref={updatesEl}>0</span>
              <span className="ml-0.5 text-sm font-semibold">회</span>
            </p>
          </div>
          <span className="ml-auto">
            <DemoButton tone="primary" onClick={play} disabled={playing}>
              자동으로 움직이기
            </DemoButton>
          </span>
        </div>
      }
    >
      <DemoHint>
        지도를 끌거나 자동으로 움직이기를 누르면, 움직이는 동안 주변 화면 요소가 얼마나 다시
        그려지는지 주황색 깜빡임으로 볼 수 있음
      </DemoHint>

      <div
        role="application"
        aria-label="끌어서 움직이는 지도"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        className="relative mt-3 h-40 cursor-grab touch-pan-y overflow-hidden rounded-xl border border-line bg-[#0a1122] select-none active:cursor-grabbing sm:h-44"
      >
        <div
          ref={layer}
          className="absolute -inset-24 will-change-transform"
          style={{ transform: place(view.x, view.y) }}
        >
          <div
            className="absolute inset-0 opacity-70"
            style={{
              backgroundImage:
                "linear-gradient(rgb(255 255 255 / 0.06) 1px, transparent 1px), linear-gradient(90deg, rgb(255 255 255 / 0.06) 1px, transparent 1px)",
              backgroundSize: "32px 32px",
            }}
          />
          <svg
            viewBox="0 0 600 400"
            preserveAspectRatio="xMidYMid slice"
            className="absolute inset-0 size-full"
            aria-hidden="true"
          >
            <path
              d="M-20 250 C 120 190, 190 300, 320 220 S 520 120, 640 170"
              fill="none"
              stroke="var(--pa)"
              strokeOpacity="0.55"
              strokeWidth="3"
            />
            <path
              d="M150 -20 C 190 110, 260 150, 250 260 S 330 380, 300 430"
              fill="none"
              stroke="var(--accent-2)"
              strokeOpacity="0.4"
              strokeWidth="3"
            />
            {[
              [118, 214],
              [212, 248],
              [318, 221],
              [404, 176],
              [498, 140],
              [236, 150],
              [258, 290],
            ].map(([cx, cy]) => (
              <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="6" fill="var(--pa)" />
            ))}
            <circle cx="352" cy="204" r="7" fill="var(--accent)" />
            <circle cx="352" cy="204" r="14" fill="none" stroke="var(--accent)" strokeOpacity="0.5" />
          </svg>
        </div>
        <span className="pointer-events-none absolute bottom-2 left-2 rounded bg-ink/80 px-1.5 py-0.5 text-[10px] text-fg/55">
          끌어서 이동
        </span>
      </div>

      <div className="mt-2 grid grid-cols-3 gap-2">
        {WIDGETS.map((name) => (
          <Widget key={name} name={name} view={view} />
        ))}
      </div>

      <div className="mt-3">
        <DemoStatus warn={mode === "before"}>
          {mode === "before"
            ? "움직일 때마다 화면 상태를 바꿔, 지도와 무관한 화면 요소까지 매번 다시 그려짐"
            : "움직이는 동안에는 지도만 옮기고, 움직임이 끝났을 때 화면 상태에 한 번만 반영함"}
        </DemoStatus>
      </div>
    </DemoFrame>
  );
}

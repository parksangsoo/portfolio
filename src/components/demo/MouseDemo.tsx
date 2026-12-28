"use client";

import {
  memo,
  useCallback,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type PointerEvent,
  type ReactNode,
  type RefObject,
} from "react";
import {
  DemoButton,
  DemoFrame,
  DemoHint,
  DemoStatus,
  ModeSwitch,
  RenderBox,
  useRenderFlash,
  useTally,
  type Mode,
} from "./kit";

type Coords = { lat: number; lng: number };
type Listener = (coords: Coords) => void;
type Emitter = { emit: Listener; on: (listener: Listener) => () => void };

/** 지도의 mousemove 이벤트 역할 */
function createEmitter(): Emitter {
  const listeners = new Set<Listener>();
  return {
    emit: (coords) => listeners.forEach((listener) => listener(coords)),
    on: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

/** 지도 영역 안의 위치(0~1)를 예시 좌표로 바꾼다 */
const toCoords = (x: number, y: number): Coords => ({ lat: 36 - y * 4, lng: 126 + x * 8 });

function CoordsBox({ coords }: { coords: Coords | null }) {
  return (
    <RenderBox className="rounded-lg border border-(--pa)/35 bg-(--pa)/8 px-2.5 py-2">
      <p className="text-[11px] font-semibold text-fg/80">좌표 표시</p>
      <p className="mt-1 font-mono text-[10.5px] text-(--pa)">
        {coords ? `${coords.lat.toFixed(3)}, ${coords.lng.toFixed(3)}` : "-"}
      </p>
    </RenderBox>
  );
}

/** 개선 후: 좌표 상태와 이벤트 구독을 이 컴포넌트 안에 둔다 */
function CursorCoordinates({ emitter }: { emitter: Emitter }) {
  const [coords, setCoords] = useState<Coords | null>(null);
  useEffect(() => emitter.on(setCoords), [emitter]);
  return <CoordsBox coords={coords} />;
}

function Block({ name }: { name: string }) {
  return (
    <RenderBox className="rounded-lg border border-line bg-white/[0.03] px-2.5 py-2">
      <p className="text-[11px] font-semibold text-fg/75">{name}</p>
      <div className="mt-1.5 space-y-1" aria-hidden="true">
        <span className="block h-1 w-4/5 rounded bg-fg/12" />
        <span className="block h-1 w-3/5 rounded bg-fg/8" />
      </div>
    </RenderBox>
  );
}

type MapProps = {
  onMove: (x: number, y: number) => void;
  cursorRef: RefObject<HTMLSpanElement | null>;
};

function MapArea({ onMove, cursorRef }: MapProps) {
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    onMove(
      Math.min(Math.max((event.clientX - rect.left) / rect.width, 0), 1),
      Math.min(Math.max((event.clientY - rect.top) / rect.height, 0), 1),
    );
  };
  return (
    <div
      onPointerMove={onPointerMove}
      className="relative h-24 cursor-crosshair overflow-hidden rounded-lg border border-line bg-[#0a1122] sm:h-28"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-70"
        style={{
          backgroundImage:
            "linear-gradient(rgb(255 255 255 / 0.06) 1px, transparent 1px), linear-gradient(90deg, rgb(255 255 255 / 0.06) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />
      <span className="pointer-events-none absolute bottom-1.5 left-2 text-[10px] text-fg/45">
        지도 영역 · 마우스를 움직여 보기
      </span>
      <span
        ref={cursorRef}
        aria-hidden="true"
        className="pointer-events-none absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-(--pa) opacity-0 shadow-[0_0_12px_var(--pa)]"
      />
    </div>
  );
}

/** 지도 페이지의 화면 구성. 페이지가 다시 그려지면 안의 요소도 모두 다시 그려진다 */
function PageLayout({
  coords,
  onRender,
  ...map
}: MapProps & { coords: ReactNode; onRender: () => void }) {
  const ref = useRenderFlash<HTMLDivElement>(onRender);
  return (
    <div ref={ref} className="rounded-xl border border-line p-2">
      <p className="px-1 pb-1.5 text-[10.5px] font-semibold text-fg/45">지도 페이지</p>
      <div className="grid grid-cols-3 gap-2">
        <Block name="메뉴" />
        <Block name="선박 목록" />
        <Block name="상세 레이어" />
      </div>
      <div className="mt-2">
        <MapArea {...map} />
      </div>
      <div className="mt-2 grid grid-cols-2 gap-2">
        <Block name="범례" />
        {coords}
      </div>
    </div>
  );
}

type PageProps = MapProps & { emitter: Emitter; onRender: () => void };

/** 개선 전: 좌표 상태가 페이지에 있어 마우스가 움직일 때마다 페이지 전체가 다시 그려진다 */
const PageBefore = memo(function PageBefore({ emitter, ...rest }: PageProps) {
  const [coords, setCoords] = useState<Coords | null>(null);
  useEffect(() => emitter.on(setCoords), [emitter]);
  return <PageLayout coords={<CoordsBox coords={coords} />} {...rest} />;
});

/** 개선 후: 페이지는 좌표를 모르고, 좌표 표시 컴포넌트만 다시 그려진다 */
const PageAfter = memo(function PageAfter({ emitter, ...rest }: PageProps) {
  return <PageLayout coords={<CursorCoordinates emitter={emitter} />} {...rest} />;
});

const AUTO_MOVES = 100;

/** 마우스 좌표 상태를 페이지에 둘 때와 좌표 표시 컴포넌트에 둘 때 */
export default function MouseDemo() {
  const [mode, setMode] = useState<Mode>("before");
  const [emitter] = useState(createEmitter);
  const [playing, setPlaying] = useState(false);
  const cursor = useRef<HTMLSpanElement>(null);
  /** 자동 이동 중에는 실제 마우스 이동을 세지 않는다 */
  const auto = useRef(false);
  const [movesEl, addMove, resetMoves] = useTally();
  const [rendersEl, addRender, resetRenders] = useTally();

  const moveTo = useCallback(
    (x: number, y: number) => {
      if (cursor.current) {
        cursor.current.style.left = `${x * 100}%`;
        cursor.current.style.top = `${y * 100}%`;
        cursor.current.style.opacity = "1";
      }
      addMove();
      emitter.emit(toCoords(x, y));
    },
    [emitter, addMove],
  );

  const onPointer = useCallback(
    (x: number, y: number) => {
      if (!auto.current) moveTo(x, y);
    },
    [moveTo],
  );

  // 자동 이동: 프레임마다 한 번씩, 모두 100번 움직인다
  const autoStep = useEffectEvent((step: number) => {
    const t = step / AUTO_MOVES;
    moveTo(0.5 + Math.sin(t * Math.PI * 2) * 0.38, 0.5 + Math.sin(t * Math.PI * 4) * 0.3);
    if (step >= AUTO_MOVES) {
      auto.current = false;
      setPlaying(false);
    }
  });

  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let step = 0;
    const tick = () => {
      step += 1;
      autoStep(step);
      if (step < AUTO_MOVES) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  const resetCounts = () => {
    resetMoves();
    resetRenders();
  };

  const changeMode = (next: Mode) => {
    resetCounts();
    setMode(next);
  };

  const play = () => {
    auto.current = true;
    resetCounts();
    setPlaying(true);
  };

  const Page = mode === "before" ? PageBefore : PageAfter;

  return (
    <DemoFrame
      title="마우스를 움직일 때 다시 그려지는 범위"
      toolbar={<ModeSwitch mode={mode} onChange={changeMode} disabled={playing} />}
      footer={
        <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
          <div className="min-w-0">
            <p className="text-[11px] text-fg/50">마우스 이동</p>
            <p className="mt-0.5 text-xl leading-tight font-bold tabular-nums text-fg/70">
              <span ref={movesEl}>0</span>
              <span className="ml-0.5 text-sm font-semibold">회</span>
            </p>
          </div>
          <div className="min-w-0">
            <p className="text-[11px] text-fg/50">지도 페이지 리렌더링</p>
            <p
              className={`mt-0.5 text-xl leading-tight font-bold tabular-nums ${
                mode === "before" ? "text-accent" : "text-(--pa)"
              }`}
            >
              <span ref={rendersEl}>0</span>
              <span className="ml-0.5 text-sm font-semibold">회</span>
            </p>
          </div>
          <span className="ml-auto">
            <DemoButton tone="primary" onClick={play} disabled={playing}>
              자동으로 {AUTO_MOVES}회 이동
            </DemoButton>
          </span>
        </div>
      }
    >
      <DemoHint>
        지도 영역에서 마우스를 움직이거나 자동 이동을 누르면, 다시 그려진 부분이 주황색으로
        깜빡임
      </DemoHint>
      <div className="mt-3">
        <Page
          key={mode}
          emitter={emitter}
          onMove={onPointer}
          cursorRef={cursor}
          onRender={addRender}
        />
      </div>
      <div className="mt-3">
        <DemoStatus warn={mode === "before"}>
          {mode === "before"
            ? "좌표 상태가 페이지에 있어, 마우스를 움직일 때마다 메뉴·목록·상세 레이어까지 페이지 전체가 다시 그려짐"
            : "좌표 상태와 이벤트 구독을 좌표 표시 컴포넌트로 내려, 그 부분만 다시 그려짐"}
        </DemoStatus>
      </div>
    </DemoFrame>
  );
}

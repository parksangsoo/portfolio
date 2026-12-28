"use client";

import dynamic from "next/dynamic";
import {
  Suspense,
  startTransition,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ComponentType,
} from "react";
import type { DemoKey } from "@/data/projects";

type Entry = {
  Demo: ComponentType;
  /** 데모가 차지하는 높이(px): [좁은 화면, 넓은 화면]. 코드를 받아 오기 전에 자리를 잡아 둔다 */
  height: readonly [number, number];
};

/** 데모는 탭을 열고 그 자리에 머물렀을 때 코드를 받아 온다 */
const demos: Record<DemoKey, Entry> = {
  sse: { Demo: dynamic(() => import("./SseDemo")), height: [563, 548] },
  "map-frames": { Demo: dynamic(() => import("./MapFramesDemo")), height: [572, 486] },
  "state-sync": { Demo: dynamic(() => import("./StateSyncDemo")), height: [665, 421] },
  "list-reuse": { Demo: dynamic(() => import("./ListReuseDemo")), height: [703, 521] },
  "subscribe-hook": {
    Demo: dynamic(() => import("./SubscribeDemo").then((mod) => mod.SubscribeHookDemo)),
    height: [702, 409],
  },
  "subscribe-values": {
    Demo: dynamic(() => import("./SubscribeDemo").then((mod) => mod.SubscribeValuesDemo)),
    height: [702, 409],
  },
  qty: { Demo: dynamic(() => import("./QtyDemo")), height: [659, 664] },
  zoom: { Demo: dynamic(() => import("./ZoomDemo")), height: [424, 538] },
  mouse: { Demo: dynamic(() => import("./MouseDemo")), height: [632, 523] },
  timer: { Demo: dynamic(() => import("./TimerDemo")), height: [622, 478] },
  dateline: { Demo: dynamic(() => import("./DatelineDemo")), height: [476, 525] },
  domain: { Demo: dynamic(() => import("./DomainDemo")), height: [511, 634] },
  pipeline: { Demo: dynamic(() => import("./PipelineDemo")), height: [433, 322] },
  cadence: { Demo: dynamic(() => import("./CadenceDemo")), height: [622, 539] },
  session: { Demo: dynamic(() => import("./SessionDemo")), height: [588, 355] },
  pricing: { Demo: dynamic(() => import("./PricingDemo")), height: [706, 452] },
  "set-lookup": { Demo: dynamic(() => import("./SetLookupDemo")), height: [437, 319] },
  deadline: { Demo: dynamic(() => import("./DeadlineDemo")), height: [515, 404] },
  "min-amount": { Demo: dynamic(() => import("./MinAmountDemo")), height: [535, 321] },
  warehouse: { Demo: dynamic(() => import("./WarehouseDemo")), height: [678, 409] },
  "hex-layers": { Demo: dynamic(() => import("./HexLayersDemo")), height: [626, 454] },
  avg: { Demo: dynamic(() => import("./AvgDemo")), height: [525, 364] },
  i18n: { Demo: dynamic(() => import("./I18nDemo")), height: [520, 395] },
  eez: { Demo: dynamic(() => import("./EezDemo")), height: [488, 556] },
};

/** 스크롤로 지나치기만 하는 경우에는 불러오지 않도록, 이만큼 머물러야 불러온다 */
const DWELL = 160;

function Placeholder({ height }: { height: readonly [number, number] }) {
  return (
    <div
      aria-hidden="true"
      style={{ "--h": `${height[0]}px`, "--h-wide": `${height[1]}px` } as CSSProperties}
      className="flex h-(--h) items-center justify-center rounded-2xl border border-(--pa)/20 bg-ink/60 text-xs text-fg/35 sm:h-(--h-wide)"
    >
      데모를 불러오는 중
    </div>
  );
}

/** 구현 내용 하나에 붙는 데모 자리 */
export default function DemoSlot({ demo }: { demo: DemoKey }) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const { Demo, height } = demos[demo];

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const io = new IntersectionObserver(
      (entries) => {
        clearTimeout(timer);
        if (!entries[entries.length - 1].isIntersecting) return;
        timer = setTimeout(() => {
          io.disconnect();
          startTransition(() => setNear(true));
        }, DWELL);
      },
      { rootMargin: "240px 0px" },
    );
    io.observe(el);
    return () => {
      clearTimeout(timer);
      io.disconnect();
    };
  }, []);

  return (
    <div ref={ref} data-demo-slot className="print-hidden -mx-2 sm:mx-0">
      {near ? (
        <Suspense fallback={<Placeholder height={height} />}>
          <Demo />
        </Suspense>
      ) : (
        <Placeholder height={height} />
      )}
      <p className="mt-2 px-2 text-[11px] leading-relaxed text-fg/40 sm:px-0">
        원리를 보여 주려고 단순하게 만든 데모이며, 실제 서비스의 화면이나 데이터가 아님
      </p>
    </div>
  );
}

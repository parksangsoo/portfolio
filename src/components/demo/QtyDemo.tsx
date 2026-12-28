"use client";

import { memo, useRef, useState, useSyncExternalStore } from "react";
import {
  DemoButton,
  DemoFrame,
  DemoHint,
  DemoStatus,
  ModeSwitch,
  useRenderFlash,
  useTally,
  type Mode,
} from "./kit";

const COUNT = 100;
/** 예시 단가(원) */
const PRICE = 1200;

type AmountStore = {
  get: () => readonly number[];
  set: (index: number, amount: number) => void;
  subscribe: (listener: () => void) => () => void;
};

/** 상품별 금액 목록을 담는 전역 상태 */
function createAmountStore(): AmountStore {
  let amounts: readonly number[] = Array.from({ length: COUNT }, () => 0);
  const listeners = new Set<() => void>();
  return {
    get: () => amounts,
    // 직전 목록을 받아 한 항목만 바꾼 새 목록을 만든다
    set: (index, amount) => {
      amounts = amounts.map((value, i) => (i === index ? amount : value));
      listeners.forEach((listener) => listener());
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

type TileProps = { index: number; store: AmountStore; onRender: () => void };

function TileView({ index, store, onRender }: TileProps) {
  const [quantity, setQuantity] = useState(0);
  const ref = useRenderFlash<HTMLButtonElement>(onRender);
  const add = () => {
    setQuantity(quantity + 1);
    store.set(index, (quantity + 1) * PRICE);
  };
  return (
    <button
      ref={ref}
      type="button"
      tabIndex={-1}
      onClick={add}
      aria-label={`상품 ${index + 1} 수량 올리기`}
      className={`flex aspect-square items-center justify-center rounded-[5px] border text-[10px] font-bold tabular-nums transition-colors ${
        quantity > 0
          ? "border-(--pa)/60 bg-(--pa)/18 text-(--pa)"
          : "border-line bg-white/[0.07] text-transparent hover:border-fg/40"
      }`}
    >
      {quantity}
    </button>
  );
}

/** 개선 전: 금액 목록을 읽지 않는데도 목록 전체를 구독한다 */
const TileBefore = memo(function TileBefore(props: TileProps) {
  useSyncExternalStore(props.store.subscribe, props.store.get, props.store.get);
  return <TileView {...props} />;
});

/** 개선 후: 금액 목록을 구독하지 않고 바꾸기만 한다 */
const TileAfter = memo(function TileAfter(props: TileProps) {
  return <TileView {...props} />;
});

function Total({ store }: { store: AmountStore }) {
  const total = useSyncExternalStore(
    store.subscribe,
    () => store.get().reduce((sum, amount) => sum + amount, 0),
    () => 0,
  );
  return <>{total.toLocaleString("ko-KR")}</>;
}

const INDEXES = Array.from({ length: COUNT }, (_, index) => index);

/** 상품 하나의 수량을 올렸을 때 다른 상품 컴포넌트까지 다시 그려지는지 */
export default function QtyDemo() {
  const [mode, setMode] = useState<Mode>("before");
  const [store, setStore] = useState(createAmountStore);
  const grid = useRef<HTMLDivElement>(null);
  const [countEl, addCount, resetCount] = useTally();
  const Tile = mode === "before" ? TileBefore : TileAfter;

  const changeMode = (next: Mode) => {
    resetCount();
    setStore(createAmountStore());
    setMode(next);
  };

  /** 아무 상품이나 하나 골라 누른다 (키보드 사용자를 위한 버튼) */
  const pressRandom = () => {
    const tiles = grid.current?.querySelectorAll("button");
    if (!tiles?.length) return;
    tiles[Math.floor(Math.random() * tiles.length)].click();
  };

  return (
    <DemoFrame
      title="수량을 한 번 올렸을 때 다시 그려지는 상품 컴포넌트"
      toolbar={<ModeSwitch mode={mode} onChange={changeMode} />}
      footer={
        <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
          <div className="min-w-0">
            <p className="text-[11px] text-fg/72">방금 한 번에 다시 그려진 상품</p>
            <p
              className={`mt-0.5 text-xl leading-tight font-bold tabular-nums ${
                mode === "before" ? "text-accent" : "text-(--pa)"
              }`}
            >
              <span ref={countEl}>0</span>
              <span className="ml-1 text-sm font-semibold text-fg/68">/ {COUNT}</span>
            </p>
          </div>
          <div className="min-w-0">
            <p className="text-[11px] text-fg/72">주문 합계</p>
            <p className="mt-0.5 text-xl leading-tight font-bold tabular-nums text-fg/88">
              <Total store={store} />
              <span className="ml-0.5 text-sm font-semibold">원</span>
            </p>
          </div>
          <span className="ml-auto">
            <DemoButton tone="primary" onClick={pressRandom}>
              아무 상품 수량 올리기
            </DemoButton>
          </span>
        </div>
      }
    >
      <DemoHint>
        칸 하나가 상품 하나임. 칸을 누르면 그 상품의 수량이 올라가고, 다시 그려진 상품이
        주황색으로 깜빡임
      </DemoHint>
      <div
        key={mode}
        ref={grid}
        onClickCapture={resetCount}
        className="mx-auto mt-3 grid max-w-[26rem] grid-cols-10 gap-[3px] sm:gap-1"
      >
        {INDEXES.map((index) => (
          <Tile key={index} index={index} store={store} onRender={addCount} />
        ))}
      </div>
      <div className="mt-3">
        <DemoStatus warn={mode === "before"}>
          {mode === "before"
            ? "상품 컴포넌트마다 금액 목록 전체를 구독해, 한 상품의 수량만 바꿔도 100개가 모두 다시 그려짐"
            : "상품 컴포넌트는 금액 목록을 바꾸기만 하고 구독하지 않아, 누른 상품 하나만 자기 수량 때문에 다시 그려짐"}
        </DemoStatus>
      </div>
    </DemoFrame>
  );
}

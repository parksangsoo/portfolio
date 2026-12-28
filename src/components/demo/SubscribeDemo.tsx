"use client";

import { memo, useState, useSyncExternalStore } from "react";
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

type Values = Record<string, string>;

type Store = {
  get: () => Values;
  set: (key: string, value: string) => void;
  subscribe: (listener: () => void) => () => void;
};

/** 값 여러 개를 담는 작은 전역 상태 */
function createStore(initial: Values): Store {
  let state = initial;
  const listeners = new Set<() => void>();
  return {
    get: () => state,
    set: (key, value) => {
      state = { ...state, [key]: value };
      listeners.forEach((listener) => listener());
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

const SEPARATOR = "\u0001";

/** 개선 전: 모든 값을 한꺼번에 구독하는 공통 훅. 어떤 값이 바뀌어도 다시 그려진다 */
function useEverything(store: Store) {
  return useSyncExternalStore(store.subscribe, store.get, store.get);
}

/** 개선 후: 쓰는 값만 구독하는 훅. 그 값이 바뀔 때만 다시 그려진다 */
function usePicked(store: Store, keys: readonly string[]) {
  const snapshot = () => keys.map((key) => store.get()[key]).join(SEPARATOR);
  const joined = useSyncExternalStore(store.subscribe, snapshot, snapshot);
  return keys.length ? joined.split(SEPARATOR) : [];
}

type CellDef = {
  label: string;
  /** 이 화면 요소가 실제로 쓰는 값 */
  reads: readonly string[];
};

type ActionDef = { label: string; key: string; values: readonly string[] };

type Config = {
  title: string;
  hint: string;
  initial: Values;
  cells: readonly CellDef[];
  actions: readonly ActionDef[];
  before: string;
  after: string;
};

type CellProps = { store: Store; def: CellDef; onRender: () => void };

function CellView({
  def,
  values,
  scope,
  onRender,
}: {
  def: CellDef;
  values: string[];
  scope: string;
  onRender: () => void;
}) {
  return (
    <RenderBox
      onRender={onRender}
      className="min-w-0 rounded-lg border border-line bg-white/[0.055] px-2.5 py-2"
    >
      <p className="truncate text-xs font-semibold text-fg/94">{def.label}</p>
      <p className="mt-1 truncate text-[10.5px] text-fg/68">{scope}</p>
      <p
        className={`mt-1.5 truncate text-[11px] font-medium ${
          values.length ? "text-(--pa)" : "text-fg/65"
        }`}
      >
        {values.length ? values.join(" · ") : "값을 읽지 않음"}
      </p>
    </RenderBox>
  );
}

const CellBefore = memo(function CellBefore({ store, def, onRender }: CellProps) {
  const all = useEverything(store);
  return (
    <CellView
      def={def}
      values={def.reads.map((key) => all[key])}
      scope="구독: 전부"
      onRender={onRender}
    />
  );
});

const CellAfter = memo(function CellAfter({ store, def, onRender }: CellProps) {
  const values = usePicked(store, def.reads);
  return (
    <CellView
      def={def}
      values={values}
      scope={def.reads.length ? `구독: ${def.reads.join(", ")}` : "구독 없음"}
      onRender={onRender}
    />
  );
});

/** 전역 상태의 값 하나를 바꿨을 때 어느 화면 요소가 다시 그려지는지 보여 준다 */
function SubscribeDemo({ config }: { config: Config }) {
  const [mode, setMode] = useState<Mode>("before");
  const [store] = useState(() => createStore(config.initial));
  const [countEl, addCount, resetCount] = useTally();
  const Cell = mode === "before" ? CellBefore : CellAfter;

  const change = (action: ActionDef) => {
    const current = store.get()[action.key];
    const index = action.values.indexOf(current);
    resetCount();
    store.set(action.key, action.values[(index + 1) % action.values.length]);
  };

  const changeMode = (next: Mode) => {
    resetCount();
    setMode(next);
  };

  return (
    <DemoFrame
      title={config.title}
      toolbar={<ModeSwitch mode={mode} onChange={changeMode} />}
      footer={
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <div className="min-w-0">
            <p className="text-[11px] text-fg/72">방금 변경으로 다시 그려진 화면 요소</p>
            <p
              className={`mt-0.5 text-xl leading-tight font-bold tabular-nums ${
                mode === "before" ? "text-accent" : "text-(--pa)"
              }`}
            >
              <span ref={countEl}>0</span>
              <span className="ml-1 text-sm font-semibold text-fg/68">/ {config.cells.length}</span>
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {config.actions.map((action) => (
              <DemoButton key={action.key} tone="primary" onClick={() => change(action)}>
                {action.label}
              </DemoButton>
            ))}
          </div>
        </div>
      }
    >
      <DemoHint>{config.hint}</DemoHint>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {config.cells.map((def) => (
          <Cell key={def.label} store={store} def={def} onRender={addCount} />
        ))}
      </div>
      <div className="mt-3">
        <DemoStatus warn={mode === "before"}>
          {mode === "before" ? config.before : config.after}
        </DemoStatus>
      </div>
    </DemoFrame>
  );
}

const MENU: Config = {
  title: "값 하나를 바꿨을 때 다시 그려지는 범위",
  hint: "아래 버튼으로 값 하나를 바꾸면, 다시 그려진 화면 요소가 주황색으로 깜빡임",
  initial: {
    업장: "가 업장",
    납품일: "3일",
    창고: "1창고",
    "금지 자재": "2건",
    "행사 품목": "5건",
    "정산 금액": "120만 원",
  },
  cells: [
    { label: "업장 선택", reads: ["업장"] },
    { label: "납품 예정일", reads: ["납품일"] },
    { label: "상품 목록", reads: ["업장", "납품일"] },
    { label: "창고 선택", reads: ["창고"] },
    { label: "금지 자재 표시", reads: ["금지 자재"] },
    { label: "행사 품목", reads: ["행사 품목"] },
    { label: "정산 금액", reads: ["정산 금액"] },
    { label: "공지 사항", reads: [] },
  ],
  actions: [
    { label: "창고 변경", key: "창고", values: ["1창고", "2창고"] },
    { label: "행사 품목 변경", key: "행사 품목", values: ["5건", "6건", "7건"] },
    { label: "정산 금액 변경", key: "정산 금액", values: ["120만 원", "135만 원", "150만 원"] },
  ],
  before:
    "모든 화면 요소가 전체 상태를 구독하는 공통 훅 하나를 써서, 값 하나만 바뀌어도 전부 다시 그려짐",
  after: "화면 요소마다 쓰는 값만 구독해, 그 값을 쓰는 곳만 다시 그려짐",
};

const SELECT: Config = {
  title: "업장·납품 예정일을 골랐을 때 다시 그려지는 범위",
  hint: "업장이나 납품 예정일을 바꾸면, 다시 그려진 화면 요소가 주황색으로 깜빡임",
  initial: { "선택 업장": "가 업장", "납품 예정일": "3일" },
  cells: [
    { label: "업장 선택 상자", reads: ["선택 업장"] },
    { label: "화면 위 업장 이름", reads: ["선택 업장"] },
    { label: "납품 예정일 선택", reads: ["납품 예정일"] },
    { label: "납품 안내 문구", reads: ["납품 예정일"] },
    { label: "상품 단가", reads: ["선택 업장", "납품 예정일"] },
    { label: "업장 초기화 버튼", reads: [] },
    { label: "납품일 초기화 버튼", reads: [] },
    { label: "검색 입력", reads: [] },
  ],
  actions: [
    { label: "업장 선택", key: "선택 업장", values: ["가 업장", "나 업장", "다 업장"] },
    { label: "납품 예정일 선택", key: "납품 예정일", values: ["3일", "4일", "5일"] },
  ],
  before:
    "업장 훅 하나가 여러 값을 한꺼번에 구독해, 값을 바꾸기만 하거나 다른 값만 쓰는 곳까지 다시 그려짐",
  after:
    "값 하나당 훅 하나로 나누고 바꾸기만 하는 곳은 구독이 없는 set 전용 훅을 써서, 그 값을 읽는 곳만 다시 그려짐",
};

/** 식자재 메뉴: 공통 훅 하나가 모든 상태를 구독하던 구조 */
export function SubscribeHookDemo() {
  return <SubscribeDemo config={MENU} />;
}

/** 발주 화면: 업장 훅을 값 단위로 나눈 구조 */
export function SubscribeValuesDemo() {
  return <SubscribeDemo config={SELECT} />;
}

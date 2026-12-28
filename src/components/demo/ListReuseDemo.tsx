"use client";

import { memo, useState } from "react";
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

type Item = { id: number; kind: "SOS" | "돌발"; status: string };

const STATUSES = ["접수", "출동", "현장 도착", "처리 중"];
const MAX_ITEMS = 6;

const same = (a: Item, b: Item) => a.id === b.id && a.kind === b.kind && a.status === b.status;

/** 개선 전: 같은 위치끼리 비교한다. 맨 앞에 한 건이 끼면 뒤의 항목이 모두 어긋난다 */
function shareByPosition(prev: Item[], next: Item[]) {
  const merged = next.map((item, index) =>
    prev[index] && same(prev[index], item) ? prev[index] : item,
  );
  const unchanged = merged.length === prev.length && merged.every((item, i) => item === prev[i]);
  return unchanged ? prev : merged;
}

/** 개선 후: ID로 찾아 내용이 같으면 이전 객체를 그대로 쓴다. 전체가 같으면 이전 배열을 돌려준다 */
function reuseById(prev: Item[], next: Item[]) {
  const byId = new Map(prev.map((item) => [item.id, item]));
  const merged = next.map((item) => {
    const old = byId.get(item.id);
    return old && same(old, item) ? old : item;
  });
  const unchanged = merged.length === prev.length && merged.every((item, i) => item === prev[i]);
  return unchanged ? prev : merged;
}

/** 서버가 보낸 것처럼 모든 항목을 새 객체로 만든다 */
const fromServer = (items: Item[]) => items.map((item) => ({ ...item }));

/** 이벤트 카드. 넘겨받은 항목이 이전과 같은 객체면 다시 그려지지 않는다 */
const EventCard = memo(function EventCard({
  item,
  onRender,
}: {
  item: Item;
  onRender: () => void;
}) {
  return (
    <RenderBox
      onRender={onRender}
      className="animate-feed-in flex items-center gap-2 rounded-lg border border-line bg-white/[0.055] px-3 py-2 text-xs"
    >
      <span
        className={`size-1.5 shrink-0 rounded-full ${
          item.kind === "SOS" ? "bg-accent" : "bg-accent-2"
        }`}
      />
      <span className="font-semibold text-fg/94">{item.kind}</span>
      <span className="font-mono text-[10.5px] text-fg/65">{String(item.id).padStart(2, "0")}</span>
      <span className="ml-auto rounded bg-white/10 px-1.5 py-0.5 text-[10.5px] text-fg/81">
        {item.status}
      </span>
    </RenderBox>
  );
});

const seed: Item[] = [
  { id: 4, kind: "SOS", status: "접수" },
  { id: 3, kind: "돌발", status: "출동" },
  { id: 2, kind: "SOS", status: "현장 도착" },
  { id: 1, kind: "돌발", status: "처리 중" },
];

/** 서버가 전체 목록을 새로 보낼 때, 바뀌지 않은 항목의 카드까지 다시 그려지는지 */
export default function ListReuseDemo() {
  const [mode, setMode] = useState<Mode>("before");
  const [list, setList] = useState(seed);
  const [nextId, setNextId] = useState(5);
  const [note, setNote] = useState("아래 버튼을 누르면 서버가 전체 목록을 새로 보냄");
  const [countEl, addCount, resetCount] = useTally();

  /** 서버가 보낸 새 목록을 받아 화면 목록에 반영한다 */
  const receive = (payload: Item[], message: string) => {
    resetCount();
    setList(mode === "before" ? shareByPosition(list, payload) : reuseById(list, payload));
    setNote(message);
  };

  const addEvent = () => {
    const item: Item = { id: nextId, kind: nextId % 2 === 0 ? "SOS" : "돌발", status: "접수" };
    setNextId(nextId + 1);
    receive(
      [item, ...fromServer(list)].slice(0, MAX_ITEMS),
      "맨 앞에 한 건이 추가된 목록을 받음",
    );
  };

  const advance = () => {
    const target = list[Math.min(1, list.length - 1)];
    const index = STATUSES.indexOf(target.status);
    receive(
      fromServer(list).map((item) =>
        item.id === target.id
          ? { ...item, status: STATUSES[(index + 1) % STATUSES.length] }
          : item,
      ),
      `${target.kind} ${String(target.id).padStart(2, "0")}의 상태만 바뀐 목록을 받음`,
    );
  };

  const changeMode = (next: Mode) => {
    resetCount();
    setMode(next);
    setNote("아래 버튼을 누르면 서버가 전체 목록을 새로 보냄");
  };

  return (
    <DemoFrame
      title="전체 목록을 새로 받았을 때 다시 그려지는 카드"
      toolbar={<ModeSwitch mode={mode} onChange={changeMode} />}
      footer={
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <div className="min-w-0">
            <p className="text-[11px] text-fg/72">다시 그려진 기존 카드</p>
            <p
              className={`mt-0.5 text-xl leading-tight font-bold tabular-nums ${
                mode === "before" ? "text-accent" : "text-(--pa)"
              }`}
            >
              <span ref={countEl}>0</span>
              <span className="ml-0.5 text-sm font-semibold">개</span>
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <DemoButton tone="primary" onClick={addEvent}>
              한 건 추가
            </DemoButton>
            <DemoButton onClick={advance} disabled={list.length === 0}>
              한 건 상태 변경
            </DemoButton>
            <DemoButton onClick={() => receive(fromServer(list), "내용이 같은 목록을 다시 받음")}>
              같은 목록 다시 받기
            </DemoButton>
          </div>
        </div>
      }
    >
      <DemoHint>
        서버는 한 건만 바뀌어도 전체 목록을 새로 보냄. 버튼을 누른 뒤 이미 있던 카드 가운데 다시
        그려진 카드가 주황색으로 깜빡임
      </DemoHint>
      <ul className="mt-3 grid min-h-[15.5rem] content-start gap-1.5">
        {list.map((item) => (
          <li key={item.id}>
            <EventCard item={item} onRender={addCount} />
          </li>
        ))}
      </ul>
      <div className="mt-3 space-y-2">
        <p className="text-[11px] text-fg/75" aria-live="polite">
          {note}
        </p>
        <DemoStatus warn={mode === "before"}>
          {mode === "before"
            ? "같은 위치의 항목끼리 비교해, 맨 앞에 한 건만 추가되어도 뒤의 항목이 모두 바뀐 것으로 처리됨"
            : "ID로 이전 목록에서 찾아 내용이 같으면 이전 객체를 그대로 써서, 바뀐 카드만 다시 그려짐"}
        </DemoStatus>
      </div>
    </DemoFrame>
  );
}

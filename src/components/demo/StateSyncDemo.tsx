"use client";

import { useState } from "react";
import { DemoButton, DemoFrame, DemoHint, DemoStatus, Segmented } from "./kit";

type Item = { id: number; kind: "SOS" | "돌발"; area: string; status: string };

const STATUSES = ["접수", "출동", "현장 도착", "처리 중"];

const seed: Item[] = [
  { id: 3, kind: "SOS", area: "1구역", status: "접수" },
  { id: 2, kind: "돌발", area: "2구역", status: "출동" },
  { id: 1, kind: "SOS", area: "3구역", status: "현장 도착" },
];

type Keep = "copy" | "id";

const KEEP_OPTIONS = [
  { value: "copy", label: "선택한 건을 복사", tone: "warn" },
  { value: "id", label: "ID만 저장" },
] as const;

/** 선택한 건을 통째로 복사해 둘 때와 ID만 둘 때, 목록이 갱신된 뒤 상세 창의 내용 */
export default function StateSyncDemo() {
  const [keep, setKeep] = useState<Keep>("copy");
  /** 서버에서 받은 목록 (캐시 역할) */
  const [list, setList] = useState(seed);
  /** 전역 상태에 둔 선택 정보: 복사 방식은 건 전체, ID 방식은 ID만 쓴다 */
  const [selected, setSelected] = useState<Item>(seed[0]);
  const [updates, setUpdates] = useState(0);

  const fromList = list.find((item) => item.id === selected.id);
  const detail = keep === "copy" ? selected : fromList;
  const mismatch = !!detail && !!fromList && detail.status !== fromList.status;

  /** 서버가 선택한 건의 상태만 바뀐 새 목록을 보낸다 */
  const receive = () => {
    setList(
      list.map((item) =>
        item.id === selected.id
          ? { ...item, status: STATUSES[(STATUSES.indexOf(item.status) + 1) % STATUSES.length] }
          : { ...item },
      ),
    );
    setUpdates(updates + 1);
  };

  const changeKeep = (next: Keep) => {
    setKeep(next);
    setList(seed);
    setSelected(seed[0]);
    setUpdates(0);
  };

  return (
    <DemoFrame
      title="목록이 갱신된 뒤 상세 창에 보이는 내용"
      toolbar={
        <Segmented label="선택 정보 저장 방식" options={KEEP_OPTIONS} value={keep} onChange={changeKeep} />
      }
      footer={
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-[11px] text-fg/72">
            목록 갱신 <span className="font-semibold tabular-nums text-fg/88">{updates}</span>회
          </p>
          <DemoButton tone="primary" onClick={receive}>
            목록 갱신 받기
          </DemoButton>
        </div>
      }
    >
      <DemoHint>
        목록에서 한 건을 고른 뒤 목록 갱신 받기를 누르면, 선택한 건의 상태가 바뀐 새 목록이
        도착함. 상세 창이 목록과 같은 내용을 보여 주는지 비교해 볼 수 있음
      </DemoHint>

      <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
        <div className="rounded-xl border border-line bg-white/[0.055] p-2.5">
          <p className="px-0.5 text-[11px] font-semibold text-fg/85">이벤트 목록</p>
          <ul className="mt-2 space-y-1.5">
            {list.map((item) => {
              const active = item.id === selected.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelected(item)}
                    className={`flex w-full items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-xs transition-colors ${
                      active
                        ? "border-(--pa)/55 bg-(--pa)/10"
                        : "border-line bg-white/[0.04] hover:border-fg/34"
                    }`}
                  >
                    <span
                      className={`size-1.5 shrink-0 rounded-full ${
                        item.kind === "SOS" ? "bg-accent" : "bg-accent-2"
                      }`}
                    />
                    <span className="font-semibold text-fg/94">{item.kind}</span>
                    <span className="text-fg/68">{item.area}</span>
                    <span
                      key={item.status}
                      className="animate-feed-in ml-auto rounded bg-white/13 px-1.5 py-0.5 text-[10.5px] font-medium text-fg/91"
                    >
                      {item.status}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div
          className={`rounded-xl border p-2.5 transition-colors duration-300 ${
            mismatch ? "border-accent/55 bg-accent/6" : "border-line bg-white/[0.055]"
          }`}
        >
          <p className="flex items-center justify-between gap-2 px-0.5 text-[11px] font-semibold text-fg/85">
            상세 창
            <span className={mismatch ? "text-accent" : "text-(--pa)"}>
              {mismatch ? "목록과 다름" : "목록과 일치"}
            </span>
          </p>
          {detail && (
            <dl className="mt-2 space-y-1.5 rounded-lg bg-white/[0.055] px-3 py-2.5 text-xs">
              <div className="flex justify-between gap-3">
                <dt className="text-fg/68">유형</dt>
                <dd className="font-semibold text-fg/94">{detail.kind}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-fg/68">위치</dt>
                <dd className="text-fg/94">{detail.area}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-fg/68">상태</dt>
                <dd
                  key={detail.status}
                  className={`animate-feed-in font-semibold ${mismatch ? "text-accent" : "text-(--pa)"}`}
                >
                  {detail.status}
                </dd>
              </div>
            </dl>
          )}
          <p className="mt-2 px-0.5 text-[10.5px] leading-relaxed text-fg/68">
            전역 상태에 둔 값:{" "}
            <span className="font-mono text-fg/85">
              {keep === "copy" ? `{ id: ${selected.id}, 상태: "${selected.status}", … }` : selected.id}
            </span>
          </p>
        </div>
      </div>

      <div className="mt-3">
        <DemoStatus warn={keep === "copy"}>
          {keep === "copy"
            ? "선택한 건을 전역 상태에 복사해 두면 복사본은 갱신되지 않아, 목록은 최신인데 상세 창에는 이전 내용이 남음"
            : "전역 상태에는 ID만 두고 내용은 목록에서 찾아 쓰므로, 목록이 바뀌면 상세 창도 함께 바뀜"}
        </DemoStatus>
      </div>
    </DemoFrame>
  );
}

"use client";

import { useState } from "react";
import { DemoButton, DemoFrame, DemoHint, DemoStatus, Segmented } from "./kit";

type Role = "manager" | "user";

const ROLE_OPTIONS = [
  { value: "manager", label: "권한 있는 내부 사용자" },
  { value: "user", label: "일반 사용자" },
] as const;

/** 예시 데이터: 업장마다 창고가 있고, 창고마다 마감 기준(납품 며칠 전 몇 시)이 다르다 */
const SITES: Record<string, string[]> = {
  "가 업장": ["1창고", "2창고"],
  "나 업장": ["1창고", "3창고"],
};

type Rule = { days: number; hour: number };

const DEFAULT_RULES: Record<string, Rule> = {
  "가 업장/1창고": { days: 1, hour: 15 },
  "가 업장/2창고": { days: 2, hour: 17 },
  "나 업장/1창고": { days: 1, hour: 12 },
  "나 업장/3창고": { days: 2, hour: 14 },
};

const selectClass =
  "w-full rounded-lg border border-line bg-ink-2 px-2.5 py-2 text-xs font-medium text-fg outline-none focus-visible:border-(--pa)";

/** 업장과 창고를 골라 발주 마감 기준을 확인하고 바꾸는 화면 */
export default function WarehouseDemo() {
  const [role, setRole] = useState<Role>("manager");
  const [site, setSite] = useState("가 업장");
  const [warehouse, setWarehouse] = useState("1창고");
  /** 저장된 마감 기준 */
  const [rules, setRules] = useState(DEFAULT_RULES);
  /** 화면에서 고치는 중인 값. 없으면 저장된 값을 그대로 보여 준다 */
  const [draft, setDraft] = useState<Rule | null>(null);
  const [saved, setSaved] = useState(false);

  const manager = role === "manager";
  const key = `${site}/${warehouse}`;
  const current = draft ?? rules[key];

  const pickSite = (next: string) => {
    setSite(next);
    setWarehouse(SITES[next][0]);
    setDraft(null);
    setSaved(false);
  };

  const pickWarehouse = (next: string) => {
    setWarehouse(next);
    setDraft(null);
    setSaved(false);
  };

  const edit = (rule: Rule) => {
    setDraft(rule);
    setSaved(false);
  };

  const save = () => {
    if (!draft) return;
    setRules({ ...rules, [key]: draft });
    setDraft(null);
    setSaved(true);
  };

  return (
    <DemoFrame
      title="창고별 발주 마감 시간 관리"
      toolbar={<Segmented label="사용자 권한" options={ROLE_OPTIONS} value={role} onChange={setRole} />}
    >
      <DemoHint>
        업장과 창고를 고르면 저장된 마감 기준이 표시되고, 바꿔서 저장할 수 있음. 위에서 사용자
        권한을 바꾸면 메뉴가 보이는지도 달라짐
      </DemoHint>

      <ul className="mt-3 flex flex-wrap gap-1.5 text-xs" aria-label="메뉴">
        {["상품 검색", "장바구니", "지난 발주"].map((menu) => (
          <li key={menu} className="rounded-md bg-white/[0.07] px-3 py-1.5 font-semibold text-fg/68">
            {menu}
          </li>
        ))}
        <li
          aria-hidden={!manager}
          className={`rounded-md bg-(--pa)/18 px-3 py-1.5 font-semibold text-(--pa) ${manager ? "" : "invisible"}`}
        >
          마감 시간 관리
        </li>
      </ul>

      {/* 권한이 없을 때의 안내를 같은 자리에 겹쳐, 권한을 바꿔도 높이가 그대로이게 한다 */}
      <div className="mt-3 grid">
        <div
          inert={!manager}
          className={`col-start-1 row-start-1 grid gap-2.5 rounded-xl border border-line bg-white/[0.055] p-3 sm:grid-cols-2 ${
            manager ? "" : "invisible"
          }`}
        >
          <label className="block text-[11px] font-semibold text-fg/78">
            업장
            <select
              value={site}
              onChange={(event) => pickSite(event.target.value)}
              className={`mt-1.5 ${selectClass}`}
            >
              {Object.keys(SITES).map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </label>
          <label className="block text-[11px] font-semibold text-fg/78">
            창고
            <select
              value={warehouse}
              onChange={(event) => pickWarehouse(event.target.value)}
              className={`mt-1.5 ${selectClass}`}
            >
              {SITES[site].map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </label>
          <label className="block text-[11px] font-semibold text-fg/78">
            마감일
            <select
              value={current.days}
              onChange={(event) => edit({ ...current, days: Number(event.target.value) })}
              className={`mt-1.5 ${selectClass}`}
            >
              {[1, 2, 3].map((days) => (
                <option key={days} value={days}>
                  납품 {days}일 전
                </option>
              ))}
            </select>
          </label>
          <label className="block text-[11px] font-semibold text-fg/78">
            마감 시각
            <select
              value={current.hour}
              onChange={(event) => edit({ ...current, hour: Number(event.target.value) })}
              className={`mt-1.5 ${selectClass}`}
            >
              {[10, 12, 14, 15, 17].map((hour) => (
                <option key={hour} value={hour}>
                  {hour}시
                </option>
              ))}
            </select>
          </label>
          <div className="flex items-center justify-between gap-3 sm:col-span-2">
            <p className="text-xs text-fg/78">
              저장된 기준{" "}
              <span className="font-semibold text-(--pa)">
                납품 {rules[key].days}일 전 {rules[key].hour}시
              </span>
            </p>
            <DemoButton tone="primary" onClick={save} disabled={!draft}>
              저장
            </DemoButton>
          </div>
        </div>
        {!manager && (
          <p className="animate-feed-in col-start-1 row-start-1 flex items-center justify-center rounded-xl border border-dashed border-line px-3.5 py-6 text-center text-xs text-fg/68">
            지정된 권한이 없어 마감 시간 관리 메뉴가 보이지 않음
          </p>
        )}
      </div>

      <div className="mt-3">
        <DemoStatus>
          {!manager
            ? "마감 기준은 발주 가능 여부를 좌우하므로, 지정된 권한이 있는 내부 사용자에게만 메뉴를 보여 줌"
            : saved
              ? `${site} ${warehouse}의 마감 기준을 저장함`
              : draft
                ? "기준을 바꿨음. 저장을 누르면 반영됨"
                : "업장을 고르면 창고 목록을, 창고를 고르면 저장된 마감 기준을 불러옴"}
        </DemoStatus>
      </div>
    </DemoFrame>
  );
}

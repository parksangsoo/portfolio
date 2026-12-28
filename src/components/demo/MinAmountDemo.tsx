"use client";

import { useState } from "react";
import { DemoFrame, DemoHint, DemoStatus, Segmented } from "./kit";

/** 예시 값(원) */
const MINIMUM = 50000;
const UNIT = 10000;

type Scope = "dayBefore" | "all";

const SCOPE_OPTIONS = [
  { value: "dayBefore", label: "하루 전 마감 상품에만" },
  { value: "all", label: "모든 발주에" },
] as const;

type Input = {
  scope: Scope;
  /** 장바구니 금액과 이미 발주한 금액 */
  cart: number;
  ordered: number;
  /** 하루 전에 마감되는 상품이 담겼는지 */
  hasDayBeforeItem: boolean;
};

type Verdict = { ok: true; reason: string } | { ok: false; shortage: number };

/** 창고 설정에 따라 최소 발주 금액을 확인한다 */
function checkMinimum({ scope, cart, ordered, hasDayBeforeItem }: Input): Verdict {
  if (scope === "dayBefore" && !hasDayBeforeItem) {
    return { ok: true, reason: "하루 전 마감 상품이 없어 금액을 확인하지 않음" };
  }
  const total = cart + ordered;
  if (total >= MINIMUM) return { ok: true, reason: "최소 발주 금액을 채움" };
  return { ok: false, shortage: MINIMUM - total };
}

const won = (value: number) => `${value.toLocaleString("ko-KR")}원`;

function AmountStepper({
  label,
  value,
  max,
  onChange,
}: {
  label: string;
  value: number;
  max: number;
  onChange: (value: number) => void;
}) {
  const button =
    "flex size-7 items-center justify-center rounded-md border border-line bg-white/[0.085] text-sm font-bold text-fg/91 transition hover:border-fg/40 disabled:opacity-35";
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-xs text-fg/81">{label}</span>
      <span className="flex items-center gap-2" role="group" aria-label={label}>
        <button
          type="button"
          className={button}
          onClick={() => onChange(value - UNIT)}
          disabled={value <= 0}
          aria-label={`${label} 줄이기`}
        >
          −
        </button>
        <span className="w-[4.75rem] text-right text-sm font-bold tabular-nums">{won(value)}</span>
        <button
          type="button"
          className={button}
          onClick={() => onChange(value + UNIT)}
          disabled={value >= max}
          aria-label={`${label} 늘리기`}
        >
          +
        </button>
      </span>
    </div>
  );
}

/** 창고 설정에 따라 달라지는 최소 발주 금액 검증 */
export default function MinAmountDemo() {
  const [input, setInput] = useState<Input>({
    scope: "dayBefore",
    cart: 20000,
    ordered: 10000,
    hasDayBeforeItem: true,
  });
  const verdict = checkMinimum(input);

  return (
    <DemoFrame
      title="창고 설정에 따라 달라지는 최소 발주 금액 검증"
      toolbar={
        <Segmented
          label="창고의 최소 발주 금액 적용 범위"
          options={SCOPE_OPTIONS}
          value={input.scope}
          onChange={(scope) => setInput({ ...input, scope })}
        />
      }
    >
      <DemoHint>
        위에서 창고의 적용 범위를 고르고 금액과 상품 구성을 바꾸면, 발주를 저장할 수 있는지 판정이
        바로 바뀜. 최소 발주 금액은 예시로 {won(MINIMUM)}으로 둠
      </DemoHint>

      <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
        <div className="space-y-3 rounded-xl border border-line bg-white/[0.055] p-3">
          <AmountStepper
            label="장바구니 금액"
            value={input.cart}
            max={80000}
            onChange={(cart) => setInput({ ...input, cart })}
          />
          <AmountStepper
            label="이미 발주한 금액"
            value={input.ordered}
            max={40000}
            onChange={(ordered) => setInput({ ...input, ordered })}
          />
          <label className="flex cursor-pointer items-center justify-between gap-3 text-xs text-fg/81">
            하루 전 마감 상품 포함
            <input
              type="checkbox"
              checked={input.hasDayBeforeItem}
              onChange={(event) => setInput({ ...input, hasDayBeforeItem: event.target.checked })}
              className="size-4 accent-(--pa)"
            />
          </label>
        </div>

        <div
          className={`flex flex-col justify-center rounded-xl border p-3.5 transition-colors duration-300 ${
            verdict.ok ? "border-(--pa)/45 bg-(--pa)/8" : "border-accent/55 bg-accent/8"
          }`}
        >
          <p className="text-[11px] font-semibold text-fg/78">발주 저장</p>
          <p
            key={verdict.ok ? "ok" : verdict.shortage}
            className={`animate-feed-in mt-1 text-lg leading-snug font-bold ${
              verdict.ok ? "text-(--pa)" : "text-accent"
            }`}
          >
            {verdict.ok ? "저장할 수 있음" : `${won(verdict.shortage)} 부족`}
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-fg/78">
            {verdict.ok
              ? verdict.reason
              : `이미 발주한 금액과 장바구니 금액의 합이 ${won(input.cart + input.ordered)}이라 저장되지 않음`}
          </p>
        </div>
      </div>

      <div className="mt-3">
        <DemoStatus>
          {input.scope === "dayBefore"
            ? "이 창고는 하루 전에 마감되는 상품이 담겼을 때만 최소 발주 금액을 확인함"
            : "이 창고는 상품 구성과 관계없이 모든 발주에서 최소 발주 금액을 확인함"}
        </DemoStatus>
      </div>
    </DemoFrame>
  );
}

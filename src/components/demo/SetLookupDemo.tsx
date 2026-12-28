"use client";

import { useEffect, useState } from "react";
import { DemoButton, DemoFrame, DemoHint, DemoStatus } from "./kit";

const PRODUCTS = 1000;
const FAVORITES = 5000;

type Item = { itemCode: string };

type Result = {
  /** 한 번 확인하는 데 걸린 시간(ms) */
  scan: number;
  lookup: number;
  /** 두 방식이 찾은 즐겨찾기 상품 수 */
  found: number;
  same: boolean;
};

/** 개선 전: 상품마다 즐겨찾기 목록을 처음부터 훑는다 */
function countByScan(products: Item[], favorites: Item[]) {
  let found = 0;
  for (const product of products) {
    if (favorites.some((favorite) => favorite.itemCode === product.itemCode)) found += 1;
  }
  return found;
}

/** 개선 후: 상품 코드 집합을 한 번 만들고, 상품마다 한 번씩만 조회한다 */
function countBySet(products: Item[], favorites: Item[]) {
  const codes = new Set(favorites.map((favorite) => favorite.itemCode));
  let found = 0;
  for (const product of products) {
    if (codes.has(product.itemCode)) found += 1;
  }
  return found;
}

/** 여러 번 실행해 한 번에 걸린 평균 시간을 잰다 */
function time(run: () => number, rounds: number) {
  let found = 0;
  const start = performance.now();
  for (let round = 0; round < rounds; round += 1) found = run();
  return { ms: (performance.now() - start) / rounds, found };
}

function measure(): Result {
  // 상품 세 개 중 하나꼴로 즐겨찾기에 들어 있는 임의 데이터
  const favorites = Array.from({ length: FAVORITES }, (_, index) => ({ itemCode: `P${index * 3}` }));
  const products = Array.from({ length: PRODUCTS }, (_, index) => ({ itemCode: `P${index * 7}` }));
  // 처음 실행에는 준비 시간이 섞이므로, 먼저 돌려 본 뒤에 잰다
  countByScan(products, favorites);
  for (let round = 0; round < 5; round += 1) countBySet(products, favorites);
  const scan = time(() => countByScan(products, favorites), 2);
  const lookup = time(() => countBySet(products, favorites), 60);
  return { scan: scan.ms, lookup: lookup.ms, found: lookup.found, same: scan.found === lookup.found };
}

const format = (ms: number) => (ms >= 10 ? ms.toFixed(1) : ms.toFixed(2));

function Bar({ label, ms, ratio, warn }: { label: string; ms: number; ratio: number; warn?: boolean }) {
  return (
    <div>
      <p className="flex items-baseline justify-between gap-3 text-xs">
        <span className="text-fg/81">{label}</span>
        <span className={`text-base font-bold tabular-nums ${warn ? "text-accent" : "text-(--pa)"}`}>
          {format(ms)}
          <span className="ml-0.5 text-xs font-semibold">ms</span>
        </span>
      </p>
      <div className="mt-1.5 h-2.5 rounded-full bg-white/13">
        <div
          className={`demo-fill h-full rounded-full ${warn ? "bg-accent" : "bg-(--pa)"}`}
          style={{ width: `${Math.max(ratio * 100, 1.5)}%`, animationDuration: "700ms" }}
        />
      </div>
    </div>
  );
}

/** 즐겨찾기 여부를 목록 탐색으로 확인할 때와 집합 조회로 확인할 때의 시간을 이 기기에서 직접 잰다 */
export default function SetLookupDemo() {
  const [result, setResult] = useState<Result | null>(null);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    // 측정 중 표시가 먼저 그려지도록 한 박자 늦춰 실행한다
    const timer = setTimeout(() => {
      setResult(measure());
      setRunning(false);
    }, 60);
    return () => clearTimeout(timer);
  }, [running]);

  const max = result ? Math.max(result.scan, result.lookup) : 1;

  return (
    <DemoFrame
      title="즐겨찾기 확인 시간을 이 기기에서 직접 재기"
      toolbar={
        <DemoButton tone="primary" onClick={() => setRunning(true)} disabled={running}>
          {running ? "측정 중" : result ? "다시 재기" : "측정 시작"}
        </DemoButton>
      }
    >
      <DemoHint>
        상품 {PRODUCTS.toLocaleString("ko-KR")}개와 즐겨찾기 {FAVORITES.toLocaleString("ko-KR")}
        개를 임의로 만들어, 지금 보고 있는 기기에서 두 방식의 시간을 잼. ms는 1,000분의 1초
      </DemoHint>

      <div className="mt-3 min-h-[7.5rem] rounded-xl border border-line bg-white/[0.055] p-3.5">
        {result ? (
          <div key={`${result.scan}-${result.lookup}`} className="space-y-3.5">
            <Bar label="개선 전 · 상품마다 목록 전체 탐색" ms={result.scan} ratio={result.scan / max} warn />
            <Bar label="개선 후 · 집합을 한 번 만들어 조회" ms={result.lookup} ratio={result.lookup / max} />
          </div>
        ) : (
          <p className="flex min-h-[5.5rem] items-center justify-center text-xs text-fg/65">
            {running ? "측정하는 중" : "측정 시작을 누르면 결과가 여기에 표시됨"}
          </p>
        )}
      </div>

      <div className="mt-3">
        <DemoStatus>
          {result
            ? `이 기기에서는 약 ${Math.max(1, Math.round(result.scan / Math.max(result.lookup, 0.001)))}배 차이가 남. 두 방식 모두 즐겨찾기 상품 ${result.found}개를 찾아 결과가 ${
                result.same ? "같음" : "다름"
              }. `
            : "집합을 만드는 시간까지 포함해 재고, 두 방식이 찾은 즐겨찾기 상품 수가 같은지도 함께 확인함. "}
          기기와 브라우저에 따라 값이 달라지며, 본문의 수치는 개발 당시 측정한 값임
        </DemoStatus>
      </div>
    </DemoFrame>
  );
}

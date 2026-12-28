"use client";

import { useEffect } from "react";

/**
 * 페이지 전체의 등장 애니메이션과 숫자 카운트를 한 곳에서 처리한다.
 * - [data-reveal] 요소가 화면에 들어오면 data-visible="true"를 붙인다 (CSS가 전환을 맡음)
 * - [data-count-to] 요소는 보이는 순간 숫자를 from → to로 센다
 * React 상태를 쓰지 않고 DOM 속성만 바꿔, 스크롤 중에 리렌더링이 생기지 않는다.
 */
export default function MotionObserver() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const targets = Array.from(
      document.querySelectorAll<HTMLElement>("[data-reveal]"),
    );

    const countUp = (el: HTMLElement) => {
      const to = Number(el.dataset.countTo);
      const from = Number(el.dataset.countFrom ?? "0");
      const decimals = Number(el.dataset.countDecimals ?? "0");
      if (!Number.isFinite(to) || !Number.isFinite(from) || reduce) return;
      const duration = 1300;
      const start = performance.now();
      const format = (v: number) => v.toFixed(decimals);
      el.textContent = format(from);
      const step = (now: number) => {
        const p = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = format(from + (to - from) * eased);
        if (p < 1) requestAnimationFrame(step);
      };
      // 막대가 줄어드는 시점과 맞추기 위해 살짝 늦게 시작
      window.setTimeout(() => requestAnimationFrame(step), 200);
    };

    const show = (el: HTMLElement) => {
      if (el.dataset.visible === "true") return;
      el.dataset.visible = "true";
      el.querySelectorAll<HTMLElement>("[data-count-to]").forEach(countUp);
    };

    if (!("IntersectionObserver" in window)) {
      targets.forEach(show);
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          show(entry.target as HTMLElement);
          io.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.06 },
    );
    targets.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return null;
}

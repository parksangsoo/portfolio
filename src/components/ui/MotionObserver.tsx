"use client";

import { useEffect } from "react";

/**
 * 페이지 전체의 등장 애니메이션을 한 곳에서 처리한다.
 * [data-reveal] 요소가 화면에 들어오면 data-visible="true"를 붙인다 (CSS가 전환을 맡음)
 * React 상태를 쓰지 않고 DOM 속성만 바꿔, 스크롤 중에 리렌더링이 생기지 않는다.
 */
export default function MotionObserver() {
  useEffect(() => {
    const targets = Array.from(
      document.querySelectorAll<HTMLElement>("[data-reveal]"),
    );

    const show = (el: HTMLElement) => {
      if (el.dataset.visible === "true") return;
      el.dataset.visible = "true";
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

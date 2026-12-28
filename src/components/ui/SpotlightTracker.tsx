"use client";

import { useEffect } from "react";

/**
 * .spot 카드 위에서 마우스 위치를 CSS 변수(--mx, --my)로 넘겨 조명 효과를 만든다.
 * 리스너는 문서에 하나만 달고, 스타일만 바꾸므로 리렌더링이 없다.
 */
export default function SpotlightTracker() {
  useEffect(() => {
    if (!window.matchMedia("(hover: hover)").matches) return;
    let frame = 0;
    const onMove = (event: PointerEvent) => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const target = event.target;
        if (!(target instanceof Element)) return;
        const card = target.closest<HTMLElement>(".spot");
        if (!card) return;
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${event.clientX - rect.left}px`);
        card.style.setProperty("--my", `${event.clientY - rect.top}px`);
      });
    };
    document.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      document.removeEventListener("pointermove", onMove);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return null;
}

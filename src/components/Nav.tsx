"use client";

import { useEffect, useState } from "react";
import { navLinks, site } from "@/data/site";

/** 상단 고정 메뉴. 지금 보고 있는 섹션을 표시하고, 맨 위에 스크롤 진행 막대를 둔다. */
export default function Nav() {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const sections = navLinks
      .map((link) => document.getElementById(link.id))
      .filter((el): el is HTMLElement => el !== null);
    const top = document.getElementById("top");

    // 화면 가운데의 얇은 띠에 걸친 섹션을 현재 위치로 본다
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          setActive(entry.target.id === "top" ? null : entry.target.id);
        }
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 },
    );
    sections.forEach((el) => io.observe(el));
    if (top) io.observe(top);
    return () => io.disconnect();
  }, []);

  return (
    <header className="print-hidden fixed inset-x-0 top-0 z-50">
      <div
        aria-hidden="true"
        className="scroll-progress h-0.5 bg-linear-to-r from-accent-2 via-(--grad-from) to-(--grad-to)"
      />
      <div className="mx-auto mt-3 max-w-6xl px-3 sm:px-8">
        <nav
          aria-label="주요 메뉴"
          className="flex items-center justify-between gap-2 rounded-full border border-line bg-surface/80 py-2 pl-4 pr-1.5 shadow-[0_10px_36px_-14px_color-mix(in_srgb,var(--fg)_30%,transparent)] backdrop-blur-xl sm:gap-3 sm:pl-5 sm:pr-2"
        >
          <a
            href="#top"
            className="flex shrink-0 items-center gap-2.5 text-sm font-semibold tracking-tight"
          >
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-60" />
              <span className="relative inline-flex size-2 rounded-full bg-accent" />
            </span>
            {site.name}
          </a>
          <ul className="no-scrollbar flex items-center gap-0.5 overflow-x-auto text-[13px] sm:text-sm">
            {navLinks.map((link) => {
              const current = active === link.id;
              return (
                <li key={link.id} className="shrink-0">
                  <a
                    href={`#${link.id}`}
                    aria-current={current ? "true" : undefined}
                    className={`block rounded-full px-2.5 py-1.5 transition-colors sm:px-3.5 ${
                      current
                        ? "bg-fg/8 text-fg"
                        : "text-fg/78 hover:text-fg"
                    }`}
                  >
                    <span className="sm:hidden">{link.short}</span>
                    <span className="max-sm:hidden">{link.label}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
}

"use client";

import { useRef, useState } from "react";
import { Check, Copy } from "@/components/ui/icons";

/** 글자를 클립보드에 복사하고 잠깐 "복사됨"을 보여 주는 버튼 */
export default function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      return;
    }
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={label}
      className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-xs text-fg/85 transition hover:border-fg/40 hover:text-fg"
    >
      {copied ? <Check className="size-3.5 text-fresh" /> : <Copy className="size-3.5" />}
      <span aria-live="polite">{copied ? "복사됨" : "복사"}</span>
    </button>
  );
}

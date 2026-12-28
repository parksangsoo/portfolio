import type { ReactNode } from "react";

type Props = {
  /** 영문 표지 */
  eyebrow: string;
  /** 한글 표지 */
  label: string;
  title: ReactNode;
  description?: ReactNode;
};

export default function SectionHeading({ eyebrow, label, title, description }: Props) {
  return (
    <div data-reveal className="max-w-2xl">
      <p className="flex items-center gap-3">
        <span className="eyebrow">{eyebrow}</span>
        <span className="h-px w-8 bg-accent/40" />
        <span className="text-[13px] font-medium text-accent/90">{label}</span>
      </p>
      <h2 className="mt-3 text-3xl leading-tight font-bold tracking-[-0.02em] sm:text-[2.5rem]">
        {title}
      </h2>
      {description && (
        <p className="mt-4 leading-relaxed text-fg/81">{description}</p>
      )}
    </div>
  );
}

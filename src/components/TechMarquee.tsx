import { marqueeItems } from "@/data/site";

/** 사용 기술 이름이 천천히 흐르는 띠. 같은 목록을 두 번 이어 붙여 끊김 없이 돈다. */
export default function TechMarquee() {
  return (
    <div
      aria-hidden="true"
      className="marquee-wrap print-hidden overflow-hidden border-b border-line bg-surface/60 py-4 [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]"
    >
      <div className="marquee">
        {[0, 1].map((copy) => (
          <ul key={copy} className="flex shrink-0 items-center">
            {marqueeItems.map((item) => (
              <li
                key={item}
                className="flex items-center font-mono text-xs tracking-[0.16em] text-fg/68 uppercase"
              >
                <span className="px-6">{item}</span>
                <span className="size-1 rounded-full bg-accent/60" />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

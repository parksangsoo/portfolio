import CopyButton from "@/components/ui/CopyButton";
import { ArrowUpRight, GitHub, LinkedIn, Mail } from "@/components/ui/icons";
import { site } from "@/data/site";

const links = [
  { label: "GitHub", value: site.githubLabel, href: site.github, Icon: GitHub },
  { label: "LinkedIn", value: site.linkedinLabel, href: site.linkedin, Icon: LinkedIn },
];

export default function Contact() {
  return (
    <section id="contact" className="mx-auto w-full max-w-6xl px-5 py-24 sm:px-8 sm:py-28">
      <div
        data-reveal
        className="glow-border relative rounded-[2rem] border border-line bg-surface/85 px-6 py-14 text-center sm:px-12 sm:py-20"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] bg-[radial-gradient(42rem_22rem_at_50%_0%,color-mix(in_srgb,var(--grad-from)_13%,transparent),transparent_70%)]"
        />
        <div className="relative">
          <p className="flex items-center justify-center gap-3">
            <span className="eyebrow">Contact</span>
            <span className="h-px w-8 bg-accent/40" />
            <span className="text-[13px] font-medium text-accent">연락처</span>
          </p>
          <h2 className="mt-4 text-3xl leading-tight font-bold tracking-[-0.02em] sm:text-5xl">
            편하게 <span className="text-grad">연락</span> 주세요
          </h2>
          <p className="mx-auto mt-5 max-w-xl leading-relaxed text-fg/81">
            문제를 직접 측정해 원인을 찾고, 수치로 검증하는 방식으로 서비스의 성능과
            구조를 개선합니다.
          </p>

          <div className="mt-9 flex flex-col items-center gap-3">
            <a
              href={`mailto:${site.email}`}
              className="group inline-flex items-center gap-3 rounded-full bg-linear-to-r from-(--grad-from) to-accent-2 px-6 py-3.5 text-[15px] font-semibold text-fg shadow-[0_18px_44px_-18px_var(--grad-from)] transition hover:-translate-y-0.5 hover:shadow-[0_22px_52px_-16px_var(--grad-from)]"
            >
              <Mail className="size-[18px]" />
              {site.email}
            </a>
            <CopyButton value={site.email} label="이메일 주소 복사" />
          </div>

          <ul className="mt-9 flex flex-wrap items-center justify-center gap-3">
            {links.map(({ label, value, href, Icon }) => (
              <li key={label}>
                <a
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  className="group inline-flex items-center gap-2.5 rounded-full border border-line bg-surface px-4 py-2.5 text-sm text-fg/91 transition hover:border-fg/40 hover:text-fg"
                >
                  <Icon className="size-4" />
                  <span>{value}</span>
                  <ArrowUpRight className="size-3.5 text-fg/60 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-fg" />
                  <span className="sr-only">({label}, 새 창)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

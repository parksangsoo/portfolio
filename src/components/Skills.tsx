const skillGroups = [
  {
    title: "Frontend",
    items: ["React", "Next.js", "TypeScript", "Mantine", "Tailwind CSS"],
  },
  {
    title: "State / Data",
    items: ["Zustand", "TanStack Query", "Recoil", "SSE"],
  },
  {
    title: "지도 / 시각화",
    items: ["Mapbox GL", "deck.gl", "h3-js"],
  },
  {
    title: "Tooling",
    items: ["ESLint", "Jest", "React Testing Library", "Husky", "Docker", "Jenkins", "Sentry", "Git"],
  },
];

export default function Skills() {
  return (
    <section id="skills" className="mx-auto max-w-5xl px-6 py-20">
      <h2 className="text-sm font-mono text-accent">기술 스택</h2>
      <p className="mt-3 text-2xl font-semibold tracking-tight">
        사용해본 기술들
      </p>
      <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {skillGroups.map((group) => (
          <div
            key={group.title}
            className="rounded-xl border border-border bg-background p-6"
          >
            <h3 className="text-sm font-semibold text-foreground/60">
              {group.title}
            </h3>
            <ul className="mt-4 flex flex-wrap gap-2">
              {group.items.map((item) => (
                <li
                  key={item}
                  className="rounded-full bg-muted px-3 py-1 text-sm"
                >
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

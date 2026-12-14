const links = [
  { href: "#about", label: "소개" },
  { href: "#skills", label: "기술 스택" },
  { href: "#projects", label: "프로젝트" },
  { href: "#contact", label: "연락처" },
];

export default function Nav() {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur">
      <nav className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
        <a href="#top" className="font-mono text-sm font-semibold tracking-tight">
          OOO.dev
        </a>
        <ul className="flex gap-6 text-sm text-foreground/70">
          {links.map((link) => (
            <li key={link.href}>
              <a href={link.href} className="transition hover:text-foreground">
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}

import { site } from "@/data/site";

export default function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-8 text-sm text-fg/45 sm:px-8">
        <p>© 2026 {site.name}. Built with Next.js & Tailwind CSS.</p>
        <a href="#top" className="print-hidden transition hover:text-fg">
          맨 위로 ↑
        </a>
      </div>
    </footer>
  );
}

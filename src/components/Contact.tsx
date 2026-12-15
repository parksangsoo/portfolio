const contacts = [
  {
    label: "Email",
    value: "park_ss0728@naver.com",
    href: "mailto:park_ss0728@naver.com",
  },
  {
    label: "GitHub",
    value: "github.com/parksangsoo",
    href: "https://github.com/parksangsoo",
  },
  {
    label: "LinkedIn",
    value: "linkedin.com/in/sangsoo-park",
    href: "https://www.linkedin.com/in/sangsoo-park-1a9338418/",
  },
];

export default function Contact() {
  return (
    <section id="contact" className="mx-auto max-w-5xl px-6 py-20">
      <h2 className="text-sm font-mono text-accent">연락처</h2>
      <p className="mt-3 text-2xl font-semibold tracking-tight">
        편하게 연락 주세요
      </p>
      <ul className="mt-8 flex flex-col gap-3 sm:flex-row sm:gap-6">
        {contacts.map((contact) => (
          <li key={contact.label}>
            <a
              href={contact.href}
              className="flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm transition hover:bg-muted"
            >
              <span className="text-foreground/50">{contact.label}</span>
              <span>{contact.value}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

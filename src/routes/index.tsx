import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Vad hör du? – Ljudquiz" },
      { name: "description", content: "Hör det. Vet du det? Bevisa det. Ett ljudquiz att spela med vänner." },
      { property: "og:title", content: "Vad hör du? – Ljudquiz" },
      { property: "og:description", content: "Hör det. Vet du det? Bevisa det." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <main className="relative mx-auto flex min-h-[100dvh] max-w-md flex-col overflow-hidden px-6 pb-8 pt-14 font-sans">
      <div aria-hidden className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-primary/20 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute -bottom-20 -left-32 h-80 w-80 rounded-full bg-accent-2/10 blur-3xl" />

      <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary">
        <svg viewBox="0 0 24 24" className="h-7 w-7 text-primary" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
          <path d="M4 10v4M8 7v10M12 4v16M16 8v8M20 11v2" />
        </svg>
      </div>

      <h1 className="relative mt-10 font-display text-[3.6rem] font-extrabold uppercase leading-[0.92] text-foreground">
        Vad<br />Hör<br />Du<span className="text-primary">?</span>
      </h1>
      <div className="mt-6 h-1.5 w-16 rounded-full bg-primary" />
      <p className="mt-6 text-lg text-muted-foreground">
        Hör det. Vet du det?<br />
        <strong className="font-bold text-foreground">Bevisa det.</strong>
      </p>

      <div className="relative mt-12 flex flex-col gap-4">
        <Link to="/lobby" className="flex h-[68px] items-center justify-center rounded-full bg-primary font-display text-base font-semibold uppercase text-primary-foreground shadow-[var(--shadow-glow)] transition active:scale-[0.98]">
          Starta ett spel
        </Link>
        <Button asChild variant="outline" className="h-[68px] rounded-full border-2 border-accent-2 bg-transparent font-display text-base font-semibold uppercase text-accent-2 hover:bg-accent-2/10 hover:text-accent-2 active:scale-[0.98]">
          <Link to="/ga-med">Gå med i ett spel</Link>
        </Button>
      </div>

      <nav className="relative mt-auto flex justify-between pt-12 text-xs font-bold uppercase tracking-[0.15em] text-muted-foreground">
        <button type="button" className="py-3 uppercase">Skapa quiz</button>
        <button type="button" className="py-3 uppercase">Mina quiz</button>
        <button type="button" className="py-3 uppercase">Spelhistorik</button>
      </nav>
    </main>
  );
}

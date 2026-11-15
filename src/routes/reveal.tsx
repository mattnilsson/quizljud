import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/reveal")({
  validateSearch: (s: Record<string, unknown>): { svar?: number } => {
    const n = Number(s["svar"]);
    return Number.isInteger(n) && n >= 0 && n <= 3 ? { svar: n } : {};
  },
  head: () => ({
    meta: [
      { title: "Rätt svar – Vad hör du?" },
      { name: "description", content: "Se rätt svar och hur många poäng du fick." },
      { property: "og:title", content: "Rätt svar – Vad hör du?" },
      { property: "og:description", content: "Se rätt svar och dina poäng." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Reveal,
});

const ANSWERS = ["Koltrast", "Skata", "Näktergal", "Korp"];
const LETTERS = ["A", "B", "C", "D"];
const CORRECT = 2;

function Reveal() {
  const { svar } = Route.useSearch();
  const right = svar === CORRECT;
  const points = right ? 100 : 0;
  return (
    <main className="relative mx-auto flex min-h-[100dvh] max-w-md flex-col overflow-hidden px-6 pb-8 pt-12 font-sans">
      <div aria-hidden className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-primary/20 blur-3xl" />
      <span className="relative text-sm font-bold uppercase tracking-[0.3em] text-muted-foreground">Fråga 3 av 10</span>
      <h1 className={`relative mt-2 font-display text-5xl font-extrabold ${right ? "text-accent-2" : "text-primary"}`}>
        {right ? "RÄTT!" : "TYVÄRR!"}
      </h1>
      <p className="relative mt-4 text-muted-foreground">Rätt svar var</p>
      <p className="relative font-display text-3xl font-extrabold text-accent-2">{ANSWERS[CORRECT]}</p>

      <ul className="relative mt-8 grid gap-3">
        {ANSWERS.map((a, i) => {
          const isCorrect = i === CORRECT;
          const isMine = i === svar;
          return (
            <li key={a} className={`flex items-center gap-4 rounded-3xl p-3 ${isCorrect ? "border-2 border-accent-2 bg-accent-2/15" : isMine ? "border-2 border-primary bg-primary/15" : "bg-secondary opacity-60"}`}>
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-background/50 font-display font-extrabold text-accent-2">{LETTERS[i]}</span>
              <span className="flex-1 text-lg font-semibold text-foreground">{a}</span>
              {isMine && <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Ditt svar</span>}
            </li>
          );
        })}
      </ul>

      <div className="relative mt-8 flex items-baseline justify-center gap-2">
        <span className="font-display text-5xl font-extrabold text-foreground">+{points}</span>
        <span className="text-muted-foreground">poäng</span>
      </div>

      <div className="relative mt-auto grid gap-3 pt-8">
        <button type="button" className="h-14 rounded-3xl border-2 border-accent-2 font-display font-bold uppercase tracking-wider text-accent-2 active:scale-[0.98]">
          Spela klippet igen
        </button>
        <Link to="/leaderboard" className="flex h-16 items-center justify-center rounded-3xl bg-primary font-display text-lg font-extrabold uppercase tracking-wider text-primary-foreground shadow-[var(--shadow-glow)] active:scale-[0.98]">
          Nästa fråga
        </Link>
      </div>
    </main>
  );
}

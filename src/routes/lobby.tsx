import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { newGame } from "@/lib/quiz";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/lobby")({
  validateSearch: (search: Record<string, unknown>): { gast?: string } => {
    const name = typeof search["gast"] === "string" ? search["gast"].trim().slice(0, 40) : "";
    return name ? { gast: name } : {};
  },
  head: () => ({
    meta: [
      { title: "Lobby – Vad hör du?" },
      { name: "description", content: "Väntar på spelare. Dela rumskoden och starta quizet." },
      { property: "og:title", content: "Lobby – Vad hör du?" },
      { property: "og:description", content: "Dela rumskoden och starta quizet med dina vänner." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Lobby,
});

const ROOM_CODE = ["4", "8", "2", "1"];
const PLAYERS = [
  { name: "Anna", host: true, color: "bg-primary text-primary-foreground" },
  { name: "Johan", host: false, color: "bg-accent-2 text-background" },
  { name: "Maria", host: false, color: "bg-chart-4 text-background" },
  { name: "Peter", host: false, color: "bg-chart-5 text-background" },
];

function Lobby() {
  const { gast } = Route.useSearch();
  const navigate = useNavigate();
  const players = gast ? PLAYERS.map((player, index) => index === 1 ? { ...player, name: gast } : player) : PLAYERS;
  return (
    <main className="relative mx-auto flex min-h-[100dvh] max-w-md flex-col overflow-hidden px-6 pb-8 pt-12 font-sans">
      <div aria-hidden className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-primary/20 blur-3xl" />

      <div className="relative flex items-center justify-between">
        <span className="text-sm font-bold uppercase tracking-[0.3em] text-muted-foreground">Rumskod</span>
        <button type="button" className="flex h-12 items-center gap-2 rounded-full border-2 border-accent-2 px-5 font-bold text-accent-2 active:scale-[0.98]">
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <rect x="9" y="9" width="12" height="12" rx="2" /><path d="M5 15V5a2 2 0 0 1 2-2h10" />
          </svg>
          Kopiera länk
        </button>
      </div>

      <div className="relative mt-5 grid grid-cols-4 gap-3">
        {ROOM_CODE.map((d, i) => (
          <div key={i} className={`flex aspect-square items-center justify-center rounded-3xl bg-secondary font-display text-4xl font-extrabold ${i === 3 ? "text-primary" : "text-foreground"}`}>
            {d}
          </div>
        ))}
      </div>

      <h1 className="relative mt-12 font-display text-2xl font-extrabold text-foreground">
        Väntar på spelare<span className="text-accent-2">...</span>
      </h1>
      <div className="mt-4 h-1.5 w-16 rounded-full bg-primary" />

      <ul className="relative mt-8 flex flex-col gap-3">
        {players.map((p, index) => (
          <li key={index} className={`flex items-center gap-4 rounded-3xl bg-secondary p-3 ${p.host ? "border-2 border-primary/50" : ""}`}>
            <span className={`flex h-11 w-11 items-center justify-center rounded-full font-display font-extrabold ${p.color}`}>{p.name[0]}</span>
            <span className="min-w-0 flex-1 break-words text-lg font-semibold text-foreground">{p.name}</span>
            {gast && index === 1 && <span className="text-xs font-bold text-accent-2">DU</span>}
            {p.host && (
              <span className="rounded-full bg-primary/20 px-3 py-1 text-xs font-bold uppercase tracking-widest text-primary">👑 Värd</span>
            )}
          </li>
        ))}
      </ul>

      <div className="relative mt-auto pt-10">
        <Button type="button" onClick={() => navigate({ to: "/fraga", search: { spel: newGame(), q: 0, ratt: 0, poang: 0, tid: 0 } })} className="h-[68px] w-full rounded-full font-display text-base font-semibold uppercase shadow-glow active:scale-[0.98]">
          {gast ? "Fortsätt till frågan" : "Starta quiz"}
        </Button>
        <p className="mt-4 text-center text-sm text-muted-foreground">{gast ? "Exempelrum · du är spelare" : "Du är värd för spelet"}</p>
      </div>
    </main>
  );
}

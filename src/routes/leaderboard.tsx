import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { GAME_LENGTH, MAX_POINTS, formatPoints, getNextQuestion, getStandings, readGameSearch, type GameSearch } from "@/lib/quiz";

export const Route = createFileRoute("/leaderboard")({
  validateSearch: (s: Record<string, unknown>): GameSearch & { senast: number } => {
    const n = Number(s["senast"]);
    return { ...readGameSearch(s), senast: Number.isInteger(n) && n >= 0 && n <= MAX_POINTS ? n : 0 };
  },
  head: () => ({
    meta: [
      { title: "Ställningen – Vad hör du?" },
      { name: "description", content: "Se spelarnas placeringar och poäng efter frågan i Vad hör du?." },
      { property: "og:title", content: "Ställningen – Vad hör du?" },
      { property: "og:description", content: "Spelarnas exempelplaceringar och poäng i Vad hör du?." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Leaderboard,
});

function Leaderboard() {
  const { spel, q, ratt, poang, tid, senast, facit } = Route.useSearch();
  const next = getNextQuestion(q);
  const standings = getStandings(spel, q, "Du", poang);
  const before = getStandings(spel, q - 1, "Du", Math.max(poang - senast, 0));
  const percent = ((q + 1) / GAME_LENGTH) * 100;
  return (
    <main className="mx-auto flex min-h-[100dvh] max-w-md flex-col px-5 pb-8 pt-9 font-sans sm:px-6 sm:pt-12">
      <p className="text-sm font-bold uppercase tracking-[0.15em] text-accent-2">Fråga {q + 1} av {GAME_LENGTH}</p>
      <div role="progressbar" aria-label="Quizets framsteg" aria-valuemin={0} aria-valuemax={GAME_LENGTH} aria-valuenow={q + 1} className="mt-4 h-1.5 overflow-hidden rounded-full bg-secondary">
        <div className="h-full rounded-full bg-accent-2" style={{ width: `${percent}%` }} />
      </div>

      <h1 className="mt-8 flex items-center gap-2 font-display text-xl font-extrabold uppercase text-foreground sm:text-2xl">
        <span aria-hidden="true">🏆</span> Ställningen
      </h1>
      <div className="mt-4 h-1.5 w-12 rounded-full bg-primary" />
      <p className="mt-4 text-sm text-muted-foreground">{senast > 0 ? `Du tog +${senast} poäng på frågan` : "Inga poäng på den här frågan"}</p>

      <ol aria-label="Spelarnas ställning" className="mt-8 grid gap-3">
        {standings.map((player, index) => {
          const was = before.findIndex(p => p.name === player.name);
          const change = q === 0 || was === index ? null : was > index ? "up" : "down";
          return (
          <li key={player.name} className={`flex min-h-[74px] items-center gap-3 rounded-3xl border-2 px-3 py-3 ${player.mine ? "border-primary bg-secondary shadow-glow" : "border-border bg-ranking-row"}`}>
            <span className={`w-5 shrink-0 text-center font-display text-lg font-extrabold ${index === 0 ? "text-player-peter" : "text-muted-foreground"}`}>{index + 1}</span>
            <span aria-hidden="true" className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-display text-lg font-extrabold text-background ${player.avatar}`}>{player.name[0]}</span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-base font-bold text-foreground">{player.name}</span>
                {player.mine && <span className="rounded-full bg-primary px-2 py-1 text-[10px] font-extrabold text-primary-foreground">DU</span>}
              </div>
              {change && (
                <p className={`mt-1 text-xs font-semibold ${change === "up" ? "text-ranking-up" : "text-ranking-down"}`}>
                  {change === "up" ? "↑" : "↓"} {change === "up" ? "upp" : "ner"} från plats {was + 1}
                </p>
              )}
            </div>
            <span className="shrink-0 whitespace-nowrap font-display text-base font-extrabold tabular-nums text-foreground sm:text-lg" aria-label={`${player.points} poäng`}>{formatPoints(player.points)}</span>
          </li>
          );
        })}
      </ol>

      <div className="mt-auto grid gap-3 pt-10">
        <Button asChild className="h-[68px] w-full rounded-full font-display text-base font-extrabold uppercase shadow-glow active:scale-[0.98] motion-reduce:transition-none">
          {next === null ? <Link to="/slutresultat" search={{ spel, ratt, poang, tid, ...(facit ? { facit } : {}) }}>Visa slutresultat</Link> : <Link to="/fraga" search={{ spel, q: next, ratt, poang, tid, ...(facit ? { facit } : {}) }}>Nästa fråga</Link>}
        </Button>
      </div>
    </main>
  );
}
import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { SaveGameResult } from "@/components/save-game-result";
import { GAME_LENGTH, formatPoints, getRoundSummary, getStandings, readGameSearch } from "@/lib/quiz";

export const Route = createFileRoute("/slutresultat")({
  validateSearch: (s: Record<string, unknown>) => { const { spel, ratt, poang, tid, facit } = readGameSearch(s); return { spel, ratt, poang, tid, ...(facit ? { facit } : {}) }; },
  head: () => ({
    meta: [
      { title: "Slutresultat – Vad hör du?" },
      { name: "description", content: "Se vinnaren, sluttabellen och statistiken för ljudquizet Vad hör du?." },
      { property: "og:title", content: "Slutresultat – Vad hör du?" },
      { property: "og:description", content: "Vinnaren och alla spelarnas slutpoäng i Vad hör du?." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Slutresultat,
});

function Slutresultat() {
  const { spel, ratt, poang, tid, facit } = Route.useSearch();
  const summary = getRoundSummary(spel, facit);
  const standings = getStandings(spel, GAME_LENGTH - 1, "Du", poang);
  const winner = standings[0];
  if (!winner) return null;
  const avg = (tid / GAME_LENGTH / 1000).toFixed(1).replace(".", ",");
  return (
    <main className="mx-auto flex min-h-[100dvh] max-w-md flex-col px-5 pb-8 pt-9 font-sans sm:px-6 sm:pt-12">
            <p className="text-center font-display text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground"><span aria-hidden="true">🏆</span> Vinnaren är...</p>
      <section aria-labelledby="winner" className="py-8 text-center">
        <span aria-hidden="true" className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full ${winner.avatar} font-display text-3xl font-extrabold text-background`}>{winner.name[0]}</span>
        <h1 id="winner" className="mt-5 font-display text-5xl font-extrabold uppercase text-foreground">{winner.mine ? "Du!" : winner.name}</h1>
        <p className="mt-3 font-display text-lg font-extrabold uppercase text-accent-2">{formatPoints(winner.points)} poäng</p>
      </section>

      <ol aria-label="Sluttabell" className="grid gap-3">
        {standings.map((player, index) => (
          <li key={player.name} className={`flex min-h-14 items-center gap-3 rounded-3xl border-2 px-3 py-2 ${player.mine ? "border-accent-2 bg-secondary" : "border-border bg-ranking-row"}`}>
            <span className={`w-5 shrink-0 text-center font-display text-base font-extrabold ${index === 0 ? "text-player-peter" : "text-muted-foreground"}`}>{index + 1}</span>
            <span aria-hidden="true" className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-display font-extrabold text-background ${player.avatar}`}>{player.name[0]}</span>
            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
              <span className="text-base font-bold">{player.name}</span>
              {player.mine && <span className="rounded-full bg-accent-2/15 px-2 py-1 text-[10px] font-extrabold text-accent-2">DU</span>}
            </div>
            <span className="shrink-0 whitespace-nowrap font-display text-sm font-extrabold tabular-nums" aria-label={`${player.points} poäng`}>{formatPoints(player.points)}</span>
          </li>
        ))}
      </ol>

      <dl aria-label="Din statistik" className="my-6 grid grid-cols-3 gap-2 border-y border-border py-4">
        <div>
          <dt className="text-xs text-muted-foreground">Dina rätt</dt>
          <dd className="mt-2 font-display text-lg font-extrabold">{ratt} <span className="text-[10px] text-muted-foreground">av {GAME_LENGTH}</span></dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Totalpoäng</dt>
          <dd className="mt-2 whitespace-nowrap font-display text-lg font-extrabold">{formatPoints(poang)}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Snittsvarstid</dt>
          <dd className="mt-2 whitespace-nowrap font-display text-lg font-extrabold">{avg} s</dd>
        </div>
      </dl>

      <section aria-labelledby="omgangen" className="mb-6">
        <h2 id="omgangen" className="font-display text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">Omgångens läten</h2>
        <ol className="mt-3 grid gap-2">
          {summary.map((item, i) => (
            <li key={i} className="grid min-h-11 grid-cols-[1.5rem_minmax(0,1fr)_auto] items-center gap-2 rounded-2xl border border-border bg-ranking-row px-3 py-2">
              <span className="text-center font-display text-xs font-extrabold text-muted-foreground">{i + 1}</span>
              <span className="min-w-0 truncate text-sm font-bold">{item.answer}</span>
              {item.right === null ? <span className="text-xs text-muted-foreground">–</span> : <span aria-label={item.right ? "Rätt" : "Fel"} className={`font-display text-base font-extrabold ${item.right ? "text-accent-2" : "text-destructive"}`}>{item.right ? "✓" : "✗"}</span>}
            </li>
          ))}
        </ol>
      </section>

      <nav aria-label="Efter spelet" className="mt-auto grid gap-3">
        <SaveGameResult spel={spel} poang={poang} ratt={ratt} tid={tid} />
        <Button asChild className="h-16 w-full rounded-full font-display text-base font-extrabold uppercase shadow-glow active:scale-[0.98] motion-reduce:transition-none">
          <Link to="/lobby">Spela igen</Link>
        </Button>
        <Button asChild variant="outline" className="h-16 w-full rounded-full border-2 border-accent-2 bg-transparent font-display text-base font-extrabold uppercase text-accent-2 hover:bg-accent-2/10 hover:text-accent-2">
          <Link to="/">Nytt quiz</Link>
        </Button>
        <Button asChild variant="ghost" className="h-12 font-display text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground">
          <Link to="/spelhistorik">Spelhistorik</Link>
        </Button>
        <Button asChild variant="ghost" className="h-12 font-display text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground">
          <Link to="/">Till startsidan</Link>
        </Button>
      </nav>
    </main>
  );
}
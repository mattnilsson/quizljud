import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft, Trash2, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { HISTORY_KEY, parseHistory, type GameResult } from "@/lib/game-history";
import { GAME_LENGTH, formatPoints } from "@/lib/quiz";

export const Route = createFileRoute("/spelhistorik")({
  head: () => ({ meta: [
    { title: "Spelhistorik – Vad hör du?" },
    { name: "description", content: "Dina avslutade ljudquiz och ditt personbästa på den här enheten." },
    { property: "og:title", content: "Spelhistorik – Vad hör du?" },
    { property: "og:description", content: "Tidigare omgångar och personbästa i Vad hör du?." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }), component: HistoryPage,
});

function HistoryPage() {
  const [history, setHistory] = useState<GameResult[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);
  const [clear, setClear] = useState(false);
  useEffect(() => {
    try { setHistory(parseHistory(localStorage.getItem(HISTORY_KEY))); } catch { setError(true); }
    setLoaded(true);
  }, []);
  const best = Math.max(0, ...history.map(r => r.points));
  return <main className="mx-auto flex min-h-[100dvh] max-w-md flex-col px-6 pb-8 pt-9 font-sans">
    <header className="flex items-center justify-between">
      <Button asChild variant="ghost" size="icon" className="h-12 w-12"><Link to="/" aria-label="Till startsidan"><ArrowLeft aria-hidden /></Link></Button>
      <Button variant="ghost" size="icon" className="h-12 w-12" aria-label="Rensa spelhistorik" title="Rensa spelhistorik" disabled={!history.length} onClick={() => setClear(true)}><Trash2 aria-hidden /></Button>
    </header>
    <h1 className="mt-6 font-display text-2xl font-extrabold uppercase">Spelhistorik</h1>
    <p className="mt-3 text-sm text-muted-foreground">På den här enheten</p>
    {error && <p role="alert" className="mt-6 text-sm text-destructive">Spelhistoriken kunde inte öppnas eller ändras.</p>}
    {!loaded ? <p className="mt-10 text-muted-foreground">Hämtar resultat…</p> : history.length === 0 ? <div className="py-12"><p className="text-lg font-bold">Inga avslutade omgångar ännu</p><Button asChild className="mt-6 h-14 w-full rounded-full"><Link to="/lobby">Starta ett spel</Link></Button></div> : <>
      <section aria-label="Personbästa" className="my-7 border-y border-border py-5">
        <p className="flex items-center gap-2 text-sm font-bold text-accent-2"><Trophy aria-hidden className="size-5" />Personbästa</p>
        <p className="mt-3 font-display text-3xl font-extrabold">{formatPoints(best)} <span className="text-sm text-muted-foreground">poäng</span></p>
      </section>
      <ol aria-label="Tidigare omgångar" className="grid gap-3">
        {history.map(r => <li key={r.id} className="rounded-lg bg-secondary p-4">
          <p className="text-sm text-muted-foreground">{new Date(r.date).toLocaleString("sv-SE", { dateStyle: "short", timeStyle: "short" })}</p>
          <p className="mt-2 font-display text-xl font-bold">{formatPoints(r.points)} <span className="text-sm">poäng</span></p>
          <p className="mt-2 text-sm text-muted-foreground">{r.correct} av {GAME_LENGTH} rätt · {(r.time / GAME_LENGTH / 1000).toFixed(1).replace(".", ",")} s i snitt</p>
        </li>)}
      </ol>
    </>}
    <Dialog open={clear} onOpenChange={setClear}><DialogContent className="max-w-[calc(100%-2rem)] rounded-lg sm:max-w-md">
      <DialogTitle>Rensa spelhistoriken?</DialogTitle><DialogDescription>Alla resultat och ditt personbästa på den här enheten tas bort. Det går inte att ångra.</DialogDescription>
      <Button variant="destructive" className="min-h-12" onClick={() => { try { localStorage.removeItem(HISTORY_KEY); setHistory([]); setError(false); } catch { setError(true); } setClear(false); }}>Rensa historiken</Button>
      <Button variant="outline" className="min-h-12" onClick={() => setClear(false)}>Behåll resultaten</Button>
    </DialogContent></Dialog>
  </main>;
}
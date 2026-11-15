import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { validateJoinGame } from "@/lib/join-game";

export const Route = createFileRoute("/ga-med")({
  head: () => ({
    meta: [
      { title: "Gå med i ett spel – Vad hör du?" },
      { name: "description", content: "Ange rumskod och namn för att öppna exempelrummet i Vad hör du?." },
      { property: "og:title", content: "Gå med i ett spel – Vad hör du?" },
      { property: "og:description", content: "Öppna ljudquizets exempelrum med rumskod och namn." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: JoinGame,
});

function JoinGame() {
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  return (
    <main className="mx-auto flex min-h-[100dvh] max-w-md flex-col px-6 pb-8 pt-9 font-sans">
      <Button asChild variant="ghost" size="icon" className="h-12 w-12 text-accent-2" title="Till startsidan">
        <Link to="/" aria-label="Till startsidan"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m14 6-6 6 6 6" /></svg></Link>
      </Button>
      <h1 className="mt-8 font-display text-3xl font-extrabold uppercase leading-tight">Gå med i<br />ett spel</h1>
      <div className="mt-5 h-1.5 w-16 rounded-full bg-primary" />
      <p className="mt-5 text-sm text-muted-foreground">Exempelrum 4821 · inga andra spelare ansluts</p>
      <form noValidate className="mt-8 flex flex-1 flex-col gap-6" onSubmit={(event) => {
        event.preventDefault();
        const message = validateJoinGame(code, name);
        setError(message);
        if (message) return;
        void navigate({ to: "/lobby", search: { gast: name.trim() } });
      }}>
        <div className="grid gap-3">
          <Label htmlFor="room-code" className="font-bold text-accent-2">Rumskod</Label>
          <Input id="room-code" inputMode="numeric" autoComplete="off" maxLength={4} placeholder="4821" value={code} onChange={(event) => { setCode(event.target.value); setError(null); }} className="h-16 rounded-2xl bg-secondary text-center font-display text-2xl md:text-2xl" />
        </div>
        <div className="grid gap-3">
          <Label htmlFor="player-name" className="font-bold text-accent-2">Ditt namn</Label>
          <Input id="player-name" autoComplete="given-name" maxLength={40} placeholder="Namn" value={name} onChange={(event) => { setName(event.target.value); setError(null); }} className="h-14 rounded-2xl bg-secondary text-base md:text-base" />
        </div>
        <p role="alert" className="min-h-10 text-sm text-ranking-down">{error}</p>
        <Button type="submit" className="mt-auto h-[68px] w-full rounded-full font-display text-base font-extrabold uppercase shadow-glow">Gå med i ett spel</Button>
      </form>
    </main>
  );
}
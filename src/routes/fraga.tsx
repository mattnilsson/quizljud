import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";

export const Route = createFileRoute("/fraga")({
  head: () => ({
    meta: [
      { title: "Fråga – Vad hör du?" },
      { name: "description", content: "Lyssna på klippet och välj rätt svar innan tiden tar slut." },
      { property: "og:title", content: "Fråga – Vad hör du?" },
      { property: "og:description", content: "Lyssna på klippet och välj rätt svar." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Fraga,
});

const ANSWERS = ["Koltrast", "Skata", "Näktergal", "Korp"];
const LETTERS = ["A", "B", "C", "D"];

function Fraga() {
  const [seconds, setSeconds] = useState(12);
  const [picked, setPicked] = useState<number | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (picked === null && seconds > 0) return;
    const t = setTimeout(() => navigate({ to: "/reveal", search: picked === null ? {} : { svar: picked } }), 1200);
    return () => clearTimeout(t);
  }, [picked, seconds, navigate]);

  useEffect(() => {
    if (seconds <= 0 || picked !== null) return;
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds, picked]);

  return (
    <main className="relative mx-auto flex min-h-[100dvh] max-w-md flex-col overflow-hidden px-6 pb-8 pt-12 font-sans">
      <div aria-hidden className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-primary/20 blur-3xl" />

      <div className="relative flex items-start justify-between">
        <div>
          <span className="text-sm font-bold uppercase tracking-[0.3em] text-muted-foreground">Fråga</span>
          <p className="font-display text-4xl font-extrabold text-foreground">
            3 <span className="text-base text-muted-foreground">AV 10</span>
          </p>
        </div>
        <div className="flex h-16 w-16 items-center justify-center rounded-full border-4 border-accent-2 font-display text-2xl font-extrabold text-accent-2" aria-label={`${seconds} sekunder kvar`}>
          {seconds}
        </div>
      </div>

      <button type="button" className="relative mx-auto mt-10 flex h-40 w-40 flex-col items-center justify-center gap-2 rounded-full bg-primary text-primary-foreground shadow-[var(--shadow-glow)] active:scale-[0.97]">
        <svg viewBox="0 0 24 24" className="h-12 w-12" fill="currentColor" aria-hidden><path d="M8 5v14l11-7z" /></svg>
        <span className="font-display text-sm font-semibold uppercase tracking-widest">Lyssna</span>
      </button>

      <ul className="relative mt-10 grid grid-cols-1 gap-3">
        {ANSWERS.map((a, i) => (
          <li key={a}>
            <button
              type="button"
              onClick={() => setPicked(i)}
              disabled={seconds <= 0}
              className={`flex w-full items-center gap-4 rounded-3xl p-3 text-left transition active:scale-[0.98] ${picked === i ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"}`}
            >
              <span className={`flex h-11 w-11 items-center justify-center rounded-2xl font-display font-extrabold ${picked === i ? "bg-primary-foreground/20" : "bg-background/50 text-accent-2"}`}>{LETTERS[i]}</span>
              <span className="text-lg font-semibold">{a}</span>
            </button>
          </li>
        ))}
      </ul>

      <p className="relative mt-auto pt-8 text-center text-sm text-muted-foreground">
        {seconds <= 0 && picked === null ? "Tiden är ute!" : "Tryck på play för att höra klippet"}
      </p>
    </main>
  );
}

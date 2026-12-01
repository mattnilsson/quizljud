import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { QuizAudioButton } from "@/components/quiz-audio-button";
import { AbortGame } from "@/components/abort-game";
import { GAME_LENGTH, QUESTION_SECONDS, getQuestion, readGameSearch, type GameSearch } from "@/lib/quiz";
import { playQuizSound } from "@/lib/quiz-audio";

export const Route = createFileRoute("/fraga")({
  validateSearch: readGameSearch,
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
  component: QuestionPage,
});

const LETTERS = ["A", "B", "C", "D"];

function QuestionPage() {
  const game = Route.useSearch();
  return <Fraga key={`${game.spel}-${game.q}`} game={game} />;
}

function Fraga({ game }: { game: GameSearch }) {
  const { spel, q } = game;
  const question = getQuestion(spel, q);
  const startedAt = useRef(Date.now());
  const answerMs = useRef(QUESTION_SECONDS * 1000);
  const [seconds, setSeconds] = useState(QUESTION_SECONDS);
  const [picked, setPicked] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const pausedAt = useRef<number | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (paused || (picked === null && seconds > 0)) return;
    const t = setTimeout(() => navigate({ to: "/reveal", search: picked === null ? { ...game, ms: answerMs.current } : { ...game, svar: picked, ms: answerMs.current } }), 1200);
    return () => clearTimeout(t);
  }, [picked, seconds, navigate, game, paused]);

  useEffect(() => {
    if (paused || seconds <= 0 || picked !== null) return;
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds, picked, paused]);

  if (!question) return null;

  return (
    <main className="relative mx-auto flex min-h-[100dvh] max-w-md flex-col overflow-hidden px-6 pb-8 pt-12 font-sans">
      <div className="relative flex items-start justify-between">
        <div>
          <span className="text-sm font-bold uppercase tracking-[0.3em] text-muted-foreground">Fråga</span>
          <p className="font-display text-4xl font-extrabold text-foreground">
            {q + 1} <span className="text-base text-muted-foreground">AV {GAME_LENGTH}</span>
          </p>
        </div>
        <div className="flex items-center gap-2">
        <AbortGame onPause={(value) => {
          if (value) pausedAt.current = Date.now();
          else if (pausedAt.current !== null) { startedAt.current += Date.now() - pausedAt.current; pausedAt.current = null; }
          setPaused(value);
        }} />
        <div className="flex h-16 w-16 items-center justify-center rounded-full border-4 border-accent-2 font-display text-2xl font-extrabold text-accent-2" aria-label={`${seconds} sekunder kvar`}>
          {seconds}
        </div>
        </div>
      </div>

      {paused ? <div className="mx-auto mt-10 h-40 w-40" /> : <QuizAudioButton sound={question.sound} audioSrc={question.audioSrc} large />}

      <ul className="relative mt-10 grid grid-cols-1 gap-3">
        {question.answers.map((a, i) => (
          <li key={a}>
            <Button
              type="button"
              onClick={() => {
                answerMs.current = Math.min(Date.now() - startedAt.current, QUESTION_SECONDS * 1000);
                setPicked(i);
                void playQuizSound(i === question.correct ? "correct" : "wrong").catch(() => {});
              }}
              disabled={seconds <= 0 || picked !== null}
              aria-pressed={picked === i}
              className={`flex h-auto min-h-[68px] w-full justify-start gap-4 whitespace-normal rounded-3xl p-3 text-left transition active:scale-[0.98] disabled:opacity-100 ${picked === i ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground hover:bg-secondary/80"}`}
            >
              <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl font-display font-extrabold ${picked === i ? "bg-primary-foreground/20" : "bg-background/50 text-accent-2"}`}>{LETTERS[i]}</span>
              <span className="min-w-0 break-words text-lg font-semibold">{a}</span>
            </Button>
          </li>
        ))}
      </ul>

      <p className="relative mt-auto pt-8 text-center text-sm text-muted-foreground">
        {seconds <= 0 && picked === null ? "Tiden är ute!" : picked !== null ? "Svar låst" : "Vad hör du?"}
      </p>
    </main>
  );
}

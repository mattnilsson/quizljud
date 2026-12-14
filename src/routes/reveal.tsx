import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { QuizAudioButton } from "@/components/quiz-audio-button";
import { GAME_LENGTH, getAnswerPoints, getNextQuestion, getQuestion, readAnswer, readAnswerMs, readGameSearch, type GameSearch } from "@/lib/quiz";

export const Route = createFileRoute("/reveal")({
  validateSearch: (s: Record<string, unknown>): GameSearch & { ms: number; svar?: number } => {
    const game = { ...readGameSearch(s), ms: readAnswerMs(s) };
    const answer = readAnswer(s);
    return answer === undefined ? game : { ...game, svar: answer };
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

const LETTERS = ["A", "B", "C", "D"];

function Reveal() {
  const { spel, q, ratt, poang, tid, svar, ms, facit } = Route.useSearch();
  const question = getQuestion(spel, q);
  if (!question) return null;
  const right = svar === question.correct;
  const points = getAnswerPoints(question, svar, ms);
  const next = getNextQuestion(q);
  const updated = { spel, q, ratt: ratt + (right ? 1 : 0), poang: poang + points, tid: tid + ms, facit: (facit ?? "") + (right ? "1" : "0") };
  return (
    <main className="relative mx-auto flex min-h-[100dvh] max-w-md flex-col overflow-hidden px-6 pb-8 pt-12 font-sans">
      <span className="relative text-sm font-bold uppercase tracking-[0.3em] text-muted-foreground">Fråga {q + 1} av {GAME_LENGTH}</span>
      <h1 className={`relative mt-2 font-display text-4xl font-extrabold sm:text-5xl ${right ? "text-accent-2" : "text-primary"}`}>
        {right ? "RÄTT!" : "TYVÄRR!"}
      </h1>
      <p className="relative mt-4 text-muted-foreground">{svar === undefined ? "Tiden tog slut. " : `Du svarade på ${(ms / 1000).toFixed(1).replace(".", ",")} s. `}Rätt svar var</p>
      <p className="relative break-words font-display text-2xl font-extrabold text-accent-2">{question.answers[question.correct]}</p>

      <ul className="relative mt-8 grid gap-3">
        {question.answers.map((a, i) => {
          const isCorrect = i === question.correct;
          const isMine = i === svar;
          return (
            <li key={a} className={`flex min-h-[68px] items-center gap-3 rounded-3xl p-3 ${isCorrect ? "border-2 border-accent-2 bg-accent-2/15" : isMine ? "border-2 border-primary bg-primary/15" : "bg-secondary opacity-60"}`}>
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-background/50 font-display font-extrabold text-accent-2">{LETTERS[i]}</span>
              <div className="min-w-0 flex-1">
                <span className="break-words text-lg font-semibold text-foreground">{a}</span>
                {isMine && <span className="block text-xs font-bold uppercase text-muted-foreground">Ditt svar</span>}
              </div>
            </li>
          );
        })}
      </ul>

      <div className="relative mt-8 flex items-baseline justify-center gap-2">
        <span className="font-display text-5xl font-extrabold text-foreground">+{points}</span>
        <span className="text-muted-foreground">poäng</span>
      </div>

      <div className="relative mt-auto grid gap-3 pt-8">
        <QuizAudioButton key={q} sound={question.sound} audioSrc={question.audioSrc} />
        <Button asChild className="h-16 rounded-3xl font-display text-base font-extrabold uppercase shadow-glow active:scale-[0.98]">
          {next === null ? <Link to="/slutresultat" search={{ spel, ratt: updated.ratt, poang: updated.poang, tid: updated.tid, facit: updated.facit }}>Visa slutresultat</Link> : <Link to="/fraga" search={{ ...updated, q: next }}>Nästa fråga</Link>}
        </Button>
        <Button asChild variant="ghost" className="h-12 font-display text-sm font-semibold text-accent-2">
          <Link to="/leaderboard" search={{ ...updated, senast: points }}>Visa ställningen</Link>
        </Button>
      </div>
    </main>
  );
}

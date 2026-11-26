import { useEffect, useState } from "react";
import { HISTORY_KEY, addResult, parseHistory } from "@/lib/game-history";

export function SaveGameResult({ spel, poang, ratt, tid }: { spel: string; poang: number; ratt: number; tid: number }) {
  const [best, setBest] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    try {
      const history = parseHistory(localStorage.getItem(HISTORY_KEY));
      const saved = addResult(history, { id: `${spel}|${poang}|${ratt}|${tid}`, date: new Date().toISOString(), points: poang, correct: ratt, time: tid });
      localStorage.setItem(HISTORY_KEY, JSON.stringify(saved.history));
      setBest(saved.result.personalBest);
      setFailed(false);
    } catch { setFailed(true); }
  }, [spel, poang, ratt, tid]);
  return failed ? <p role="status" className="mb-5 text-center text-sm text-destructive">Resultatet kunde inte sparas på den här enheten.</p> : best ? <p role="status" className="mb-5 text-center font-display text-sm font-bold text-accent-2">🏆 Nytt personbästa!</p> : null;
}
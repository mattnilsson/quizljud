import { GAME_LENGTH, MAX_POINTS, QUESTION_SECONDS } from "@/lib/quiz";

export const HISTORY_KEY = "vad-hor-du.history.v1";
export type GameResult = { id: string; date: string; points: number; correct: number; time: number; personalBest: boolean };

export function parseHistory(raw: string | null): GameResult[] {
  try {
    const value: unknown = JSON.parse(raw ?? "[]");
    if (!Array.isArray(value)) return [];
    return value.filter((row): row is GameResult => {
      if (!row || typeof row !== "object") return false;
      const r = row as Record<string, unknown>;
      return typeof r["id"] === "string" && typeof r["date"] === "string" && Number.isFinite(Date.parse(r["date"])) &&
        typeof r["personalBest"] === "boolean" &&
        [ [r["points"], GAME_LENGTH * MAX_POINTS], [r["correct"], GAME_LENGTH], [r["time"], GAME_LENGTH * QUESTION_SECONDS * 1000] ].every(([v, max]) => typeof v === "number" && typeof max === "number" && Number.isInteger(v) && v >= 0 && v <= max);
    });
  } catch { return []; }
}

export function addResult(history: GameResult[], result: Omit<GameResult, "personalBest">): { history: GameResult[]; result: GameResult } {
  const existing = history.find(r => r.id === result.id);
  if (existing) return { history, result: existing };
  const best = Math.max(0, ...history.map(r => r.points));
  const saved = { ...result, personalBest: result.points > best };
  return { history: [saved, ...history], result: saved };
}
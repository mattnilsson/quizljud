export type SoundKind = "doorbell" | "busy" | "alarm" | "microwave";

export const QUESTIONS: readonly { sound: SoundKind; answers: readonly string[]; correct: number }[] = [
  { sound: "doorbell", answers: ["Dörrklocka", "Väckarklocka", "Telefon", "Mikrovågsugn"], correct: 0 },
  { sound: "busy", answers: ["Brandvarnare", "Upptagetton", "Dörrklocka", "Väckarklocka"], correct: 1 },
  { sound: "alarm", answers: ["Mikrovågsugn", "Telefon", "Väckarklocka", "Dörrklocka"], correct: 2 },
  { sound: "microwave", answers: ["Upptagetton", "Dörrklocka", "Väckarklocka", "Mikrovågsugn"], correct: 3 },
];

export const QUESTION_SECONDS = 12;

export function readQuestionSearch(search: Record<string, unknown>): { q: number } {
  const value = Number(search["q"]);
  return { q: Number.isInteger(value) && value >= 0 && value < QUESTIONS.length ? value : 0 };
}

export function readAnswer(search: Record<string, unknown>): number | undefined {
  if (search["svar"] === undefined || search["svar"] === null || search["svar"] === "") return undefined;
  const value = Number(search["svar"]);
  return Number.isInteger(value) && value >= 0 && value <= 3 ? value : undefined;
}

export function getNextQuestion(q: number): number | null {
  return q + 1 < QUESTIONS.length ? q + 1 : null;
}

export function getAnswerPoints(q: number, answer: number | undefined): number {
  return answer !== undefined && answer === QUESTIONS[q]?.correct ? 100 : 0;
}
export function readScore(search: Record<string, unknown>): { ratt: number } {
  const value = Number(search["ratt"]);
  return { ratt: Number.isInteger(value) && value >= 0 && value <= QUESTIONS.length ? value : 0 };
}

export function readQuestionScoreSearch(search: Record<string, unknown>): { q: number; ratt: number } {
  return { ...readQuestionSearch(search), ...readScore(search) };
}

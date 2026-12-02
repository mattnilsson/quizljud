import koltrast from "@/assets/audio/koltrast.mp3.asset.json";
import kattuggla from "@/assets/audio/kattuggla.mp3.asset.json";
import gok from "@/assets/audio/gok.mp3.asset.json";
import bofink from "@/assets/audio/bofink.mp3.asset.json";

// Browser-safe quiz rules: question bank, game seed, speed scoring and opponents.
export type SoundKind =
  | "doorbell" | "busy" | "alarm" | "microwave" | "siren" | "heartbeat" | "clock" | "thunder"
  | "rain" | "sos" | "phone" | "horn" | "sonar" | "dial" | "piano" | "drum" | "whistle"
  | "laser" | "wind" | "smoke";

type BankRow = [SoundKind, string, string, string, string];
const BANK_ROWS: BankRow[] = [
  ["doorbell", "Dörrklocka", "Väckarklocka", "Telefon", "Mikrovågsugn"],
  ["busy", "Upptagetton", "Brandvarnare", "Dörrklocka", "Kopplingston"],
  ["alarm", "Väckarklocka", "Mikrovågsugn", "Brandvarnare", "Biltuta"],
  ["microwave", "Mikrovågsugn", "Upptagetton", "Diskmaskin", "Dörrklocka"],
  ["siren", "Ambulanssiren", "Visselpipa", "Laserpistol", "Biltuta"],
  ["heartbeat", "Hjärtslag", "Trumkomp", "Tickande klocka", "Fotsteg"],
  ["clock", "Tickande klocka", "Hjärtslag", "Morsekod", "Droppande kran"],
  ["thunder", "Åska", "Vind", "Regn", "Fyrverkeri"],
  ["rain", "Regn", "Vind", "Stekpanna", "Åska"],
  ["sos", "Morsekod (SOS)", "Upptagetton", "Väckarklocka", "Ubåtsekolod"],
  ["phone", "Telefonsignal", "Dörrklocka", "Väckarklocka", "Mejlnotis"],
  ["horn", "Biltuta", "Ambulanssiren", "Fartygstuta", "Visselpipa"],
  ["sonar", "Ubåtsekolod", "Laserpistol", "Mejlnotis", "Dörrklocka"],
  ["dial", "Kopplingston", "Upptagetton", "Mikrovågsugn", "Brandvarnare"],
  ["piano", "Pianoskala", "Dörrklocka", "Spelautomat", "Xylofon"],
  ["drum", "Trumkomp", "Hjärtslag", "Fotsteg", "Tickande klocka"],
  ["whistle", "Visselpipa", "Ambulanssiren", "Fågelsång", "Tekokare"],
  ["laser", "Laserpistol", "Ubåtsekolod", "Ambulanssiren", "Spelautomat"],
  ["wind", "Vind", "Regn", "Åska", "Dammsugare"],
  ["smoke", "Brandvarnare", "Väckarklocka", "Mikrovågsugn", "Upptagetton"],
];

export type Question = { sound: SoundKind; audioSrc?: string; answers: string[]; correct: number };

// The correct answer's position rotates so it is not always "A".
const SYNTH_QUESTIONS: Question[] = BANK_ROWS.map(([sound, right, ...wrong], i) => {
  const correct = (i * 3 + 1) % 4;
  const answers = [...wrong];
  answers.splice(correct, 0, right);
  return { sound, answers, correct };
});

// Real field recordings from Wikimedia Commons (CC BY / CC BY-SA, see AGENTS.md); `sound` is unused when audioSrc is set.
const BIRD_ROWS: [string, string, string, string, string][] = [
  [koltrast.url, "Koltrast", "Taltrast", "Rödhake", "Björktrast"],
  [kattuggla.url, "Kattuggla", "Hornuggla", "Berguv", "Pärluggla"],
  [gok.url, "Gök", "Turturduva", "Ringduva", "Härfågel"],
  [bofink.url, "Bofink", "Grönfink", "Bergfink", "Gulsparv"],
];
const BIRD_QUESTIONS: Question[] = BIRD_ROWS.map(([audioSrc, right, ...wrong], i) => {
  const correct = (i * 3 + 2) % 4;
  const answers = [...wrong];
  answers.splice(correct, 0, right);
  return { sound: "whistle", audioSrc, answers, correct };
});
export const QUESTION_BANK: readonly Question[] = [...SYNTH_QUESTIONS, ...BIRD_QUESTIONS];

export const GAME_LENGTH = 10;
export const QUESTION_SECONDS = 12;
export const MAX_POINTS = 1000;
export const MIN_POINTS = 500;

/** Picks GAME_LENGTH unique questions; call from an event handler (uses randomness). */
export function newGame(random: () => number = Math.random): string {
  const ids = QUESTION_BANK.map((_, i) => i);
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [ids[i], ids[j]] = [ids[j]!, ids[i]!];
  }
  return ids.slice(0, GAME_LENGTH).join(".");
}

export function parseGame(spel: unknown): number[] {
  const ids = typeof spel === "string" ? spel.split(".").map(Number) : [];
  const valid = ids.length === GAME_LENGTH && new Set(ids).size === GAME_LENGTH &&
    ids.every(id => Number.isInteger(id) && id >= 0 && id < QUESTION_BANK.length);
  return valid ? ids : Array.from({ length: GAME_LENGTH }, (_, i) => i);
}

export function getQuestion(spel: string, q: number): Question | undefined {
  const id = parseGame(spel)[q];
  return id === undefined ? undefined : QUESTION_BANK[id];
}

export type GameSearch = { spel: string; q: number; ratt: number; poang: number; tid: number };

function int(value: unknown, max: number): number {
  const n = Number(value);
  return Number.isInteger(n) && n >= 0 && n <= max ? n : 0;
}

export function readGameSearch(search: Record<string, unknown>): GameSearch {
  return {
    spel: parseGame(search["spel"]).join("."),
    q: int(search["q"], GAME_LENGTH - 1),
    ratt: int(search["ratt"], GAME_LENGTH),
    poang: int(search["poang"], GAME_LENGTH * MAX_POINTS),
    tid: int(search["tid"], GAME_LENGTH * QUESTION_SECONDS * 1000),
  };
}

export function readAnswer(search: Record<string, unknown>): number | undefined {
  if (search["svar"] === undefined || search["svar"] === null || search["svar"] === "") return undefined;
  const value = Number(search["svar"]);
  return Number.isInteger(value) && value >= 0 && value <= 3 ? value : undefined;
}

export function readAnswerMs(search: Record<string, unknown>): number {
  return int(search["ms"], QUESTION_SECONDS * 1000);
}

export function getNextQuestion(q: number): number | null {
  return q + 1 < GAME_LENGTH ? q + 1 : null;
}

/** Correct answers earn 1000 points instantly, sliding down to 500 at the time limit. */
export function speedPoints(ms: number): number {
  const share = Math.min(Math.max(ms, 0), QUESTION_SECONDS * 1000) / (QUESTION_SECONDS * 1000);
  return Math.round(MAX_POINTS - (MAX_POINTS - MIN_POINTS) * share);
}

export function getAnswerPoints(question: Question, answer: number | undefined, ms: number): number {
  return answer !== undefined && answer === question.correct ? speedPoints(ms) : 0;
}

// Opponents: deterministic per game seed so every screen shows the same results.
export const OPPONENTS = [
  { name: "Anna", avatar: "bg-player-anna", skill: 0.75 },
  { name: "Maria", avatar: "bg-player-maria", skill: 0.6 },
  { name: "Peter", avatar: "bg-player-peter", skill: 0.45 },
] as const;

function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return (h >>> 0) / 4294967296;
}

export function opponentPoints(spel: string, name: string, skill: number, q: number): number {
  if (hash(`${spel}|${name}|${q}|ok`) >= skill) return 0;
  return speedPoints(Math.round(1500 + hash(`${spel}|${name}|${q}|ms`) * 8500));
}

export function opponentTotal(spel: string, name: string, skill: number, upToQ: number): number {
  let sum = 0;
  for (let q = 0; q <= upToQ; q++) sum += opponentPoints(spel, name, skill, q);
  return sum;
}

export type Standing = { name: string; avatar: string; points: number; mine: boolean };

export function getStandings(spel: string, q: number, myName: string, myPoints: number): Standing[] {
  const rows: Standing[] = [
    { name: myName, avatar: "bg-player-johan", points: myPoints, mine: true },
    ...OPPONENTS.map(o => ({ name: o.name, avatar: o.avatar, points: q < 0 ? 0 : opponentTotal(spel, o.name, o.skill, q), mine: false })),
  ];
  return rows.sort((a, b) => b.points - a.points || Number(b.mine) - Number(a.mine));
}

export function formatPoints(points: number): string {
  return points.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

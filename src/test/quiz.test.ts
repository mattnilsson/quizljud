import { describe, expect, it } from "vitest";
import { GAME_LENGTH, QUESTION_BANK, QUESTION_SECONDS, getAnswerPoints, getNextQuestion, getStandings, newGame, parseGame, readAnswer, readGameSearch, speedPoints } from "@/lib/quiz";

describe("Ljudquiz", () => {
  it("har bara riktiga inspelningar (10 fåglar) med fyra svar var", () => {
    expect(QUESTION_BANK).toHaveLength(10);
    const right = QUESTION_BANK.map(q => q.answers[q.correct]);
    expect(new Set(right).size).toBe(10);
    for (const name of ["Koltrast", "Kattuggla", "Gök", "Bofink", "Talgoxe", "Kråka", "Skata", "Gräsand", "Trana", "Gröngöling"])
      expect(right).toContain(name);
    expect(QUESTION_BANK.filter(q => q.audioSrc).length).toBe(10);
    for (const q of QUESTION_BANK) { expect(q.answers).toHaveLength(4); expect(new Set(q.answers).size).toBe(4); }
  });
  it("en omgång är 10 unika frågor ur banken", () => {
    const ids = parseGame(newGame());
    expect(ids).toHaveLength(10);
    expect(new Set(ids).size).toBe(10);
  });
  it("ogiltig omgång faller tillbaka till frågorna 0–9", () => {
    expect(parseGame("1.1.2")).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
  });
  it("tar slut efter fråga 10", () => {
    expect(getNextQuestion(8)).toBe(9);
    expect(getNextQuestion(9)).toBeNull();
    expect(GAME_LENGTH).toBe(10);
  });
  it("snabbhetspoäng: 1000 direkt, 750 vid halva tiden, 500 vid 12 s", () => {
    expect(QUESTION_SECONDS).toBe(12);
    expect(speedPoints(0)).toBe(1000);
    expect(speedPoints(6000)).toBe(750);
    expect(speedPoints(12000)).toBe(500);
  });
  it("fel svar eller inget svar ger 0 poäng", () => {
    const q = QUESTION_BANK[0]!;
    expect(getAnswerPoints(q, q.correct, 0)).toBe(1000);
    expect(getAnswerPoints(q, (q.correct + 1) % 4, 0)).toBe(0);
    expect(getAnswerPoints(q, undefined, 0)).toBe(0);
  });
  it("tolkar aldrig utebliven svar som A", () => {
    for (const svar of [undefined, null, "", "x", -1, 4]) expect(readAnswer({ svar })).toBeUndefined();
  });
  it("ogiltiga poäng i adressen blir 0", () => {
    expect(readGameSearch({ poang: "99999", ratt: "11" })).toMatchObject({ poang: 0, ratt: 0 });
  });
  it("motståndarnas poäng är samma för samma omgång och sorteras", () => {
    const spel = newGame();
    const a = getStandings(spel, 3, "Du", 5000);
    expect(getStandings(spel, 3, "Du", 5000)).toEqual(a);
    expect(a).toHaveLength(4);
    for (let i = 1; i < a.length; i++) expect(a[i - 1]!.points).toBeGreaterThanOrEqual(a[i]!.points);
  });
});

import { getRoundSummary as summary, readGameSearch as readSearch } from "@/lib/quiz";
describe("round summary", () => {
  it("marks each question right or wrong from facit", () => {
    const items = summary("0.1.2", "10");
    expect(items.slice(0, 3).map((i) => i.right)).toEqual([true, false, null]);
  });
  it("drops an invalid facit", () => {
    expect(readSearch({ facit: "12" }).facit).toBeUndefined();
    expect(readSearch({ facit: "101" }).facit).toBe("101");
  });
});

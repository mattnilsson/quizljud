import { describe, expect, it } from "vitest";
import { addResult, parseHistory } from "@/lib/game-history";

const first = { id: "game-1", date: "2026-11-26T07:00:00.000Z", points: 3000, correct: 3, time: 20000 };

describe("Lokal spelhistorik", () => {
  it("sparar poäng, rätt och svarstid för en avslutad omgång", () => {
    const saved = addResult([], first);
    expect(parseHistory(JSON.stringify(saved.history))).toEqual([{ ...first, personalBest: true }]);
  });
  it("markerar bara ett högre poängresultat som nytt personbästa", () => {
    const history = addResult([], first).history;
    expect(addResult(history, { ...first, id: "higher", points: 5001 }).result.personalBest).toBe(true);
    expect(addResult(history, { ...first, id: "equal" }).result.personalBest).toBe(false);
    expect(addResult(history, { ...first, id: "lower", points: 4999 }).result.personalBest).toBe(false);
  });
  it("skapar inte dubbla resultat vid omladdning", () => {
    const history = addResult([], first).history;
    expect(addResult(history, first).history).toHaveLength(1);
  });
  it("hanterar tomma och trasiga sparade värden", () => {
    expect(parseHistory(null)).toEqual([]);
    expect(parseHistory("broken")).toEqual([]);
    expect(parseHistory(JSON.stringify([{ ...first, personalBest: true, points: 10001 }]))).toEqual([]);
    expect(parseHistory(JSON.stringify([{ ...first, personalBest: true, correct: 11 }]))).toEqual([]);
  });
});
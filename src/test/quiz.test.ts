import { describe, expect, it } from "vitest";
import { QUESTIONS, QUESTION_SECONDS, getNextQuestion, getAnswerPoints, readAnswer, readQuestionSearch } from "@/lib/quiz";

describe("Local sound quiz", () => {
  it("has four distinct sound questions with four choices each", () => {
    expect(QUESTIONS).toHaveLength(4);
    expect(new Set(QUESTIONS.map(q => q.sound)).size).toBe(4);
    for (const question of QUESTIONS) {
      expect(question.answers).toHaveLength(4);
      expect(question.answers[question.correct]).toBeTruthy();
    }
  });
  it("progresses through four questions and ends after the fourth", () => {
    expect([0, 1, 2, 3].map(getNextQuestion)).toEqual([1, 2, 3, null]);
  });
  it("defaults invalid or absent question numbers to the first question", () => {
    for (const q of [undefined, "bad", -1, 4, 0.5]) expect(readQuestionSearch({ q })).toEqual({ q: 0 });
    expect(readQuestionSearch({ q: "3" })).toEqual({ q: 3 });
  });
  it("keeps the existing twelve-second limit", () => {
    expect(QUESTION_SECONDS).toBe(12);
  });
  it("awards the existing 100 points only for the current correct answer", () => {
    for (const [q, question] of QUESTIONS.entries()) {
      expect(getAnswerPoints(q, question.correct)).toBe(100);
      expect(getAnswerPoints(q, (question.correct + 1) % 4)).toBe(0);
      expect(getAnswerPoints(q, undefined)).toBe(0);
    }
  });
  it("never interprets no answer as choice A", () => {
    for (const svar of [undefined, null, "", "bad", -1, 4]) expect(readAnswer({ svar })).toBeUndefined();
    expect(readAnswer({ svar: "0" })).toBe(0);
  });
});
import { readScore as readScoreRule } from "@/lib/quiz";
describe("antal rätt", () => {
  it("läser giltigt antal rätt", () => expect(readScoreRule({ ratt: "3" })).toEqual({ ratt: 3 }));
  it("ogiltigt eller för högt antal blir 0", () => {
    expect(readScoreRule({ ratt: "9" })).toEqual({ ratt: 0 });
    expect(readScoreRule({ ratt: "x" })).toEqual({ ratt: 0 });
  });
});

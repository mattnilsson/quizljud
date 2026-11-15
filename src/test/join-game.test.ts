import { describe, expect, it } from "vitest";
import { validateJoinGame } from "@/lib/join-game";

describe("Join example game", () => {
  it("requires a four-digit room code", () => {
    for (const code of ["", "482", "48211", "abcd"]) {
      expect(validateJoinGame(code, "Mattias")).toBe("Ange en rumskod med fyra siffror.");
    }
  });
  it("requires a nonempty name", () => {
    expect(validateJoinGame("4821", "  ")).toBe("Ange ditt namn.");
  });
  it("only joins the existing example room", () => {
    expect(validateJoinGame("1234", "Mattias")).toBe("Inget exempelrum med den koden. Använd 4821.");
    expect(validateJoinGame("4821", " Mattias ")).toBeNull();
  });
});
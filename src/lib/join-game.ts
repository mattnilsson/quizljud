export function validateJoinGame(code: string, name: string) {
  if (!/^\d{4}$/.test(code.trim())) return "Ange en rumskod med fyra siffror.";
  if (!name.trim()) return "Ange ditt namn.";
  if (code.trim() !== "4821") return "Inget exempelrum med den koden. Använd 4821.";
  return null;
}
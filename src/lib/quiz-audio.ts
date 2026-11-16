import type { SoundKind } from "./quiz";

// Synthesis stays in a user-initiated browser call: no network or audio on import.
export async function playQuizSound(sound: SoundKind, onEnded: () => void): Promise<() => void> {
  const context = new AudioContext();
  try {
    await context.resume();
    const start = context.currentTime + 0.05;
    const tone = (offset: number, duration: number, frequency: number, type: OscillatorType = "sine") => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = type;
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0, start + offset);
      gain.gain.linearRampToValueAtTime(0.16, start + offset + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, start + offset + duration);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(start + offset);
      oscillator.stop(start + offset + duration);
    };
    let duration = 3;
    if (sound === "doorbell") {
      tone(0, 1.2, 660); tone(0, 1.2, 1320);
      tone(0.65, 1.8, 523); tone(0.65, 1.8, 1046);
      duration = 2.5;
    } else if (sound === "busy") {
      for (let i = 0; i < 4; i++) {
        tone(i * 0.75, 0.35, 480); tone(i * 0.75, 0.35, 620);
      }
    } else if (sound === "alarm") {
      for (let i = 0; i < 12; i++) tone(i * 0.22, 0.11, 1800, "square");
    } else {
      for (let i = 0; i < 3; i++) tone(i * 0.85, 0.6, 2400);
    }
    let stopped = false;
    const finish = () => {
      if (stopped) return;
      stopped = true;
      void context.close().catch(() => {});
      onEnded();
    };
    const timer = window.setTimeout(finish, (duration + 0.1) * 1000);
    return () => { window.clearTimeout(timer); finish(); };
  } catch (error) {
    await context.close().catch(() => {});
    throw error;
  }
}
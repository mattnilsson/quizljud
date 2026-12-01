import type { SoundKind } from "./quiz";

type Tools = {
  tone: (offset: number, duration: number, frequency: number, type?: OscillatorType, volume?: number, endFrequency?: number) => void;
  noise: (offset: number, duration: number, filterHz: number, volume?: number, filter?: BiquadFilterType) => void;
};

/** Play an actual recording when supplied, otherwise keep the existing synthesized sound.
 * A broken recording is an error, not a substitute sound that could misidentify an animal.
 * Browser media objects are created only inside this user-initiated call.
 */
export async function playQuestionSound(
  sound: SoundKind,
  audioSrc: string | undefined,
  onEnded: () => void = () => {},
  onError: () => void = () => {},
): Promise<() => void> {
  if (audioSrc === undefined) return playQuizSound(sound, onEnded);
  if (!audioSrc.trim()) throw new Error("Missing recording URL");

  const audio = new Audio(audioSrc);
  let stopped = false;
  const cleanup = () => {
    audio.removeEventListener("ended", finish);
    audio.removeEventListener("error", fail);
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
  };
  const finish = () => {
    if (stopped) return;
    stopped = true;
    cleanup();
    onEnded();
  };
  const fail = () => {
    if (stopped) return;
    finish();
    onError();
  };
  audio.addEventListener("ended", finish);
  audio.addEventListener("error", fail);
  try {
    await audio.play();
    return finish;
  } catch (error) {
    stopped = true;
    cleanup();
    throw error;
  }
}

// Each sound returns its length in seconds.
const SOUNDS: Record<SoundKind | "correct" | "wrong", (t: Tools) => number> = {
  doorbell: ({ tone }) => { tone(0, 1.2, 660); tone(0, 1.2, 1320, "sine", 0.06); tone(0.65, 1.8, 523); tone(0.65, 1.8, 1046, "sine", 0.06); return 2.5; },
  busy: ({ tone }) => { for (let i = 0; i < 4; i++) { tone(i * 0.75, 0.35, 480); tone(i * 0.75, 0.35, 620); } return 3; },
  alarm: ({ tone }) => { for (let i = 0; i < 12; i++) tone(i * 0.22, 0.11, 1800, "square", 0.08); return 2.8; },
  microwave: ({ tone }) => { for (let i = 0; i < 3; i++) tone(i * 0.85, 0.6, 2400); return 2.6; },
  siren: ({ tone }) => { for (let i = 0; i < 4; i++) { tone(i * 0.8, 0.4, 960, "triangle"); tone(i * 0.8 + 0.4, 0.4, 720, "triangle"); } return 3.2; },
  heartbeat: ({ tone }) => { for (let i = 0; i < 4; i++) { tone(i * 0.8, 0.12, 60, "sine", 0.5, 40); tone(i * 0.8 + 0.22, 0.14, 55, "sine", 0.4, 35); } return 3.2; },
  clock: ({ tone }) => { for (let i = 0; i < 8; i++) tone(i * 0.4, 0.03, i % 2 ? 2200 : 2600, "square", 0.1); return 3.2; },
  thunder: ({ noise }) => { noise(0, 0.4, 900, 0.5); noise(0.2, 3, 200, 0.6); return 3.2; },
  rain: ({ noise }) => { noise(0, 3.2, 4000, 0.18, "highpass"); return 3.2; },
  sos: ({ tone }) => {
    const p = [0.12, 0.12, 0.12, 0.36, 0.36, 0.36, 0.12, 0.12, 0.12]; let at = 0;
    p.forEach((d, i) => { tone(at, d, 700, "sine", 0.14); at += d + (i % 3 === 2 ? 0.3 : 0.1); });
    return at;
  },
  phone: ({ tone }) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 16; j++) tone(i * 1.6 + j * 0.05, 0.05, j % 2 ? 1300 : 1100, "square", 0.05); return 3; },
  horn: ({ tone }) => { tone(0, 0.35, 420, "sawtooth", 0.09); tone(0, 0.35, 500, "sawtooth", 0.07); tone(0.5, 1, 420, "sawtooth", 0.09); tone(0.5, 1, 500, "sawtooth", 0.07); return 1.6; },
  sonar: ({ tone }) => { for (let i = 0; i < 3; i++) tone(i * 1.1, 1, 1500, "sine", 0.18); return 3.3; },
  dial: ({ tone }) => { tone(0, 3, 425, "sine", 0.12); return 3; },
  piano: ({ tone }) => { [262, 294, 330, 349, 392, 440, 494, 523].forEach((f, i) => { tone(i * 0.3, 0.6, f, "triangle", 0.18); tone(i * 0.3, 0.4, f * 2, "sine", 0.04); }); return 3; },
  drum: ({ tone, noise }) => { for (let i = 0; i < 8; i++) { if (i % 2 === 0) tone(i * 0.35, 0.2, 110, "sine", 0.5, 45); else noise(i * 0.35, 0.15, 1800, 0.35); noise(i * 0.35, 0.05, 7000, 0.12, "highpass"); } return 3; },
  whistle: ({ tone }) => { tone(0, 0.25, 2800, "sine", 0.12); tone(0.35, 1.2, 2800, "sine", 0.12); for (let i = 0; i < 20; i++) tone(0.35 + i * 0.06, 0.03, 3000, "sine", 0.05); return 1.7; },
  laser: ({ tone }) => { for (let i = 0; i < 5; i++) tone(i * 0.4, 0.25, 1800, "sawtooth", 0.07, 200); return 2.2; },
  wind: ({ noise }) => { noise(0, 3.2, 500, 0.35); noise(0.8, 2, 800, 0.2); return 3.2; },
  smoke: ({ tone }) => { for (let i = 0; i < 6; i++) tone(i * 0.5, 0.25, 3200, "square", 0.06); return 3; },
  correct: ({ tone }) => { tone(0, 0.15, 880, "triangle", 0.2); tone(0.12, 0.35, 1320, "triangle", 0.2); return 0.5; },
  wrong: ({ tone }) => { tone(0, 0.45, 140, "sawtooth", 0.1, 90); return 0.5; },
};

// Synthesis stays in a user-initiated browser call: no network or audio on import.
export async function playQuizSound(sound: SoundKind | "correct" | "wrong", onEnded: () => void = () => {}): Promise<() => void> {
  const context = new AudioContext();
  try {
    await context.resume();
    const start = context.currentTime + 0.05;
    const envelope = (offset: number, duration: number, volume: number) => {
      const gain = context.createGain();
      gain.gain.setValueAtTime(0.0001, start + offset);
      gain.gain.linearRampToValueAtTime(volume, start + offset + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, start + offset + duration);
      gain.connect(context.destination);
      return gain;
    };
    const tools: Tools = {
      tone: (offset, duration, frequency, type = "sine", volume = 0.16, endFrequency) => {
        const osc = context.createOscillator();
        osc.type = type;
        osc.frequency.setValueAtTime(frequency, start + offset);
        if (endFrequency) osc.frequency.exponentialRampToValueAtTime(endFrequency, start + offset + duration);
        osc.connect(envelope(offset, duration, volume));
        osc.start(start + offset);
        osc.stop(start + offset + duration);
      },
      noise: (offset, duration, filterHz, volume = 0.3, filterType = "lowpass") => {
        const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * duration), context.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
        const src = context.createBufferSource();
        src.buffer = buffer;
        const filter = context.createBiquadFilter();
        filter.type = filterType;
        filter.frequency.value = filterHz;
        src.connect(filter);
        filter.connect(envelope(offset, duration, volume));
        src.start(start + offset);
      },
    };
    const duration = SOUNDS[sound](tools);
    let stopped = false;
    const finish = () => {
      if (stopped) return;
      stopped = true;
      void context.close().catch(() => {});
      onEnded();
    };
    const timer = window.setTimeout(finish, (duration + 0.2) * 1000);
    return () => { window.clearTimeout(timer); finish(); };
  } catch (error) {
    await context.close().catch(() => {});
    throw error;
  }
}

import { afterEach, describe, expect, it, vi } from "vitest";
import { playQuestionSound } from "@/lib/quiz-audio";

class TestAudio extends EventTarget {
  static instances: TestAudio[] = [];
  static rejectPlayback = false;
  pause = vi.fn();
  load = vi.fn();
  removeAttribute = vi.fn();
  play = vi.fn(() => TestAudio.rejectPlayback ? Promise.reject(new Error("Unsupported file")) : Promise.resolve());
  constructor(public src: string) { super(); TestAudio.instances.push(this); }
}

afterEach(() => {
  vi.unstubAllGlobals();
  TestAudio.instances = [];
  TestAudio.rejectPlayback = false;
});

function recording() {
  const audio = TestAudio.instances[0];
  if (!audio) throw new Error("No recording created");
  return audio;
}

describe("Riktiga ljudfiler", () => {
  it("spelar angiven MP3 utan att starta syntes", async () => {
    vi.stubGlobal("Audio", TestAudio);
    const synthesis = vi.fn();
    vi.stubGlobal("AudioContext", synthesis);
    const stop = await playQuestionSound("doorbell", "/recording.mp3");
    expect(recording().src).toBe("/recording.mp3");
    expect(recording().play).toHaveBeenCalledOnce();
    expect(synthesis).not.toHaveBeenCalled();
    stop();
  });
  it("stopp frigör ljudfilen och meddelar slut endast en gång", async () => {
    vi.stubGlobal("Audio", TestAudio);
    const ended = vi.fn();
    const stop = await playQuestionSound("doorbell", "/recording.ogg", ended);
    stop(); stop(); recording().dispatchEvent(new Event("ended"));
    expect(recording().pause).toHaveBeenCalledOnce();
    expect(recording().removeAttribute).toHaveBeenCalledWith("src");
    expect(recording().load).toHaveBeenCalledOnce();
    expect(ended).toHaveBeenCalledOnce();
  });
  it("naturligt slut frigör filen och återuppspelning skapar nytt ljud", async () => {
    vi.stubGlobal("Audio", TestAudio);
    const ended = vi.fn();
    await playQuestionSound("doorbell", "/recording.mp3", ended);
    recording().dispatchEvent(new Event("ended"));
    expect(ended).toHaveBeenCalledOnce();
    expect(recording().pause).toHaveBeenCalledOnce();
    const stop = await playQuestionSound("doorbell", "/recording.mp3");
    expect(TestAudio.instances).toHaveLength(2);
    stop();
  });
  it("trasiga inspelningar ger fel och ersätts inte med syntetiska ljud", async () => {
    vi.stubGlobal("Audio", TestAudio);
    const synthesis = vi.fn();
    vi.stubGlobal("AudioContext", synthesis);
    TestAudio.rejectPlayback = true;
    await expect(playQuestionSound("doorbell", "/missing.mp3")).rejects.toThrow("Unsupported file");
    expect(recording().pause).toHaveBeenCalledOnce();
    expect(synthesis).not.toHaveBeenCalled();
  });
  it("tom filadress ger fel", async () => {
    await expect(playQuestionSound("doorbell", " ")).rejects.toThrow("Missing recording URL");
  });
  it("filfel under uppspelning stoppar ljudet och meddelar felet", async () => {
    vi.stubGlobal("Audio", TestAudio);
    const failed = vi.fn();
    const ended = vi.fn();
    await playQuestionSound("doorbell", "/recording.mp3", ended, failed);
    recording().dispatchEvent(new Event("error"));
    expect(failed).toHaveBeenCalledOnce();
    expect(ended).toHaveBeenCalledOnce();
    expect(recording().pause).toHaveBeenCalledOnce();
  });
  it("frågor utan fil fortsätter att använda befintlig syntes", async () => {
    const resume = vi.fn().mockRejectedValue(new Error("Test synthesis"));
    const close = vi.fn().mockResolvedValue(undefined);
    class Context { resume = resume; close = close; }
    vi.stubGlobal("AudioContext", Context);
    vi.stubGlobal("Audio", TestAudio);
    await expect(playQuestionSound("doorbell", undefined)).rejects.toThrow("Test synthesis");
    expect(resume).toHaveBeenCalledOnce();
    expect(close).toHaveBeenCalledOnce();
    expect(TestAudio.instances).toHaveLength(0);
  });
});
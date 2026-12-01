import { useEffect, useRef, useState } from "react";
import { Play, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { playQuestionSound } from "@/lib/quiz-audio";
import type { SoundKind } from "@/lib/quiz";

export function QuizAudioButton({ sound, audioSrc, large = false }: { sound: SoundKind; audioSrc?: string | undefined; large?: boolean }) {
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState(false);
  const stop = useRef<(() => void) | null>(null);
  const request = useRef(0);

  useEffect(() => () => {
    request.current += 1;
    stop.current?.();
  }, [sound, audioSrc]);

  async function toggle() {
    if (playing) {
      request.current += 1;
      stop.current?.();
      stop.current = null;
      setPlaying(false);
      return;
    }
    const id = ++request.current;
    setError(false);
    setPlaying(true);
    try {
      const cancel = await playQuestionSound(sound, audioSrc, () => {
        if (request.current === id) { setPlaying(false); stop.current = null; }
      }, () => {
        if (request.current === id) setError(true);
      });
      if (request.current !== id) cancel();
      else stop.current = cancel;
    } catch {
      if (request.current === id) { setPlaying(false); setError(true); }
    }
  }

  return (
    <div className={large ? "relative mx-auto mt-10" : "relative"}>
      <Button type="button" onClick={toggle} aria-pressed={playing}
        variant={large ? "default" : "outline"}
        className={large
          ? "flex h-40 w-40 flex-col gap-3 rounded-full shadow-glow active:scale-[0.97]"
          : "h-14 w-full rounded-3xl border-2 border-accent-2 bg-transparent font-display font-bold uppercase text-accent-2 hover:bg-accent-2/10 hover:text-accent-2"}>
        {playing ? <Square aria-hidden className={large ? "!size-10" : ""} /> : <Play aria-hidden className={large ? "!size-12" : ""} />}
        <span className="font-display text-sm font-semibold uppercase">{playing ? "Stoppa" : large ? "Lyssna" : "Spela klippet igen"}</span>
        {large && <span aria-hidden className={`flex h-4 items-center gap-1 ${playing ? "sound-playing" : ""}`}>
          {[0, 1, 2, 3, 4].map(i => <span key={i} className="sound-bar h-2 w-1 rounded-full bg-primary-foreground" />)}
        </span>}
      </Button>
      {error && <p role="alert" className="mt-3 text-center text-sm text-destructive">Ljudet kunde inte spelas. Försök igen.</p>}
    </div>
  );
}
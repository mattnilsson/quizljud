import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

export function InstallApp() {
  const [prompt, setPrompt] = useState<InstallEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [help, setHelp] = useState(false);
  useEffect(() => {
    const display = window.matchMedia("(display-mode: standalone)");
    const sync = () => setInstalled(display.matches || (navigator as Navigator & { standalone?: boolean }).standalone === true);
    const ready = (event: Event) => { event.preventDefault(); setPrompt(event as InstallEvent); };
    const done = () => { setInstalled(true); setPrompt(null); setHelp(false); };
    sync();
    display.addEventListener("change", sync);
    window.addEventListener("beforeinstallprompt", ready);
    window.addEventListener("appinstalled", done);
    return () => { display.removeEventListener("change", sync); window.removeEventListener("beforeinstallprompt", ready); window.removeEventListener("appinstalled", done); };
  }, []);
  if (installed) return null;
  return <>
    <Button variant="ghost" className="mt-5 h-auto min-h-12 whitespace-normal text-accent-2" onClick={async () => {
      if (!prompt) { setHelp(true); return; }
      try { await prompt.prompt(); await prompt.userChoice; } catch { setHelp(true); }
      setPrompt(null);
    }}><Download aria-hidden />Lägg till på hemskärmen</Button>
    <Dialog open={help} onOpenChange={setHelp}>
      <DialogContent className="max-w-[calc(100%-2rem)] rounded-lg sm:max-w-md">
        <DialogTitle>Lägg till på hemskärmen</DialogTitle>
        <DialogDescription>Öppna quizljud.lovable.app i mobilens webbläsare, inte i förhandsvisningen.</DialogDescription>
        <p className="text-sm">Android: öppna menyn ⋮ i Chrome och välj ”Lägg till på startskärmen” eller ”Installera app”.</p>
        <p className="text-sm">iPhone: öppna i Safari, tryck på Dela och välj ”Lägg till på hemskärmen”.</p>
      </DialogContent>
    </Dialog>
  </>;
}
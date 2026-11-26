import { Link } from "@tanstack/react-router";
import { X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

export function AbortGame({ onPause }: { onPause: (paused: boolean) => void }) {
  const [open, setOpen] = useState(false);
  function change(value: boolean) { setOpen(value); onPause(value); }
  return <>
    <Button variant="ghost" size="icon" className="h-12 w-12" aria-label="Avbryt spel" title="Avbryt spel" onClick={() => change(true)}><X aria-hidden /></Button>
    <Dialog open={open} onOpenChange={change}>
      <DialogContent className="max-w-[calc(100%-2rem)] rounded-lg sm:max-w-md">
        <DialogTitle>Avbryta spelet?</DialogTitle>
        <DialogDescription>Den här omgången sparas inte. Dina tidigare resultat finns kvar.</DialogDescription>
        <Button className="min-h-12" onClick={() => change(false)}>Fortsätt spela</Button>
        <Button asChild variant="outline" className="min-h-12"><Link to="/">Avbryt och gå till startsidan</Link></Button>
      </DialogContent>
    </Dialog>
  </>;
}
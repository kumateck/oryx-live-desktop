import { useState } from "react";
import { Button } from "@/components/ui/button";

/** Asks before a dialog with unsaved changes closes. Show `notice` inside the dialog and close it with `close`. */
export function useDiscard(dirty: boolean, onClose: () => void) {
  const [asking, setAsking] = useState(false);
  const notice = asking ? <div role="alert" className="space-y-2 rounded-lg border p-3 text-sm"><p>Discard your unsaved changes?</p><div className="flex gap-2">
    <Button type="button" size="sm" variant="outline" onClick={() => setAsking(false)}>Keep editing</Button>
    <Button type="button" size="sm" variant="destructive" onClick={onClose}>Discard changes</Button></div></div> : null;
  return { close: () => { if (dirty) setAsking(true); else onClose(); }, notice };
}

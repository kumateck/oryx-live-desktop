import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { startWacomCapture, type WacomCapture, type WacomPoint } from "../lib/wacom-capture";

interface CaptureDialogProps { onClose: () => void; onUse: (image: string) => void }

export function WacomCaptureDialog(props: CaptureDialogProps) {
  return <Dialog open onOpenChange={(open) => { if (!open) props.onClose(); }}>
    <DialogContent className="sm:max-w-lg"><CaptureContent {...props} /></DialogContent>
  </Dialog>;
}

function CaptureContent({ onClose, onUse }: CaptureDialogProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const session = useRef<WacomCapture>(null);
  const lastPoint = useRef<WacomPoint>(null);
  const inkDrawn = useRef(false);
  const mounted = useRef(false);
  const [ready, setReady] = useState(false);
  const [hasInk, setHasInk] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    mounted.current = true;
    const controller = new AbortController();
    const target = canvas.current;
    const context = target?.getContext("2d");
    if (!target || !context) {
      const failed = window.setTimeout(() => setError("This browser could not open the signature preview."), 0);
      return () => {
        window.clearTimeout(failed);
        mounted.current = false;
      };
    }
    context.strokeStyle = "#1a1c1f";
    context.fillStyle = context.strokeStyle;
    context.lineWidth = 2.5;
    context.lineCap = "round";
    context.lineJoin = "round";

    const onPoint = (point: WacomPoint | null) => {
      if (controller.signal.aborted) return;
      const previous = lastPoint.current;
      lastPoint.current = point;
      if (!point) return;
      const x = 2 + point.x * (target.width - 4);
      const y = 2 + point.y * (target.height - 4);
      context.beginPath();
      if (previous) {
        context.moveTo(2 + previous.x * (target.width - 4), 2 + previous.y * (target.height - 4));
        context.lineTo(x, y);
        context.stroke();
      } else {
        context.arc(x, y, 1.25, 0, 2 * Math.PI);
        context.fill();
      }
      if (!inkDrawn.current) {
        inkDrawn.current = true;
        setHasInk(true);
      }
    };

    const start = async () => {
      try {
        session.current = await startWacomCapture(controller.signal, {
          onPoint,
          onDisconnect: () => {
            setReady(false);
            setError("The pad disconnected. Close this window, reconnect the pad, and try again.");
          },
        });
        if (!controller.signal.aborted) setReady(true);
      } catch (failure) {
        if (!controller.signal.aborted) setError(failure instanceof Error ? failure.message : "Could not start signature capture.");
      }
    };
    // React's development setup/cleanup cycle can cancel before USB is opened.
    const scheduled = window.setTimeout(() => void start(), 0);
    return () => {
      window.clearTimeout(scheduled);
      mounted.current = false;
      controller.abort();
      session.current = null;
    };
  }, []);

  const clear = async () => {
    if (!session.current) return;
    setClearing(true);
    try {
      await session.current.clear();
      const target = canvas.current;
      target?.getContext("2d")?.clearRect(0, 0, target.width, target.height);
      lastPoint.current = null;
      inkDrawn.current = false;
      setHasInk(false);
    } catch (failure) {
      if (mounted.current) {
        setReady(false);
        setError(failure instanceof Error ? failure.message : "Could not clear the signature pad.");
      }
    } finally {
      if (mounted.current) setClearing(false);
    }
  };

  const useSignature = () => {
    const target = canvas.current;
    if (ready && inkDrawn.current && target) onUse(target.toDataURL("image/png"));
  };

  return <>
      <DialogHeader>
        <DialogTitle>Sign with Wacom pad</DialogTitle>
        <DialogDescription>The captured signature becomes a draft when you choose Use signature.</DialogDescription>
      </DialogHeader>
      <DialogBody className="space-y-3">
        {error ? <p role="alert" className="text-destructive">{error}</p>
          : <p role="status">{ready ? "Sign on the pad. Your strokes will appear below." : "Connecting to the Wacom pad…"}</p>}
        <canvas ref={canvas} width={640} height={160} aria-label="Captured signature preview" className="aspect-[4/1] w-full rounded-lg border bg-white" />
      </DialogBody>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
        <Button type="button" variant="outline" disabled={!ready || !hasInk || clearing} onClick={() => void clear()}>Clear</Button>
        <Button type="button" disabled={!ready || !hasInk || clearing} onClick={useSignature}>Use signature</Button>
      </DialogFooter>
  </>;
}

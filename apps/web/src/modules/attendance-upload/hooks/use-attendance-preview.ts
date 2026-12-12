import { useEffect, useState } from "react";
import type { AttendancePreview } from "../lib/attendance-workbook";
import { previewAttendance } from "../lib/attendance-workbook";
interface PreviewState { file: File; preview: AttendancePreview | null; error: string | null }
export function useAttendancePreview(file: File | null) {
  const [result, setResult] = useState<PreviewState | null>(null);
  useEffect(() => {
    if (!file) return;
    const controller = new AbortController();
    previewAttendance(file, controller.signal).then((preview) => { if (!controller.signal.aborted) setResult({ file, preview, error: null }); }, (reason) => { if (!controller.signal.aborted) setResult({ file, preview: null, error: reason instanceof Error ? reason.message : "The workbook could not be previewed." }); });
    return () => controller.abort();
  }, [file]);
  const current = result?.file === file ? result : null;
  return { preview: current?.preview ?? null, error: current?.error ?? null, busy: Boolean(file && !current) };
}

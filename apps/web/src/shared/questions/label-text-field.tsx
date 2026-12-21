import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const degreesCelsius = "°C";

/** Puts °C where the cursor is, over any selected text. A number before it gets a space: "35" becomes "35 °C". */
export function insertDegrees(text: string, start: number, end: number) {
  const before = text.slice(0, start);
  const inserted = `${/\d$/.test(before) ? " " : ""}${degreesCelsius}`;
  return { text: `${before}${inserted}${text.slice(end)}`, cursor: start + inserted.length };
}

/** The text of a label cell, with a button for °C, which a keyboard has no key for. */
export function LabelTextField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const insert = () => {
    const field = input.current;
    const next = insertDegrees(value, field?.selectionStart ?? value.length, field?.selectionEnd ?? value.length);
    onChange(next.text);
    // The field takes the new text on the next render; the cursor then goes after what was inserted.
    requestAnimationFrame(() => { field?.focus(); field?.setSelectionRange(next.cursor, next.cursor); });
  };
  return <div className="space-y-1.5"><Label htmlFor="cell-label">Label text</Label>
    <div className="flex gap-2"><Input ref={input} id="cell-label" value={value} onChange={(event) => onChange(event.target.value)} />
      <Button type="button" variant="outline" aria-label="Insert °C" title="Insert °C at the cursor" onClick={insert}>{degreesCelsius}</Button></div></div>;
}

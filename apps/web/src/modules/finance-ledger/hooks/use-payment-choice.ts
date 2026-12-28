import { useCallback, useState } from "react";
import type { PayableChoice } from "../lib/payments";

/** The bills chosen for one payment run and how much of each. They stay chosen while the list is paged or searched. */
export function usePaymentChoice() {
  const [parts, setParts] = useState<{ choice: PayableChoice; amount: number }[]>([]);
  // One number for one set of bills: sending it again after a lost answer finds the run already made.
  const [requestId, setRequestId] = useState(() => crypto.randomUUID());
  const change = useCallback((next: (now: { choice: PayableChoice; amount: number }[]) => { choice: PayableChoice; amount: number }[]) => { setRequestId(crypto.randomUUID()); setParts(next); }, []);
  const toggle = useCallback((choice: PayableChoice) => change((now) => now.some((part) => part.choice.id === choice.id) ? now.filter((part) => part.choice.id !== choice.id) : [...now, { choice, amount: choice.available }]), [change]);
  const setAmount = useCallback((id: string, amount: number) => change((now) => now.map((part) => part.choice.id === id ? { ...part, amount } : part)), [change]);
  const remove = useCallback((id: string) => change((now) => now.filter((part) => part.choice.id !== id)), [change]);
  const clear = useCallback(() => change(() => []), [change]);
  return { parts, requestId, toggle, setAmount, remove, clear };
}

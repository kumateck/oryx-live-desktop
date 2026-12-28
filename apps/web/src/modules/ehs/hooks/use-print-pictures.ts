import { useEffect, useState } from "react";
import { useEhsFile } from "../api/report-api";
import { printablePicture } from "../lib/pictures";
import type { PlacedFile } from "../lib/prints";

/** At most this many are read at the same time, so a long record does not fill the memory of a laptop. */
const together = 3;

export interface PrintPictures { addresses: ReadonlyMap<string, string>; failed: ReadonlySet<string>; waiting: number }

/** Reads the pictures of a sheet with the person's own sign-in. `wanted` must be the same list for as long as the sheet is open. */
export function usePrintPictures(wanted: readonly PlacedFile[]): PrintPictures {
  const fileOf = useEhsFile();
  const [read] = useState(() => fileOf);
  const [state, setState] = useState<{ addresses: Map<string, string>; failed: Set<string> }>({ addresses: new Map(), failed: new Set() });
  useEffect(() => {
    const controller = new AbortController(), { signal } = controller, made: string[] = [], left = [...wanted];
    const next = async (): Promise<void> => {
      const one = left.shift();
      if (!one || signal.aborted) return;
      const { id, name } = one.file;
      try {
        const attached = read({ id, name });
        if (!attached.read) throw new Error("This picture cannot be read.");
        const picture = await printablePicture(await attached.read(signal));
        if (signal.aborted) return;
        const address = URL.createObjectURL(picture);
        made.push(address);
        setState((before) => ({ ...before, addresses: new Map(before.addresses).set(id, address) }));
      } catch { if (!signal.aborted) setState((before) => ({ ...before, failed: new Set(before.failed).add(id) })); }
      return next();
    };
    for (let place = 0; place < together; place++) void next();
    return () => { controller.abort(); made.forEach((address) => URL.revokeObjectURL(address)); };
  }, [wanted, read]);
  return { ...state, waiting: wanted.length - state.addresses.size - state.failed.size };
}

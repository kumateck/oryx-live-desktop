import type { SerializedError } from "@reduxjs/toolkit";
import type { FetchBaseQueryError } from "@reduxjs/toolkit/query";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import type { AttachedFile } from "./file-type";

type Opened = { data: string } | { error: FetchBaseQueryError | SerializedError };

/**
 * A file the shared viewer can open that has no address to share. It is read with the person's own sign-in each time, after the server
 * checked who asks. `open` resolves to an object URL, which is given back once the file is read.
 */
export function privateFile(file: { id: string; name: string }, open: (id: string) => Promise<Opened> & { abort: () => void }): AttachedFile {
  return { id: file.id, name: file.name, link: null, read: async (signal) => {
    signal.throwIfAborted();
    const request = open(file.id); const stop = () => request.abort();
    signal.addEventListener("abort", stop, { once: true });
    try {
      const result = await request;
      if ("error" in result) throw new Error(apiErrorMessage(result.error));
      try { return await (await fetch(result.data, { signal, credentials: "omit" })).blob(); } finally { URL.revokeObjectURL(result.data); }
    } finally { signal.removeEventListener("abort", stop); }
  } };
}

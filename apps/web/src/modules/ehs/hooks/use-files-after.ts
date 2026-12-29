import { useState } from "react";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { useAddFileMutation, type FileOwner } from "../api/report-api";

/** Files belong to something that must exist first. `saved` is its id once it does, so that trying again after a refused file does not make it twice. */
export function useFilesAfter(owner: FileOwner) {
  const [add] = useAddFileMutation();
  const [saved, setSaved] = useState<string | null>(null);
  /** Sends the files one by one. Answers those that were refused, and why. */
  const send = async (recordId: string, files: readonly File[], showsInjury = false) => {
    setSaved(recordId);
    const left: File[] = [], failures: string[] = [];
    for (const file of files) {
      const result = await add({ owner, recordId, file, showsInjury });
      if ("error" in result) { left.push(file); failures.push(`${file.name}: ${apiErrorMessage(result.error)}`); }
    }
    return { left, problem: failures.join(" ") };
  };
  return { saved, send };
}

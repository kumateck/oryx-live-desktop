import { useState } from "react";
import type { FieldValues } from "react-hook-form";
import { toast } from "sonner";
import { apiErrorMessage } from "@/shared/errors/api-error-message";

/** Saves a settings form: shows the server's refusal, or confirms and closes. */
export function useSave<TValues extends FieldValues>(run: (values: TValues) => Promise<{ error?: Parameters<typeof apiErrorMessage>[0] } | object>, done: string, close: () => void, denied: () => string | null = () => null) {
  const [message, setMessage] = useState("");
  return { message, submit: async (values: TValues) => {
    const refusal = denied();
    setMessage(refusal ?? "");
    if (refusal) return;
    const result = await run(values);
    if ("error" in result && result.error) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success(done);
    close();
  } };
}

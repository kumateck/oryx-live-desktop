import { tokenStore } from "@/shared/auth/token-store";
import { refreshTokens, sessionUserId } from "@/shared/auth/session-api";
import { readBounded } from "@/shared/attachments/read-file";
import { attachmentLimit } from "@/shared/attachments/file-type";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { payrollPermissions as p } from "../schemas/contracts";
export type PayrollExport = "advice" | "register" | "paye" | "ssnit" | "tier2" | "annualPaye";
const run = (id: string, file: string): string => `runs/${encodeURIComponent(id)}/${file}`;
/** The run's id, or the year for the annual return. */
const paths: Record<PayrollExport, (id: string) => string> = {
  advice: (id) => run(id, "bank-advice"),
  register: (id) => run(id, "register"),
  paye: (id) => run(id, "paye-return"),
  ssnit: (id) => run(id, "ssnit-return"),
  tier2: (id) => run(id, "tier2-return"),
  annualPaye: (year) => `paye-returns/${encodeURIComponent(year)}`,
};
export async function readPayrollExport(id: string, kind: PayrollExport, signal: AbortSignal, allowed: (permission: string) => boolean): Promise<Blob> {
  const permission = p[kind];
  if (!allowed(permission)) throw new Error("You do not have permission to view this payroll export.");
  const path = `/api/v1/payroll/${paths[kind](id)}?FileType=xlsx`;
  const owner = sessionUserId();
  if (!owner) throw new Error("Your signed-in user could not be verified.");
  const request = () =>
    fetch(path, {
      signal,
      credentials: "omit",
      cache: "no-store",
      redirect: "error",
      headers: { Authorization: `Bearer ${tokenStore.accessToken() ?? ""}`, Module: "HR Management", SubModule: "Payroll Exports" },
    });
  let response = await request();
  if (response.status === 401 && (await refreshTokens(signal))) response = await request();
  // The server says which employees hold a file up, such as those without a bank account.
  if (response.status >= 400 && response.status < 500)
    throw new Error(apiErrorMessage({ status: response.status, data: await response.json().catch(() => null) }));
  const bytes = await readBounded(response, attachmentLimit);
  if (!allowed(permission) || !tokenStore.accessToken() || sessionUserId() !== owner)
    throw new Error("Your session or access changed before this export could be opened.");
  const magic = new Uint8Array(bytes);
  if (magic[0] !== 0x50 || magic[1] !== 0x4b) throw new Error("The server did not return an Excel workbook.");
  return new Blob([bytes], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
}

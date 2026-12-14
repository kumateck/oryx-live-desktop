import { useAccess } from "@/shared/auth/use-access";
import { AttachmentOpener } from "@/shared/attachments/attachment-opener";
import { payrollPermissions as p } from "../schemas/contracts";
import { readPayrollExport, type PayrollExport } from "../lib/read-export";
const files: { kind: PayrollExport; name: string; afterApproval: boolean }[] = [
  { kind: "register", name: "Payroll register.xlsx", afterApproval: false },
  { kind: "advice", name: "Bank advice.xlsx", afterApproval: true },
  { kind: "paye", name: "PAYE return.xlsx", afterApproval: true },
  { kind: "ssnit", name: "SSNIT return.xlsx", afterApproval: true },
  { kind: "tier2", name: "Tier 2 and 3 return.xlsx", afterApproval: true },
];
export function PayrollExports({ id, approved }: { id: string; approved: boolean }) {
  const { has, allowsNow } = useAccess();
  const permitted = files.filter((file) => has(p[file.kind]));
  if (!permitted.length) return null;
  return (
    <section className="space-y-2">
      <h2 className="font-semibold">Payroll exports</h2>
      {has(p.advice) ? (
        <p className="text-sm text-muted-foreground">
          Bank advice uses the employee's current bank details, which may differ from those in force during this period. Check the accounts before paying.
        </p>
      ) : null}
      {!approved && permitted.some((file) => file.afterApproval) ? (
        <p className="text-sm">Bank advice and the tax and pension returns are available once this payroll is approved.</p>
      ) : null}
      <div className="flex flex-wrap gap-3">
        {permitted
          .filter((file) => approved || !file.afterApproval)
          .map(({ kind, name }) => (
            <AttachmentOpener key={kind} file={{ id: `${id}:${kind}`, name, link: null, read: (signal) => readPayrollExport(id, kind, signal, allowsNow) }} />
          ))}
      </div>
    </section>
  );
}

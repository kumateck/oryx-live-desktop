import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { Skeleton } from "@/shared/skeleton/skeleton";
import { useLazyBankAccountNumberQuery, useLazyBankDetailNumberQuery } from "../api/bank-api";
import { fullNumberSchema } from "../lib/bank";
import { ledgerAudit, ledgerKeys, type LedgerCompany } from "../lib/ledger";

/** The whole account number, asked only when a person who may see it opens this. */
export function FullNumberDialog({ company, of, id, name, onClose }: { company: LedgerCompany; of: "account" | "detail"; id: string; name: string; onClose: () => void }) {
  const { allowed } = usePermissionAction(ledgerKeys.viewBankNumbers);
  const [loadAccount] = useLazyBankAccountNumberQuery(); const [loadDetail] = useLazyBankDetailNumberQuery();
  const [shown, setShown] = useState<{ number: string } | { problem: string } | null>(null);
  useEffect(() => {
    if (!allowed) return;
    let open = true; const request = { ...(of === "account" ? ledgerAudit.bankAccounts : ledgerAudit.bankDetails), companyId: company.id, id };
    void (of === "account" ? loadAccount(request) : loadDetail(request)).then((result) => {
      if (!open) return; const read = fullNumberSchema.safeParse(result.data);
      setShown(result.error ? { problem: apiErrorMessage(result.error) } : read.success ? { number: read.data.accountNumber } : { problem: "The number could not be read." });
    });
    return () => { open = false; };
  }, [allowed, company.id, id, loadAccount, loadDetail, of]);
  return <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}><DialogContent>
    <DialogHeader><DialogTitle>Account number of {name}</DialogTitle><DialogDescription>Do not copy it into a message or an e-mail.</DialogDescription></DialogHeader>
    <DialogBody>{!allowed ? <p role="alert" className="text-sm text-destructive">You do not have permission for this action.</p> : shown === null ? <Skeleton className="h-7 w-56" /> : "problem" in shown ? <p role="alert" className="text-sm text-destructive">{shown.problem}</p> : <p className="select-all break-all font-mono text-lg">{shown.number}</p>}</DialogBody>
    <DialogFooter><Button onClick={onClose}>Close</Button></DialogFooter>
  </DialogContent></Dialog>;
}

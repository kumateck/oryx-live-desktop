import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Unlock } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { ReasonDialog, TableMenu } from "@/shared/actions";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { dataTableColumns, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { formatDateTime } from "@/shared/format/dates";
import { useHoldPaymentMutation, usePaymentHoldsQuery, useReleaseHoldMutation } from "../api/bank-api";
import { usePartyOptions } from "../hooks/use-party-options";
import { chosen, decision, ledgerAudit, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { choiceName, holdSchema, type PayableChoice, type PaymentHold } from "../lib/payments";
import { StatusBadge } from "./ledger-frame";
import { PagedTable, twoLines } from "./paged-table";

const column = dataTableColumns<PaymentHold>();

export function PaymentHoldsTable({ company }: { company: LedgerCompany }) {
  const [releasedToo, setReleasedToo] = useState(false); const [releasing, setReleasing] = useState<PaymentHold | null>(null); const [release] = useReleaseHoldMutation();
  const table = useServerTable({ pageSize: 20, resetKey: String(releasedToo) });
  const query = usePaymentHoldsQuery({ ...ledgerAudit.payments, companyId: company.id, releasedToo, page: table.page, pageSize: table.pageSize }, { refetchOnMountOrArgChange: true });
  const columns = useMemo(() => column.columns([
    column.accessor("party", { header: "Supplier", size: 190, cell: ({ row: { original: hold } }) => twoLines(<span className="font-medium">{hold.party}</span>, hold.isWholeSupplier ? "Everything owed" : `Only ${hold.document ?? "one bill"}`) }),
    column.accessor("reason", { header: "Why", size: 270, cell: ({ row }) => twoLines(row.original.reason) }),
    column.accessor("createdAt", { header: "Held by", size: 140, cell: ({ row: { original: hold } }) => twoLines(hold.createdBy ?? "–", formatDateTime(hold.createdAt)) }),
    column.accessor((hold) => hold.releasedAt ?? "", { id: "state", header: "Status", size: 220, cell: ({ row: { original: hold } }) => <div className="whitespace-normal"><StatusBadge status={hold.releasedAt ? decision.waiting : decision.rejected} label={hold.releasedAt ? "Released" : "On hold"} />{hold.releasedAt ? <div className="break-words text-xs text-muted-foreground">{hold.releasedBy ?? "–"}: {hold.releaseReason}</div> : null}</div> }),
    column.display({ id: "actions", header: "", size: 50, cell: ({ row: { original: hold } }) => <TableMenu label={`Actions for the hold on ${hold.party}`} items={hold.releasedAt ? [] : [{ id: "release", label: "Release", icon: Unlock, require: ledgerKeys.releaseHold, onSelect: () => setReleasing(hold) }]} /> }),
  ]), []);
  return <><div className="flex h-9 items-center justify-end gap-2"><Checkbox id="released-too" checked={releasedToo} onCheckedChange={(checked) => setReleasedToo(checked === true)} /><Label htmlFor="released-too">Show released holds too</Label></div>
    <PagedTable label="Holds" query={query} schema={holdSchema} table={table} columns={columns} unread="The holds could not be read." empty="Nothing is on hold" />
    {releasing ? <ReasonDialog title={`Release the hold on ${releasing.party}?`} description={`Held because: ${releasing.reason}`} label="Why it can be paid now" confirmLabel="Release" busyLabel="Releasing…" maxLength={500} require={ledgerKeys.releaseHold} onClose={() => setReleasing(null)}
      onConfirm={async (reason) => { const result = await release({ ...ledgerAudit.payments, companyId: company.id, id: releasing.id, domainEntitiesFinanceLedgerFinanceReasonRequest: { reason } }); if ("error" in result) return apiErrorMessage(result.error); toast.success("Hold released"); return null; }} /> : null}</>;
}

const supplierHoldSchema = z.object({ party: chosen("Choose the supplier"), reason: z.string().trim().min(1, "Give the reason").max(500, "Keep this within 500 characters") });
type SupplierHoldValues = z.infer<typeof supplierHoldSchema>;
/** Stops every payment to one supplier. */
export function HoldSupplierDialog({ company, onClose }: { company: LedgerCompany; onClose: () => void }) {
  const permission = usePermissionAction(ledgerKeys.holdPayment); const names = usePermissionAction(ledgerKeys.viewParties); const parties = usePartyOptions(company);
  const [hold, holding] = useHoldPaymentMutation(); const [message, setMessage] = useState("");
  const form = useForm<SupplierHoldValues>({ resolver: zodResolver(supplierHoldSchema), defaultValues: { party: null, reason: "" } });
  const fields: WizardField<SupplierHoldValues>[] = [
    names.allowed ? { type: InputTypes.SELECT, name: "party", label: "Supplier", mode: "single", source: "async", loadOptions: parties, required: true, placeholder: "Search a name" }
      : { type: InputTypes.LABEL, id: "party-denied", label: "Supplier", text: "You need access to the list of customers and suppliers to choose one." },
    { type: InputTypes.TEXTAREA, name: "reason", label: "Why it must not be paid", required: true },
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    if (!values.party) return;
    setMessage("");
    const result = await hold({ ...ledgerAudit.payments, companyId: company.id, domainEntitiesFinanceLedgerCreateFinancePaymentHoldRequest: { partyId: values.party.value, reason: values.reason } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Supplier put on hold"); onClose();
  });
  return <FormDialog allowed={permission.allowed} title="Hold a supplier" description="No bill of this supplier can be paid until the hold is released. To hold one bill, use its menu while choosing what to pay." form={form} fields={fields} columns="" submitLabel="Hold" busy={holding.isLoading} message={message} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}

export function HoldBillDialog({ company, choice, onClose }: { company: LedgerCompany; choice: PayableChoice; onClose: () => void }) {
  const [hold] = useHoldPaymentMutation();
  return <ReasonDialog title={`Hold ${choiceName(choice)}?`} description={`${choice.party ?? "This supplier"} is not paid for it until the hold is released. Other bills are not affected.`} label="Why it must not be paid" confirmLabel="Hold" busyLabel="Holding…" maxLength={500} require={ledgerKeys.holdPayment} onClose={onClose}
    onConfirm={async (reason) => { if (!choice.partyId) return "This bill has no supplier, so it cannot be held."; const result = await hold({ ...ledgerAudit.payments, companyId: company.id, domainEntitiesFinanceLedgerCreateFinancePaymentHoldRequest: { partyId: choice.partyId, itemId: choice.id, reason } }); if ("error" in result) return apiErrorMessage(result.error); toast.success("Bill put on hold"); return null; }} />;
}

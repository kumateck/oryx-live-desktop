import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { Link, useNavigate } from "react-router";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { ConfirmActionDialog } from "@/shared/actions";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { ClientDataTable, dataTableColumns } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { leaveBalanceApi, leaveBalancePermissions as keys } from "@/shared/leave/leave-balance-api";
import { PageHeader } from "@/shared/navigation/page-header";
import { openingPayload, readOpeningRows, type OpeningRow } from "./lib/opening";

const schema = z.object({ pasted: z.string() });
type Values = z.infer<typeof schema>;
const fields: WizardField<Values>[] = [{ type: InputTypes.TEXTAREA, name: "pasted", label: "Staff number and days left", rows: 6, placeholder: "EMP-001\t12.5",
  description: "Copy two columns from a spreadsheet and paste them here. Enter the days each person has left today, after any leave already requested in Oryx." }];
const column = dataTableColumns<OpeningRow>();
const columns = column.columns([
  column.accessor("line", { header: "Line", size: 70 }),
  column.accessor("staffNumber", { header: "Staff number" }),
  column.accessor((row) => row.days ?? "", { id: "days", header: "Days left", size: 120 }),
  column.accessor((row) => row.problem ?? "", { id: "problem", header: "Check", cell: ({ row }) => row.original.problem ? <span className="text-destructive">{row.original.problem}</span> : "Ready" }),
]);
const root = "/hr/leave-balances";

/** Starting balances that HR has checked. The server sets every row or none. */
export function OpeningBalancesPage() {
  const navigate = useNavigate();
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { pasted: "" } });
  const pasted = useWatch({ control: form.control, name: "pasted" });
  const rows = useMemo(() => readOpeningRows(pasted), [pasted]);
  const ready = useMemo(() => openingPayload(rows), [rows]);
  const wrong = rows.filter((row) => row.problem).length;
  const [confirming, setConfirming] = useState(false);
  const [save] = leaveBalanceApi.useSetOpeningLeaveBalancesMutation();
  const permission = usePermissionAction(keys.open);
  const send = async (): Promise<string | null> => {
    const denied = permission.check();
    if (denied || !ready) return denied ?? "Correct the list first.";
    const result = await save(ready);
    if ("error" in result) return apiErrorMessage(result.error);
    toast.success(`${result.data} starting ${result.data === 1 ? "balance" : "balances"} saved`);
    void navigate(root);
    return null;
  };
  return <section className="page-fill">
    <PageHeader title="Enter starting balances" crumbs={[{ label: "Leave balances", to: root }, { label: "Enter starting balances" }]} />
    <FormWizard form={form} fields={fields} />
    <ClientDataTable label="Starting balances to save" columns={columns} rows={rows} getRowId={(row) => String(row.line)} emptyTitle="Nothing pasted yet" emptyDescription="Each person appears here to check before you save." />
    <footer className="flex flex-wrap items-center justify-between gap-3">
      <p role="status" className="text-sm">{wrong ? `${wrong} of ${rows.length} lines need correcting.` : rows.length ? `${rows.length} ready to save.` : ""}</p>
      <div className="flex gap-2"><Button asChild variant="outline"><Link to={root}>Cancel</Link></Button>
        <Button type="button" disabled={!ready || !permission.allowed} onClick={() => setConfirming(true)}>Save balances</Button></div>
    </footer>
    {confirming && ready ? <ConfirmActionDialog title="Save starting balances" description={`The balances of ${ready.length} ${ready.length === 1 ? "person" : "people"} become the figures in this list, whatever they are now. The change stays on each leave record.`}
      confirmLabel="Save balances" busyLabel="Saving…" require={keys.open} onClose={() => setConfirming(false)} onConfirm={send} /> : null}
  </section>;
}

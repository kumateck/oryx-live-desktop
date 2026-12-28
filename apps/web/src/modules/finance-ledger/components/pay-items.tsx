import { useState } from "react";
import { ListPlus, Pencil, Plus } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ConfirmActionDialog, TableMenu } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { useAddUsualPayItemsMutation } from "../api/ledger-api";
import { ledgerAudit, ledgerKeys, roleLabel, type LedgerCompany } from "../lib/ledger";
import { accountName, dueText, payItemKind, payItemKindLabel, type PayItem, type PayrollSetup } from "../lib/payroll";
import { PayItemDialog } from "./pay-item-dialog";

function UsualDialog({ company, onClose }: { company: LedgerCompany; onClose: () => void }) {
  const [add] = useAddUsualPayItemsMutation();
  return <ConfirmActionDialog title="Add the usual pay items?" description="Adds the items ORYX payroll uses that this company does not have yet: pay, tax, social security, pension and other deductions. It changes none that are there. Check the due days with your payroll adviser." confirmLabel="Add items" busyLabel="Adding…" destructive={false}
    require={ledgerKeys.editPayrollSetup} onClose={onClose} onConfirm={async () => {
      const result = await add({ ...ledgerAudit.payrollSetup, companyId: company.id }); if ("error" in result) return apiErrorMessage(result.error);
      toast.success(result.data ? `${result.data} pay items added` : "Every usual item is already there"); return null;
    }} />;
}

/** What each line of a payroll is, and which debt it makes. */
export function PayItems({ company, setup }: { company: LedgerCompany; setup: PayrollSetup }) {
  const [editing, setEditing] = useState<PayItem | "new" | null>(null); const [usual, setUsual] = useState(false);
  return <section aria-label="Pay items" className="min-w-0 rounded-lg border bg-card">
    <header className="flex flex-wrap items-center justify-between gap-2 px-4 py-2"><h2 className="font-medium">Pay items</h2>
      <PermissionGuard require={ledgerKeys.editPayrollSetup}><div className="flex flex-wrap gap-2"><Button size="sm" variant="outline" onClick={() => setUsual(true)}><ListPlus />Add the usual items</Button><Button size="sm" onClick={() => setEditing("new")}><Plus />New item</Button></div></PermissionGuard></header>
    {setup.items.length ? <Table aria-label="Pay items" className="table-fixed">
      <TableHeader><TableRow><TableHead className="w-[17%]">Code</TableHead><TableHead className="w-[24%]">Name</TableHead><TableHead className="w-[12%]">Kind</TableHead><TableHead>Owed to</TableHead><TableHead className="w-[19%]">Due</TableHead><TableHead className="w-12"><span className="sr-only">Actions</span></TableHead></TableRow></TableHeader>
      <TableBody>{setup.items.map((item) => <TableRow key={item.id}><TableCell className="whitespace-normal break-all">{item.code}</TableCell>
        <TableCell className="whitespace-normal break-words">{item.name}{item.isClosed ? <Badge className="ml-2" variant="outline">Closed</Badge> : null}{item.accountId ? <div className="text-xs text-muted-foreground">Cost goes to {accountName(setup, item.accountId)}</div> : null}</TableCell>
        <TableCell className="whitespace-normal">{payItemKindLabel(item.kind)}</TableCell><TableCell className="whitespace-normal break-words">{item.kind === payItemKind.pay ? "–" : <>{item.body}<div className="text-xs text-muted-foreground">{roleLabel(item.use)}</div></>}</TableCell>
        <TableCell className="whitespace-normal">{dueText(item)}</TableCell>
        <TableCell><TableMenu label={`Actions for ${item.name}`} items={[{ id: "edit", label: "Edit", icon: Pencil, require: ledgerKeys.editPayrollSetup, onSelect: () => setEditing(item) }]} /></TableCell></TableRow>)}</TableBody></Table>
      : <p className="px-4 pb-4 text-sm text-muted-foreground">No pay items yet. Add the usual ones, then change what differs here.</p>}
    {editing ? <PayItemDialog company={company} setup={setup} item={editing === "new" ? null : editing} onClose={() => setEditing(null)} /> : null}
    {usual ? <UsualDialog company={company} onClose={() => setUsual(false)} /> : null}
  </section>;
}

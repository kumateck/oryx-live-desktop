import { useState } from "react";
import { Pencil, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TableMenu } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { accountName, type PayDepartment, type PayrollSetup } from "../lib/payroll";
import { PayDepartmentDialog } from "./pay-department-dialog";

/** Which accounts, and which work centres, the cost of each department goes to. */
export function PayDepartments({ company, setup }: { company: LedgerCompany; setup: PayrollSetup }) {
  const [editing, setEditing] = useState<PayDepartment | "new" | null>(null); const left = setup.unmapped;
  return <section aria-label="Departments" className="min-w-0 rounded-lg border bg-card">
    <header className="flex flex-wrap items-center justify-between gap-2 px-4 py-2"><h2 className="font-medium">Departments</h2>
      <PermissionGuard require={ledgerKeys.editPayrollSetup}><Button size="sm" onClick={() => setEditing("new")}><Plus />New department</Button></PermissionGuard></header>
    {left.length ? <p className="px-4 pb-2 text-sm text-muted-foreground">Not set up yet: {left.slice(0, 8).map((item) => item.name).join(", ")}{left.length > 8 ? ` and ${left.length - 8} more` : ""}. An ORYX payroll with people in one of them cannot be brought in until it is.</p> : null}
    {setup.departments.length ? <Table aria-label="Departments" className="table-fixed">
      <TableHeader><TableRow><TableHead className="w-[30%]">Department</TableHead><TableHead>Where its cost goes</TableHead><TableHead className="w-12"><span className="sr-only">Actions</span></TableHead></TableRow></TableHeader>
      <TableBody>{setup.departments.map((item) => <TableRow key={item.id}><TableCell className="whitespace-normal break-words">{item.name}{item.isClosed ? <Badge className="ml-2" variant="outline">Closed</Badge> : null}{item.departmentId ? null : <div className="text-xs text-muted-foreground">Only for sheets, no ORYX department</div>}</TableCell>
        <TableCell className="whitespace-normal break-words"><ul>{item.parts.map((part, index) => <li key={index}>{part.percent}% {accountName(setup, part.accountId)}{part.workCentre ? `, ${part.workCentre}` : ""}</li>)}</ul></TableCell>
        <TableCell><TableMenu label={`Actions for ${item.name}`} items={[{ id: "edit", label: "Edit", icon: Pencil, require: ledgerKeys.editPayrollSetup, onSelect: () => setEditing(item) }]} /></TableCell></TableRow>)}</TableBody></Table>
      : <p className="px-4 pb-4 text-sm text-muted-foreground">No departments yet.</p>}
    {editing ? <PayDepartmentDialog company={company} setup={setup} department={editing === "new" ? null : editing} onClose={() => setEditing(null)} /> : null}
  </section>;
}

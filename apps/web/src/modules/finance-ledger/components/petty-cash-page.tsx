import { useMemo, useState } from "react";
import { ArrowDownToLine, Calculator, History, Landmark, Pencil, Plus, Receipt } from "lucide-react";
import { Link } from "react-router";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { TableMenu } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { ClientDataTable, dataTableColumns } from "@/shared/datatable";
import { useCashBoxes } from "../hooks/use-expense-choices";
import { newVoucherAccess } from "../lib/access";
import { expenseKind, moneyText, type CashBox } from "../lib/expenses";
import { ledgerDate, ledgerKeys, ledgerPath, type LedgerCompany } from "../lib/ledger";
import { BookTabs } from "./book-tabs";
import { BoxDialog } from "./box-dialog";
import { CashDialog } from "./cash-dialog";
import { DocumentsTable } from "./documents-table";
import { LedgerFrame } from "./ledger-frame";
import { MovesTable } from "./moves-table";

type Step = { kind: "edit"; box: CashBox | null } | { kind: "history" | "topUp" | "banking" | "count"; box: CashBox };
const column = dataTableColumns<CashBox>();

function BoxesTable({ company, onStep }: { company: LedgerCompany; onStep: (step: Step) => void }) {
  const { query, boxes, problem } = useCashBoxes(company);
  const columns = useMemo(() => {
    const money = (name: "fixedAmount" | "inBooks" | "inBox", header: string) => column.accessor(name, { header: () => <div className="text-right">{header}</div>, size: 125, cell: ({ row }) => <div className="text-right tabular-nums">{moneyText(row.original[name], row.original.currency)}{name === "inBox" && row.original.notInBooks ? <div className="text-xs text-muted-foreground">{moneyText(row.original.notInBooks, row.original.currency)} not in the books yet</div> : null}</div> });
    return column.columns([
      column.accessor("name", { header: "Box", size: 185, cell: ({ row }) => <div className="flex flex-wrap items-center gap-2"><span>{row.original.name}</span>{row.original.isClosed ? <Badge variant="outline">Closed</Badge> : null}</div> }),
      column.accessor((row) => row.keeper ?? "", { id: "keeper", header: "Keeper", size: 165 }), money("fixedAmount", "Fixed amount"), money("inBooks", "In the books"), money("inBox", "Should hold"),
      column.accessor((row) => row.lastCount ?? "", { id: "count", header: "Last count", size: 110, cell: ({ row }) => row.original.lastCount ? ledgerDate(row.original.lastCount) : "Never" }),
      column.display({ id: "actions", header: "", size: 50, cell: ({ row: { original: box } }) => <TableMenu label={`Actions for ${box.name}`} items={[
        { id: "history", label: "History", icon: History, require: ledgerKeys.viewPettyCash, onSelect: () => onStep({ kind: "history", box }) },
        ...(box.isClosed ? [] : [{ id: "count", label: "Count the box", icon: Calculator, require: ledgerKeys.createCashCount, onSelect: () => onStep({ kind: "count", box }) }, { id: "topUp", label: "Top up", icon: ArrowDownToLine, require: ledgerKeys.createCashTransfer, onSelect: () => onStep({ kind: "topUp", box }) },
          { id: "banking", label: "Take cash to the bank", icon: Landmark, require: ledgerKeys.createCashTransfer, onSelect: () => onStep({ kind: "banking", box }) }]),
        { id: "edit", label: "Edit", icon: Pencil, require: ledgerKeys.editBox, onSelect: () => onStep({ kind: "edit", box }) },
      ]} /> }),
    ]);
  }, [onStep]);
  return <ClientDataTable label="Petty cash boxes" columns={columns} rows={boxes} getRowId={(row) => row.id} loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} onRetry={() => void query.refetch()} error={problem} emptyTitle="No petty cash boxes yet" />;
}

function StepDialog({ company, step, onClose }: { company: LedgerCompany; step: Step; onClose: () => void }) {
  switch (step.kind) {
    case "edit": return <BoxDialog company={company} box={step.box} onClose={onClose} />;
    case "history": return <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}><DialogContent className="sm:max-w-5xl"><DialogHeader><DialogTitle>History of {step.box.name}</DialogTitle><DialogDescription>What went in and out, from the books.</DialogDescription></DialogHeader><DialogBody><MovesTable company={company} source="box" id={step.box.id} /></DialogBody></DialogContent></Dialog>;
    default: return <CashDialog company={company} kind={step.kind === "topUp" ? expenseKind.topUp : step.kind === "banking" ? expenseKind.banking : expenseKind.count} box={step.box} onClose={onClose} />;
  }
}

/** Boxes of cash with a fixed amount: what each should hold, and everything prepared for them. */
export function PettyCashPage() {
  const [step, setStep] = useState<Step | null>(null);
  return <LedgerFrame title="Petty cash" description="Boxes of cash with a fixed amount. Payments need a receipt, and a top-up brings the box back to its amount." keepView
    action={(company) => <><PermissionGuard require={ledgerKeys.createBox}><Button size="sm" variant="outline" onClick={() => setStep({ kind: "edit", box: null })}><Plus />New box</Button></PermissionGuard>
      <PermissionGuard require={newVoucherAccess}><Button size="sm" asChild><Link to={ledgerPath("petty-cash/voucher", company.id)}><Receipt />Record a payment</Link></Button></PermissionGuard></>}>
    {(company) => <><BookTabs label="Petty cash" tabs={[
      { value: "boxes", label: "Boxes", content: () => <BoxesTable company={company} onStep={setStep} /> },
      { value: "documents", label: "Payments, top-ups and counts", content: () => <DocumentsTable company={company} book="petty-cash-documents" label="Petty cash documents" emptyTitle="Nothing was recorded yet" whoLabel="Keeper" /> },
    ]} />{step ? <StepDialog company={company} step={step} onClose={() => setStep(null)} /> : null}</>}
  </LedgerFrame>;
}

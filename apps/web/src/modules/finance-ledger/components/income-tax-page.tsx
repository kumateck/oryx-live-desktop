import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { ClientDataTable, dataTableColumns } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { useAccountLabelsQuery, useSetAccountLabelMutation } from "../api/ledger-api";
import { useIncomeTax } from "../hooks/use-income-tax";
import { newIncomeTaxAccess } from "../lib/access";
import { ledgerAudit, ledgerDate, ledgerKeys, rateStatusLabel, typeLabel, type LedgerCompany } from "../lib/ledger";
import { statementAmount } from "../lib/statements";
import { accountLabelSchema, incomeTaxKindLabel, incomeTaxPath, taxLabels, taxPath, type AccountLabel, type IncomeTaxPaper } from "../lib/tax";
import { LedgerFrame, StatusBadge } from "./ledger-frame";
import { TaxNotice } from "./tax-notice";

const views = [{ view: "calculations", label: "Calculations" }, { view: "accounts", label: "Accounts for tax" }] as const;
const paperColumn = dataTableColumns<IncomeTaxPaper>(); const labelColumn = dataTableColumns<AccountLabel>();
const right = (value: string) => <div className="text-right tabular-nums">{value}</div>;

function Papers({ company }: { company: LedgerCompany }) {
  const navigate = useNavigate(); const list = useIncomeTax(company); const symbol = company.ledgerCurrency.symbol;
  const columns = useMemo(() => paperColumn.columns([
    paperColumn.accessor("toDate", { header: "Days", size: 205, cell: ({ row: { original: item } }) => <Link className="underline" to={incomeTaxPath(item.id, company.id)}>{ledgerDate(item.fromDate)} to {ledgerDate(item.toDate)}</Link> }), paperColumn.accessor((row) => incomeTaxKindLabel(row.kind), { id: "kind", header: "What", size: 145 }),
    paperColumn.accessor((row) => row.result.chargeable, { id: "income", header: () => right("Income for tax"), size: 140, cell: ({ row }) => right(statementAmount(row.original.result.chargeable, symbol)) }), paperColumn.accessor((row) => row.result.incomeTax, { id: "tax", header: () => right("Income tax"), size: 130, cell: ({ row }) => right(statementAmount(row.original.result.incomeTax, symbol)) }),
    paperColumn.accessor((row) => row.result.levy, { id: "levy", header: () => right("Levies"), size: 110, cell: ({ row }) => right(statementAmount(row.original.result.levy, symbol)) }),
    paperColumn.accessor("status", { header: "Status", size: 150, cell: ({ row: { original: item } }) => <div className="flex flex-wrap gap-1"><StatusBadge status={item.status} label={rateStatusLabel(item.status)} />{item.outOfDate ? <Badge variant="destructive">Books changed</Badge> : null}</div> }),
  ]), [company.id, symbol]);
  return <ClientDataTable label="Income tax calculations" columns={columns} rows={list.papers} getRowId={(row) => row.id} loading={list.loading} refreshing={list.refreshing} onRetry={list.refetch} error={list.error} onRowOpen={(row) => void navigate(incomeTaxPath(row.id, company.id))} emptyTitle="No calculations yet" />;
}

function LabelSelect({ company, account }: { company: LedgerCompany; account: AccountLabel }) {
  const permission = usePermissionAction(ledgerKeys.editTaxLabels); const [set, setting] = useSetAccountLabelMutation(); const shown = taxLabels.find((item) => item.value === String(account.label))?.label;
  if (!permission.allowed) return shown ?? "Not decided";
  const change = async (value: string) => {
    const denied = permission.check(); if (denied) { toast.error(denied); return; }
    const result = await set({ ...ledgerAudit.incomeTax, companyId: company.id, accountId: account.accountId, domainEntitiesFinanceLedgerSetFinanceTaxAccountLabelRequest: { label: value === "1" ? 1 : 0 } }); if ("error" in result) toast.error(apiErrorMessage(result.error)); else toast.success(`${account.name} saved`);
  };
  return <Select value={account.label === null ? "" : String(account.label)} disabled={setting.isLoading} onValueChange={(value) => void change(value)}><SelectTrigger size="sm" aria-label={`Tax treatment of ${account.name}`} className="w-48"><SelectValue placeholder="Not decided" /></SelectTrigger><SelectContent>{taxLabels.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}</SelectContent></Select>;
}

function Labels({ company }: { company: LedgerCompany }) {
  const query = useAccountLabelsQuery({ ...ledgerAudit.incomeTax, companyId: company.id }, { refetchOnMountOrArgChange: true }); const parsed = useMemo(() => query.currentData ? accountLabelSchema.array().safeParse(query.currentData) : null, [query.currentData]);
  const columns = useMemo(() => labelColumn.columns([labelColumn.accessor("number", { header: "Number", size: 120 }), labelColumn.accessor("name", { header: "Account", size: 380 }), labelColumn.accessor((row) => typeLabel(row.type), { id: "type", header: "Type", size: 140 }), labelColumn.accessor((row) => String(row.label), { id: "label", header: "For tax", size: 220, cell: ({ row }) => <LabelSelect company={company} account={row.original} /> })]), [company]);
  return <><p className="text-sm text-muted-foreground">Leave out what tax never counts, such as depreciation. An account with amounts and no decision stops the approval.</p><ClientDataTable label="Accounts for tax" columns={columns} rows={parsed?.success ? parsed.data : []} getRowId={(row) => row.accountId} initialPageSize={50} loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} onRetry={() => void query.refetch()}
    error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The accounts could not be read." : null} emptyTitle="No income or expense accounts yet" /></>;
}

function IncomeTax({ company }: { company: LedgerCompany }) {
  const [params, setParams] = useSearchParams(); const view = params.get("view") === "accounts" ? "accounts" : "calculations";
  return <><TaxNotice company={company} /><div role="group" aria-label="Show" className="flex flex-wrap gap-1">{views.map((item) => <Button key={item.view} size="sm" variant={item.view === view ? "default" : "outline"} aria-pressed={item.view === view} onClick={() => setParams({ company: company.id, view: item.view })}>{item.label}</Button>)}</div>{view === "accounts" ? <Labels company={company} /> : <Papers company={company} />}</>;
}

/** Estimates and the calculation of each year, and how tax treats each account. */
export function IncomeTaxPage() {
  return <LedgerFrame title="Income tax" description="Tax on the profit of a year: what is due now, the levies on it, and what is set aside for later years." keepView action={(company) => company.taxCurrency ? <PermissionGuard require={newIncomeTaxAccess}><Button size="sm" asChild><Link to={taxPath("income-tax/new", company.id)}><Plus />New calculation</Link></Button></PermissionGuard> : null}>{(company) => <IncomeTax key={company.id} company={company} />}</LedgerFrame>;
}

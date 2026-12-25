import { useState } from "react";
import { Banknote, Plus } from "lucide-react";
import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { newAdvanceAccess, newBillAccess, newClaimAccess } from "../lib/access";
import { ledgerPath, type LedgerCompany } from "../lib/ledger";
import { AdvanceDialog } from "./advance-dialog";
import { BookTabs } from "./book-tabs";
import { DocumentsTable } from "./documents-table";
import { LedgerFrame } from "./ledger-frame";

const NewClaim = ({ company }: { company: LedgerCompany }) => <PermissionGuard require={newClaimAccess}><Button size="sm" asChild><Link to={ledgerPath("expense-claims/new", company.id)}><Plus />New claim</Link></Button></PermissionGuard>;
const AskAdvance = ({ onOpen }: { onOpen: () => void }) => <PermissionGuard require={newAdvanceAccess}><Button size="sm" variant="outline" onClick={onOpen}><Banknote />Ask for an advance</Button></PermissionGuard>;

export function MyExpensesPage() {
  const [asking, setAsking] = useState(false);
  return <LedgerFrame title="My expenses" description="Your own claims and advances, and how far each one is." action={(company) => <><AskAdvance onOpen={() => setAsking(true)} /><NewClaim company={company} /></>}>
    {(company) => <><DocumentsTable company={company} book="my-expenses" label="My expenses" emptyTitle="No claims or advances yet" />{asking ? <AdvanceDialog company={company} onClose={() => setAsking(false)} /> : null}</>}
  </LedgerFrame>;
}

export function ExpenseClaimsPage() {
  return <LedgerFrame title="Expense claims" description="What people paid for the company. An approved claim is owed to the person until it is paid." action={(company) => <NewClaim company={company} />}>
    {(company) => <DocumentsTable company={company} book="expense-claims" label="Expense claims" emptyTitle="No expense claims yet" />}
  </LedgerFrame>;
}

export function StaffAdvancesPage() {
  const [asking, setAsking] = useState(false);
  return <LedgerFrame title="Advances to staff" description="Money given before a trip or purchase. It stays open until its costs are claimed or the rest is given back." keepView action={() => <AskAdvance onOpen={() => setAsking(true)} />}>
    {(company) => <><BookTabs label="Advances to staff" tabs={[
      { value: "advances", label: "Advances", content: () => <DocumentsTable company={company} book="staff-advances" label="Advances" emptyTitle="No advances yet" /> },
      { value: "returns", label: "Money given back", content: () => <DocumentsTable company={company} book="staff-advance-returns" label="Money given back" emptyTitle="Nothing was given back yet" /> },
    ]} />{asking ? <AdvanceDialog company={company} onClose={() => setAsking(false)} /> : null}</>}
  </LedgerFrame>;
}

export function ServiceBillsPage() {
  return <LedgerFrame title="Service bills" description="Bills for services, such as repairs, insurance and consultants. An approved bill is owed to the supplier." action={(company) => <PermissionGuard require={newBillAccess}><Button size="sm" asChild><Link to={ledgerPath("service-bills/new", company.id)}><Plus />New bill</Link></Button></PermissionGuard>}>
    {(company) => <DocumentsTable company={company} book="service-bills" label="Service bills" emptyTitle="No service bills yet" whoLabel="Supplier" />}
  </LedgerFrame>;
}

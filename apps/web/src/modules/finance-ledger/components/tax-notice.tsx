import { Link } from "react-router";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { companiesAccess } from "../lib/access";
import { ledgerPath, type LedgerCompany } from "../lib/ledger";

/** Shown on every tax page: nobody who may give tax advice has checked the rates, and tax needs a currency of its own. */
export function TaxNotice({ company }: { company: LedgerCompany }) {
  return <p role="note" className="text-sm text-muted-foreground"><span className="font-medium text-foreground">Not checked by a tax adviser.</span> ORYX sends nothing to a tax office and pays nothing.
    {company.taxCurrency ? null : <span className="text-destructive"> Choose the tax currency first. <PermissionGuard require={companiesAccess}><Link className="underline" to={ledgerPath("setup", company.id)}>Open company setup</Link></PermissionGuard></span>}</p>;
}

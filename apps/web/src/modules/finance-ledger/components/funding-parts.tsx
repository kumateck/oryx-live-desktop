import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { Link } from "react-router";
import { entriesAccess } from "../lib/access";
import { entryPath } from "../lib/ledger";
import { fundingStatus, fundingStatusLabel, papersStatus, papersStatusLabel } from "../lib/funding";

export function FundingStatusBadge({ status }: { status: number }) {
  return <Badge variant={status === fundingStatus.rejected ? "destructive" : status === fundingStatus.waiting ? "secondary" : status === fundingStatus.closed || status === fundingStatus.cancelled ? "outline" : "default"}>{fundingStatusLabel(status)}</Badge>;
}
export function PapersBadge({ status }: { status: number }) {
  return <Badge variant={status === papersStatus.refused ? "destructive" : status === papersStatus.waiting ? "secondary" : status === papersStatus.paid ? "outline" : "default"}>{papersStatusLabel(status)}</Badge>;
}
/** The entry behind a step. Reading entries has its own key; without it the number stays plain text. */
export function EntryLink({ id, number, company }: { id: string; number: number | null; company: string }) {
  const label = number ? `Entry ${number}` : "Entry";
  return <PermissionGuard require={entriesAccess} fallback={label}><Link className="underline" to={entryPath(id, company)}>{label}</Link></PermissionGuard>;
}
export const Muted = ({ children }: { children: ReactNode }) => <div className="text-xs text-muted-foreground">{children}</div>;

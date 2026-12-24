import { useMemo, useState } from "react";
import { toast } from "sonner";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/shared/skeleton/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { useApplyLedgerPackMutation, useLedgerPackChangeQuery } from "../api/ledger-api";
import { useLedgerPacks } from "../hooks/use-ledger-packs";
import { factTypeLabel } from "../lib/facts";
import { groupLabel, ledgerAudit, ledgerKeys, roleLabel, type LedgerCompany } from "../lib/ledger";
import { packChangeSchema, packKind, packOf, packReview, type PackKind, type SetupPack } from "../lib/setup";
import { ProblemNote } from "./ledger-frame";

type Change = z.infer<typeof packChangeSchema>;

function PackDetail({ pack, change }: { pack: SetupPack; change: Change }) {
  return <div className="space-y-3 text-sm">
    <p>{pack.description} <span className="text-muted-foreground">Version {pack.version}. {packReview(pack)}.</span></p>
    <ul className="list-disc space-y-1 pl-5 text-muted-foreground">{pack.notes.map((note) => <li key={note}>{note}</li>)}</ul>
    <section aria-label="Accounts to add"><h3 className="font-medium">{change.added.length ? `Adds ${change.added.length} ${change.added.length === 1 ? "account" : "accounts"}` : "Adds no accounts"}</h3>
      <ul className="grid gap-x-4 sm:grid-cols-2">{change.added.map((item) => <li key={item.number}><span className="tabular-nums text-muted-foreground">{item.number}</span> {item.name}</li>)}</ul></section>
    {change.rulesAdded.length ? <section aria-label="Posting rules to add"><h3 className="font-medium">Adds {change.rulesAdded.length} posting {change.rulesAdded.length === 1 ? "rule" : "rules"}</h3><p className="text-muted-foreground">{change.rulesAdded.map(factTypeLabel).join(", ")}</p></section> : null}
    {change.rulesUpdated.length ? <section aria-label="Posting rules to renew"><h3 className="font-medium">Gives {change.rulesUpdated.length} posting {change.rulesUpdated.length === 1 ? "rule its" : "rules their"} next version</h3><p className="text-muted-foreground">{change.rulesUpdated.map(factTypeLabel).join(", ")}. Entries already posted do not change.</p></section> : null}
    {change.usesGiven.length ? <section aria-label="Accounts to give a use"><h3 className="font-medium">Gives {change.usesGiven.length} {change.usesGiven.length === 1 ? "account" : "accounts"} a tax use</h3>
      <ul className="grid gap-x-4 sm:grid-cols-2">{change.usesGiven.map((item) => <li key={item.number}><span className="tabular-nums text-muted-foreground">{item.number}</span> {item.name}{item.role == null ? null : <span className="text-muted-foreground"> – {roleLabel(item.role)}</span>}</li>)}</ul></section> : null}
    {change.taxCodes.length ? <section aria-label="Tax codes to add"><h3 className="font-medium">Adds {change.taxCodes.length} tax {change.taxCodes.length === 1 ? "code" : "codes"}</h3><p className="text-muted-foreground">Another person must approve each one before it counts. {change.taxCodes.join(", ")}</p></section> : null}
    {change.grouped.length ? <section aria-label="Accounts to place"><h3 className="font-medium">Gives {change.grouped.length} {change.grouped.length === 1 ? "account" : "accounts"} a place in the statements</h3>
      <ul className="grid gap-x-4 sm:grid-cols-2">{change.grouped.map((item) => <li key={item.number}><span className="tabular-nums text-muted-foreground">{item.number}</span> {item.name}{item.group == null ? null : <span className="text-muted-foreground"> – {groupLabel(item.group)}</span>}</li>)}</ul></section> : null}
    {change.skipped.length ? <section aria-label="Accounts left as they are"><h3 className="font-medium">Leaves {change.skipped.length} as {change.skipped.length === 1 ? "it is" : "they are"}</h3>
      <ul>{change.skipped.map((item) => <li key={item.number}><span className="tabular-nums text-muted-foreground">{item.number}</span> {item.name} <span className="text-muted-foreground">– {item.reason}</span></li>)}</ul></section> : null}
    <p className="text-xs text-muted-foreground">Based on: {pack.sources.join("; ")}.</p>
  </div>;
}

/** Shows what a setup pack would add to this company, then adds it. Of what the company already has, only accounts without a place in the statements get one, and rules of an earlier version of the pack get the next one. */
export function PackDialog({ company, kind, onClose }: { company: LedgerCompany; kind: PackKind; onClose: () => void }) {
  const permission = usePermissionAction(ledgerKeys.editSettings);
  const { packs, loading, error } = useLedgerPacks();
  const [picked, setPicked] = useState(packOf(company, kind).key ?? "");
  const [apply, applying] = useApplyLedgerPackMutation();
  const [message, setMessage] = useState("");
  const pack = packs.find((item) => item.kind === kind && item.key === picked);
  const query = useLedgerPackChangeQuery({ ...ledgerAudit.companies, companyId: company.id, key: picked }, { skip: !pack || !permission.allowed, refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? packChangeSchema.safeParse(query.currentData) : null, [query.currentData]);
  const change = parsed?.success && !query.isFetching ? parsed.data : null;
  const used = packOf(company, kind);
  const nothing = Boolean(pack && change && !change.added.length && !change.rulesAdded.length && !change.rulesUpdated.length && !change.grouped.length && !change.usesGiven.length && !change.taxCodes.length && used.key === pack.key && used.version === pack.version);
  const name = kind === packKind.country ? "Country pack" : "Industry pack";
  const submit = async () => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    if (!pack) return;
    setMessage("");
    const result = await apply({ ...ledgerAudit.companies, companyId: company.id, domainEntitiesFinanceLedgerApplyFinancePackRequest: { key: pack.key, packVersion: pack.version, version: company.version } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success(`${pack.name} applied`); onClose();
  };
  const problem = error ?? (query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "What the pack adds could not be read." : null);
  return <Dialog open onOpenChange={(open) => { if (!open && !applying.isLoading) onClose(); }}>
    <DialogContent className="sm:max-w-2xl">
      <DialogHeader><DialogTitle>{name}</DialogTitle><DialogDescription>A pack adds accounts and posting rules, and gives accounts without a place in the statements their place. Rules from an earlier version of the pack get their next version. It changes nothing else that {company.legalName} already has.</DialogDescription></DialogHeader>
      <DialogBody className="space-y-3">
        <Select value={picked} onValueChange={(value) => { setPicked(value); setMessage(""); }} disabled={loading || applying.isLoading}>
          <SelectTrigger aria-label={name} className="w-full"><SelectValue placeholder={loading ? "Loading…" : "Choose a pack"} /></SelectTrigger>
          <SelectContent>{packs.filter((item) => item.kind === kind).map((item) => <SelectItem key={item.key} value={item.key}>{item.name}</SelectItem>)}</SelectContent></Select>
        {pack && change ? <PackDetail pack={pack} change={change} /> : pack && query.isFetching ? <Skeleton className="h-40 w-full" /> : null}
        {problem ? <ProblemNote message={problem} /> : null}
        {message ? <ProblemNote message={message} /> : null}
      </DialogBody>
      <DialogFooter><Button type="button" variant="outline" disabled={applying.isLoading} onClick={onClose}>{nothing ? "Close" : "Cancel"}</Button>
        {nothing ? null : <Button type="button" disabled={!change || applying.isLoading || !permission.allowed} onClick={() => void submit()}>{applying.isLoading ? <><Spinner />Applying…</> : "Apply pack"}</Button>}</DialogFooter>
    </DialogContent>
  </Dialog>;
}

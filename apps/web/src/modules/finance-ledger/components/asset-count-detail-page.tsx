import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { ClipboardCheck, ThumbsUp } from "lucide-react";
import { useForm } from "react-hook-form";
import { useParams } from "react-router";
import { toast } from "sonner";
import { z } from "zod";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ConfirmActionDialog, TableMenu } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { useCurrentUser } from "@/shared/auth/session-provider";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { PageHeader } from "@/shared/navigation/page-header";
import { usePageSearch } from "@/shared/search/page-search";
import { DetailPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { useApproveAssetCountMutation, useAssetCountQuery, useCountAssetMutation } from "../api/ledger-api";
import { useLedgerCompany } from "../hooks/use-ledger-company";
import { useRead } from "../hooks/use-read";
import { conditionLabel, conditions, countDetailSchema, foundLabel, numberFrom, type CountLine } from "../lib/assets";
import { ledgerAudit, ledgerDate, ledgerKeys, ledgerPath, type LedgerCompany } from "../lib/ledger";
import { Figure } from "./figures";
import { ProblemNote } from "./ledger-frame";

const lineSchema = z.object({ found: z.string().min(1, "Say whether it was found"), location: z.string().trim().max(200, "Keep this within 200 characters"), condition: z.object({ value: z.string(), label: z.string() }).nullable(), note: z.string().trim().max(500, "Keep this within 500 characters") })
  .refine((value) => value.found !== "1" || value.condition !== null, { path: ["condition"], message: "Say in what condition it is" }).refine((value) => value.found !== "2" || value.note !== "", { path: ["note"], message: "Say where you looked for it" });
type LineValues = z.infer<typeof lineSchema>;

function CountDialog({ company, id, line, onClose }: { company: LedgerCompany; id: string; line: CountLine; onClose: () => void }) {
  const permission = usePermissionAction(ledgerKeys.countAssets); const [write, writing] = useCountAssetMutation(); const [message, setMessage] = useState("");
  const form = useForm<LineValues>({ resolver: zodResolver(lineSchema), defaultValues: { found: line.found ? String(line.found) : "", location: line.location ?? line.expected ?? "", condition: line.condition === null ? null : { value: String(line.condition), label: conditionLabel(line.condition) }, note: line.note ?? "" } });
  const missing = form.watch("found") === "2";
  const fields: WizardField<LineValues>[] = [{ type: InputTypes.RADIO, name: "found", label: "Is it there?", required: true, options: [{ value: "1", label: "Found" }, { value: "2", label: "Missing" }], className: "md:col-span-2" },
    ...(missing ? [] : [{ type: InputTypes.TEXT, name: "location", label: "Where it is" } as const, { type: InputTypes.SELECT, name: "condition", label: "Condition", mode: "single", source: "sync", options: [...conditions], required: true } as const]), { type: InputTypes.TEXTAREA, name: "note", label: missing ? "Where you looked" : "Note", required: missing, className: "md:col-span-2" }];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    const found = numberFrom([1, 2], values.found); if (!found) return; const condition = numberFrom([0, 1, 2], values.condition?.value);
    setMessage("");
    const result = await write({ ...ledgerAudit.counts, companyId: company.id, id, domainEntitiesFinanceLedgerCountFinanceAssetRequest: { assetId: line.assetId, found, location: found === 1 ? values.location || null : null, note: values.note || null, ...(found === 1 && condition !== undefined ? { condition } : {}) } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Counted"); onClose();
  });
  return <FormDialog allowed={permission.allowed} title={`${line.number} ${line.name}`} description={`Should be at ${line.expected ?? "no known place"}.${line.serialNumber ? ` Serial number ${line.serialNumber}.` : ""}`} form={form} fields={fields} submitLabel="Save" busy={writing.isLoading} message={message} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}

function CountDetail({ id, company }: { id: string; company: LedgerCompany }) {
  const me = useCurrentUser(); const search = usePageSearch("assets of this count").toLowerCase(); const [counting, setCounting] = useState<CountLine | null>(null); const [approving, setApproving] = useState(false); const [approve] = useApproveAssetCountMutation();
  const query = useAssetCountQuery({ ...ledgerAudit.counts, companyId: company.id, id }, { refetchOnMountOrArgChange: true }); const { data: count, problem } = useRead(query, countDetailSchema, "The count could not be read."); const crumbs = [{ label: "Asset counts", to: ledgerPath("asset-counts", company.id) }];
  if (problem) return <article className="space-y-4"><PageHeader title="Count" crumbs={crumbs} /><ProblemNote message={problem} onRetry={() => void query.refetch()} /></article>;
  if (!count) return <DetailPageSkeleton label="Loading count" />;
  const open = count.status === 0; const took = count.countedByMe || count.createdById === me?.id; const left = count.total - count.counted;
  const lines = search ? count.lines.filter((line) => [line.number, line.name, line.expected, line.serialNumber].some((value) => value?.toLowerCase().includes(search))) : count.lines;
  return <article className="min-w-0 space-y-4">
    <PageHeader title={count.name} crumbs={[...crumbs, { label: count.name }]} actions={open && !took ? <PermissionGuard require={ledgerKeys.approveCount}><Button size="sm" disabled={left > 0} onClick={() => setApproving(true)}><ThumbsUp />Approve</Button></PermissionGuard> : undefined} />
    <div className="flex flex-wrap items-center gap-2 text-sm"><Badge variant={open ? "secondary" : "default"}>{open ? "Counting" : "Approved"}</Badge><span className="text-muted-foreground">{ledgerDate(count.date)} · {count.location ?? "Everywhere"} · started by {count.createdBy ?? "–"}{count.decidedBy ? ` · approved by ${count.decidedBy}` : ""}</span></div>
    {open ? <p role="status" className="text-sm text-muted-foreground">{left ? `${left} still to count.` : took ? "Everything is counted. Someone who did not take part approves it." : "Everything is counted."}</p> : null}
    <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4"><Figure label="Counted" value={`${count.counted} of ${count.total}`} /><Figure label="Missing" value={String(count.missing)} note={count.missing ? "Ask for their removal on the asset itself" : ""} /><Figure label="Found elsewhere" value={String(count.elsewhere)} note={count.elsewhere ? "They move in the register on approval" : ""} /></dl>
    <div className="rounded-lg border bg-card"><Table aria-label="Assets to count" className="table-fixed"><TableHeader><TableRow><TableHead className="w-[30%]">Asset</TableHead><TableHead>Should be at</TableHead><TableHead>Found</TableHead><TableHead>Condition</TableHead><TableHead className="w-[20%]">Note</TableHead><TableHead className="w-12"><span className="sr-only">Actions</span></TableHead></TableRow></TableHeader>
      <TableBody>{lines.map((line) => <TableRow key={line.assetId}><TableCell className="whitespace-normal break-words"><span className="font-medium">{line.number}</span> {line.name}{line.serialNumber ? <div className="text-xs text-muted-foreground">{line.serialNumber}</div> : null}</TableCell><TableCell className="whitespace-normal break-words">{line.expected ?? "–"}</TableCell>
        <TableCell className="whitespace-normal break-words"><span className={line.found === 2 ? "text-destructive" : line.found ? "" : "text-muted-foreground"}>{foundLabel(line.found)}</span>{line.found === 1 && line.location !== line.expected ? <div className="text-xs">at {line.location ?? "no known place"}</div> : null}{line.countedBy ? <div className="text-xs text-muted-foreground">by {line.countedBy}</div> : null}</TableCell><TableCell>{line.condition === null ? "–" : conditionLabel(line.condition)}</TableCell><TableCell className="whitespace-normal break-words">{line.note}</TableCell>
        <TableCell>{open ? <TableMenu label={`Actions for ${line.number}`} items={[{ id: "count", label: line.found ? "Count again" : "Count", icon: ClipboardCheck, require: ledgerKeys.countAssets, onSelect: () => setCounting(line) }]} /> : null}</TableCell></TableRow>)}</TableBody></Table></div>
    {counting ? <CountDialog company={company} id={id} line={counting} onClose={() => setCounting(null)} /> : null}
    {approving ? <ConfirmActionDialog title={`Approve ${count.name}?`} description={`${count.elsewhere} ${count.elsewhere === 1 ? "asset moves" : "assets move"} in the register to where they were found. ${count.missing} missing ${count.missing === 1 ? "one stays" : "ones stay"} in the books until its removal is asked for.`} confirmLabel="Approve" busyLabel="Approving…" destructive={false} require={ledgerKeys.approveCount} onClose={() => setApproving(false)}
      onConfirm={async () => { const result = await approve({ ...ledgerAudit.counts, companyId: company.id, id }); if ("error" in result) return apiErrorMessage(result.error); toast.success("Count approved"); return null; }} /> : null}
  </article>;
}

export function AssetCountDetailPage() {
  const { id = "" } = useParams(); const state = useLedgerCompany();
  if (state.status === "loading") return <DetailPageSkeleton label="Loading count" />;
  if (state.status === "error") return <ProblemNote message={state.message} onRetry={state.retry} />;
  if (!state.company) return <ProblemNote message="This company was not found, or you have no access to it." />;
  return <CountDetail key={`${state.company.id}:${id}`} id={id} company={state.company} />;
}

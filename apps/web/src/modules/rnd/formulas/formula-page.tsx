import { useState } from "react";
import { FilePlus2, Pencil, Save, Send, Settings2, Undo2 } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { rndApi } from "@/shared/api/generated/rnd";
import { DropdownButton } from "@/shared/actions";
import { useAccess } from "@/shared/auth/use-access";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { formatDate } from "@/shared/format/dates";
import { send } from "@/shared/hr/hr-records";
import { PageHeader } from "@/shared/navigation/page-header";
import { ApprovalAssignee } from "@/shared/approvals/approval-assignee";
import { UnsavedChangesGuard } from "@/shared/navigation/unsaved-changes";
import { useMaterialOptions } from "@/shared/reference-data/use-material-options";
import { Facts, Loaded, Status } from "../components/record";
import { Rows } from "../components/rows";
import { ConfirmStep, useOpenDialog } from "../components/steps";
import { keys } from "../lib/access";
import { audit, type Formula } from "../lib/api";
import { FormulaStatus, formulaStatuses } from "../lib/labels";
import { useUnitChoices } from "../lib/options";
import { paths } from "../lib/paths";
import { lineKind, toItems, toLines, type FormulaLine } from "./formula-lines";

function useLineContext() { return { raw: useMaterialOptions(0), packaging: useMaterialOptions(1), units: useUnitChoices() }; }
const list = (projectId: string) => ({ label: "Formulas", to: paths.project(projectId, "formulas") });

/** Writes a formula: the first one, a change to a draft, or a new version copied from an earlier one. */
function FormulaEditor({ projectId, from, mode, onDone }: { projectId: string; from: Formula | null; mode: "new" | "edit" | "version"; onDone: (id?: string) => void }) {
  const context = useLineContext();
  const [lines, setLines] = useState<readonly FormulaLine[]>(() => from ? toLines(from) : []);
  const [reason, setReason] = useState(""), [changed, setChanged] = useState(false), [saving, setSaving] = useState(false), [message, setMessage] = useState("");
  const [create] = rndApi.usePostApiV1RndProjectsByRndProjectIdFormulationsMutation(), [update] = rndApi.usePutApiV1RndProjectsByRndProjectIdFormulationsAndFormulationIdMutation();
  const [version] = rndApi.usePostApiV1RndProjectsByRndProjectIdFormulationsAndFormulationIdNewVersionMutation();
  const permission = usePermissionAction(mode === "edit" ? keys.editFormula : keys.createFormula);
  const save = async () => {
    if (saving) return;
    if (mode === "version" && !reason.trim()) { setMessage("Say what changed and why."); return; }
    setSaving(true);
    const body = { changeReason: mode === "version" ? reason.trim() : from?.changeReason ?? null, items: toItems(lines) }, formulationId = from?.id ?? "";
    let made: string | undefined;
    const failure = await send(permission.check, async () => {
      if (mode === "edit") return update({ ...audit, rndProjectId: projectId, formulationId, domainEntitiesRndFormulationsCreateRndFormulationRequest: body });
      const result = await (mode === "new" ? create({ ...audit, rndProjectId: projectId, domainEntitiesRndFormulationsCreateRndFormulationRequest: body }) : version({ ...audit, rndProjectId: projectId, formulationId, domainEntitiesRndFormulationsCreateRndFormulationRequest: body }));
      made = result.data;
      return result;
    }, mode === "edit" ? "Formula saved" : mode === "new" ? "Formula created" : "New version created");
    setMessage(failure ?? ""); setSaving(false);
    if (!failure) { setChanged(false); onDone(made); }
  };
  const title = mode === "new" ? "New formula" : mode === "edit" ? `Edit formula version ${from?.version ?? ""}` : `New version from version ${from?.version ?? ""}`;
  return <section className="page-fill"><UnsavedChangesGuard when={changed} />
    <PageHeader title={title} crumbs={[{ label: "Projects", to: paths.projects }, list(projectId), { label: title }]} actions={<>
      <Button type="button" size="sm" variant="outline" disabled={saving} onClick={() => onDone()}>Cancel</Button><Button type="button" size="sm" disabled={saving || lines.length === 0 || !permission.allowed} onClick={() => void save()}><Save />{saving ? "Saving…" : "Save formula"}</Button></>} />
    {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}
    {mode === "version" ? <div className="max-w-2xl space-y-1.5"><Label htmlFor="formula-reason">What changed and why</Label><Textarea id="formula-reason" rows={2} maxLength={2000} value={reason} onChange={(event) => { setReason(event.target.value); setChanged(true); }} /></div> : null}
    <Rows kind={lineKind} context={context} rows={lines} onChange={(next) => { setLines(next); setChanged(true); }} />
  </section>;
}

function FormulaView({ formula, projectId }: { formula: Formula; projectId: string }) {
  const navigate = useNavigate();
  const context = useLineContext(), { open, show, close } = useOpenDialog<"submit" | "back">();
  const [mode, setMode] = useState<"edit" | "version" | null>(null);
  const [status] = rndApi.usePutApiV1RndProjectsByRndProjectIdFormulationsAndFormulationIdStatusMutation();
  if (mode) return <FormulaEditor projectId={projectId} from={formula} mode={mode} onDone={(id) => { setMode(null); if (id) void navigate(paths.formula(projectId, id)); }} />;
  const draft = formula.status === FormulaStatus.draft, locked = Boolean(formula.lockedAt), name = `formula version ${formula.version ?? ""}`;
  const move = (next: 0 | 1) => () => status({ ...audit, rndProjectId: projectId, formulationId: formula.id ?? "", domainEntitiesRndFormulationsUpdateRndFormulationStatusRequest: { status: next } });
  return <section className="page-fill">
    <PageHeader title={`Formula version ${formula.version ?? ""}`} crumbs={[{ label: "Projects", to: paths.projects }, list(projectId), { label: `Version ${formula.version ?? ""}` }]} actions={<DropdownButton label="Formula actions" icon={Settings2} items={[
      draft && !locked && { id: "edit", label: "Edit", icon: Pencil, require: keys.editFormula, onSelect: () => setMode("edit") }, draft && { id: "submit", label: "Send for approval", icon: Send, require: keys.editFormula, onSelect: () => show("submit") },
      formula.status === FormulaStatus.review && { id: "back", label: "Take back to draft", icon: Undo2, require: keys.editFormula, onSelect: () => show("back") }, { id: "version", label: "New version", icon: FilePlus2, require: keys.createFormula, onSelect: () => setMode("version") }]} />} />
    <div className="flex flex-wrap items-center gap-2 text-sm"><Status words={formulaStatuses} value={formula.status} tone={formula.status === FormulaStatus.approved ? "default" : "secondary"} />
      {formula.status === FormulaStatus.review && formula.id ? <ApprovalAssignee modelType="RndFormulation" modelId={formula.id} /> : null}
      {locked ? <span className="text-muted-foreground">A trial has used this version, so its materials cannot change.</span> : null}</div>
    <Facts facts={[["Project", <Link key="project" className="underline underline-offset-2" to={paths.project(projectId)}>Open the project</Link>], ["Written by", [formula.createdBy?.firstName, formula.createdBy?.lastName].filter(Boolean).join(" ")], ["Written on", formatDate(formula.createdAt)], ["What changed", formula.changeReason]]} />
    <Rows kind={lineKind} context={context} rows={toLines(formula)} />
    {open === "submit" ? <ConfirmStep require={keys.editFormula} title={`Send ${name} for approval?`} description="Every material needs its function, both amounts and its unit. Lab trials can already use a draft; pilot and exhibit batches need an approved formula." confirmLabel="Send for approval" done="Sent for approval" onClose={close} run={move(FormulaStatus.review)} /> : null}
    {open === "back" ? <ConfirmStep require={keys.editFormula} title={`Take ${name} back?`} description="It leaves the approval queue and becomes a draft again." confirmLabel="Take back" done="Formula is a draft again" onClose={close} run={move(FormulaStatus.draft)} /> : null}
  </section>;
}

export function FormulaPage() {
  const { id: projectId = "", formulaId = "" } = useParams();
  const query = rndApi.useGetApiV1RndProjectsByRndProjectIdFormulationsAndFormulationIdQuery({ ...audit, rndProjectId: projectId, formulationId: formulaId });
  return <Loaded query={query} title="Formula" list={list(projectId)}>{(formula) => <FormulaView key={formula.id} formula={formula} projectId={projectId} />}</Loaded>;
}

export function NewFormulaPage() {
  const { id: projectId = "" } = useParams();
  const navigate = useNavigate(), access = useAccess();
  return <FormulaEditor projectId={projectId} from={null} mode="new" onDone={(id) => void navigate(id && access.allows(keys.viewFormulas) ? paths.formula(projectId, id) : paths.project(projectId, "formulas"))} />;
}

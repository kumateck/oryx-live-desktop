import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { useImportBudgetMutation } from "../api/budget-api";
import { largestBudgetFile, readBudgetFile, type BudgetFileRow } from "../lib/budget-file";
import { importAnswerSchema, type Budget } from "../lib/budgets";
import { ledgerAudit, ledgerKeys, type LedgerCompany } from "../lib/ledger";

const schema = z.object({ file: z.instanceof(File).nullable().refine((value): boolean => Boolean(value), "Choose the filled sheet") });
type Values = z.infer<typeof schema>; type Problem = z.infer<typeof importAnswerSchema>["problems"][number];
const fields: readonly WizardField<Values>[] = [{ type: InputTypes.UPLOAD, name: "file", label: "Filled sheet", mode: "single", accept: ".xlsx", maxSizeBytes: largestBudgetFile, required: true }];

/** Replaces the lines of a draft with those of a sheet. One bad row loads nothing, and every bad row is listed. */
export function BudgetImportDialog({ company, budget, onClose }: { company: LedgerCompany; budget: Budget; onClose: () => void }) {
  const permission = usePermissionAction(ledgerKeys.importBudget); const [load, loading] = useImportBudgetMutation(); const [reading, setReading] = useState(false);
  const [message, setMessage] = useState(""); const [problems, setProblems] = useState<Problem[]>([]);
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { file: null } });
  const submit = form.handleSubmit(async ({ file }) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    if (!file) return;
    setMessage(""); setProblems([]); setReading(true);
    let rows: BudgetFileRow[];
    try { rows = await readBudgetFile(file, new AbortController().signal); } catch (error) { setMessage(error instanceof Error ? error.message : "The file could not be read."); return; } finally { setReading(false); }
    const result = await load({ ...ledgerAudit.budgets, companyId: company.id, id: budget.id, domainEntitiesFinanceLedgerImportFinanceBudgetRequest: { version: budget.version, rows } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    const answer = importAnswerSchema.safeParse(result.data); if (!answer.success) { setMessage("The answer could not be read. Refresh the page to see the lines."); return; }
    if (answer.data.problems.length) { setProblems(answer.data.problems); form.setValue("file", null); return; }
    toast.success(`${answer.data.loaded} ${answer.data.loaded === 1 ? "line" : "lines"} loaded`); onClose();
  });
  return <FormDialog allowed={permission.allowed} title="Load a sheet" description="The lines of this draft are replaced by those of the sheet. Take the sheet out with Download sheet, change it in Excel and load it here." form={form} fields={fields} columns="" submitLabel="Load"
    busy={reading || loading.isLoading} message={message} onSubmit={(event) => void submit(event)} onClose={onClose}
    footnote={problems.length ? <div role="alert" className="space-y-1"><p className="text-sm text-destructive">Nothing was loaded. Correct {problems.length === 1 ? "this row" : `these ${problems.length} rows`} and choose the file again.</p>
      <div className="max-h-56 overflow-y-auto rounded-lg border"><Table aria-label="Rows to correct" className="table-fixed"><TableHeader><TableRow><TableHead className="w-16">Row</TableHead><TableHead>What is wrong</TableHead></TableRow></TableHeader>
        <TableBody>{problems.map((problem) => <TableRow key={`${problem.row}:${problem.reason}`}><TableCell>{problem.row}</TableCell><TableCell className="whitespace-normal break-words">{problem.reason}</TableCell></TableRow>)}</TableBody></Table></div></div> : null} />;
}

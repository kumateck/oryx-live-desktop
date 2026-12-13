import { useMemo } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { rndApi } from "@/shared/api/generated/rnd";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { InputTypes } from "@/shared/forms/input-types";
import { chosen } from "@/shared/hr/hr-records";
import { ActionForm } from "../components/action-form";
import { keys } from "../lib/access";
import { audit, type Trial } from "../lib/api";
import { needed, optional, textOrNull } from "../lib/values";

/** R&D has no store, so each trial names the department whose warehouse supplies it. The product's own department comes first. */
export function useTrialDepartments(projectId: string) {
  const query = rndApi.useGetApiV1RndProjectsByRndProjectIdTrialBatchesDepartmentsQuery({ ...audit, rndProjectId: projectId });
  return useMemo(() => {
    const options = (query.data ?? []).flatMap((item) => item.id ? [{ value: item.id, label: [item.name ?? "Unnamed", item.makesProduct ? "makes this product" : "",
      item.hasPackagingStore ? item.hasRawStore ? "" : "packaging only" : "raw material only"].filter(Boolean).join(" · ") }] : []);
    const maker = query.data?.find((item) => item.makesProduct)?.id;
    const problem = query.error ? apiErrorMessage(query.error) : !query.isLoading && options.length === 0 ? "No department has a raw or packaging material store." : null;
    return { options, maker: options.find((item) => item.value === maker) ?? null, problem, loading: query.isLoading };
  }, [query.data, query.error, query.isLoading]);
}

export const departmentNote = "Material requisitions for this trial go to this department's warehouse.";
const schema = (started: boolean) => z.object({ department: chosen("Choose the department"), reason: started ? needed("Say why the department changes") : optional() });
export function ChangeDepartmentDialog({ trial, onClose }: { trial: Trial; onClose: () => void }) {
  const departments = useTrialDepartments(trial.rndProjectId ?? ""), started = Boolean(trial.startedAt);
  const [change] = rndApi.usePutApiV1RndTrialsByTrialIdDepartmentMutation();
  const form = useForm<z.infer<ReturnType<typeof schema>>>({ resolver: zodResolver(schema(started)), defaultValues: { department: trial.department?.id ? { value: trial.department.id, label: trial.department.name ?? "Unnamed" } : null, reason: "" } });
  return <ActionForm require={keys.editTrial} title={trial.department ? "Change the department" : "Choose the department"} description={departmentNote} form={form} submitLabel="Save department" done="Department saved" onClose={onClose}
    footnote={departments.problem ? <p role="alert" className="text-sm text-destructive">{departments.problem}</p> : <p className="text-sm text-muted-foreground">What was issued already stays as it is. Cancel a requisition that still waits before changing this.</p>}
    fields={[{ type: InputTypes.SELECT, mode: "single", source: "sync", searchable: true, name: "department", label: "Department", required: true, options: departments.options, placeholder: departments.loading ? "Loading departments…" : "Select a department", className: "md:col-span-2" },
      ...(started ? [{ type: InputTypes.TEXTAREA, name: "reason", label: "Why it changes", required: true, rows: 2, className: "md:col-span-2" } as const] : [])]}
    run={(values) => change({ ...audit, trialId: trial.id ?? "", domainEntitiesRndTrialBatchesChangeRndTrialDepartmentRequest: { departmentId: values.department?.value ?? "", reason: textOrNull(values.reason) } })} />;
}

import { skipToken } from "@reduxjs/toolkit/query";
import { useMemo, useRef } from "react";
import { useAccess } from "@/shared/auth/use-access";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { templatesApi } from "../api/templates-api";
import { formLimitsSchema, limitBody, limitDraft, limitsFingerprint, limitsProblem } from "../lib/limit-draft";
import { blankHtml, type TemplateSection } from "../lib/template-model";
import { readTemplate } from "../lib/template-schema";
import { templatePermissions, templatesAudit } from "../lib/templates";

/** Whether the limit boxes are shown, and whether they can be changed. */
export type LimitMode = "hidden" | "read" | "edit";
interface Baseline { revision: number; saved: string }
const nameOf = (section: TemplateSection, index: number) => blankHtml(section.name) ? `Test ${String(index + 1)}` : section.name.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").trim();
const unsaved = "[]";

/** The acceptance limits of a template's tests: they load beside the template, and save on their own after its tests, because a limit names a saved question. */
export function useTemplateLimits(templateId: string | null, copyFrom: string | null) {
  const { has } = useAccess();
  const permission = usePermissionAction(templatePermissions.editLimits);
  const source = templateId ?? copyFrom;
  const query = templatesApi.useGetTemplateLimitsQuery(source && has(templatePermissions.viewLimits) ? { ...templatesAudit, formId: source } : skipToken, { refetchOnMountOrArgChange: true });
  const [loadTemplate] = templatesApi.useLazyGetApiV1FormByFormIdQuery();
  const [saveLimits] = templatesApi.useSaveTemplateLimitsMutation();
  const baseline = useRef(new Map<string, Baseline>());
  const parsed = useMemo(() => query.data ? formLimitsSchema.safeParse(query.data) : null, [query.data]);
  const data = parsed?.success ? parsed.data : null;
  const canEdit = has(templatePermissions.editLimits);
  const mode: LimitMode = !source ? canEdit ? "edit" : "hidden" : !data ? "hidden" : canEdit ? "edit" : templateId ? "read" : "hidden";
  const error = query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The server returned limits the app could not read." : null;

  /** The loaded tests with their saved limits. `fieldsOf` gives a test's saved question ids in order, which a copy no longer carries. */
  const attach = (sections: TemplateSection[], sectionIds: readonly string[], fieldsOf: (index: number) => readonly string[]): TemplateSection[] => {
    baseline.current = new Map();
    if (mode === "hidden") return sections;
    return sections.map((section, index) => {
      const saved = data?.sections.find((entry) => entry.formSectionId === sectionIds[index]);
      if (!saved) return section;
      const fields = fieldsOf(index);
      const limits = saved.limits.map((limit) => limitDraft(limit, (fieldId) => section.questions[fields.indexOf(fieldId)]?.key));
      if (section.sectionId) baseline.current.set(section.sectionId, { revision: saved.revision, saved: limitsFingerprint(limits, section.questions) });
      return { ...section, limits };
    });
  };
  const changed = (section: TemplateSection) => limitsFingerprint(section.limits, section.questions) !== (section.sectionId ? baseline.current.get(section.sectionId)?.saved ?? unsaved : unsaved);

  /** Why the limits cannot be saved, or null. Limits that were not changed are not judged again. */
  const problem = (sections: readonly TemplateSection[]): string | null => {
    for (const [index, section] of sections.entries()) {
      if (!changed(section)) continue;
      if (permission.check()) return `${nameOf(section, index)}: an acceptance limit checks a question you removed. You need permission to change acceptance limits to do this.`;
      const found = limitsProblem(section.limits, section.questions);
      if (found) return `${nameOf(section, index)}: ${found}`;
    }
    return null;
  };
  /** The first limits of a template no specification uses replace nothing, so they need no reason. */
  const needsReason = (sections: readonly TemplateSection[]) => sections.some((section) => changed(section) && ((data?.specifications ?? 0) > 0 && Boolean(templateId) || Boolean(section.sectionId && baseline.current.get(section.sectionId)?.revision)));

  /** Saves the changed limits of a template whose tests are saved. Returns why it failed, or null. */
  const save = async (formId: string, sections: readonly TemplateSection[], reason: string | null): Promise<string | null> => {
    const edits = sections.flatMap((section, index) => changed(section) ? [{ section, index }] : []);
    if (!edits.length) return null;
    // The questions are read back for the ids of those just added.
    const fresh = await loadTemplate({ ...templatesAudit, formId });
    if (!fresh.data) return apiErrorMessage(fresh.error);
    const saved = readTemplate(fresh.data, true)?.loaded.sections;
    const body = edits.map(({ section, index }) => {
      const match = section.sectionId ? saved?.find((entry) => entry.id === section.sectionId) : saved?.[index];
      if (!match || match.fields.map((field) => field.questionId).join() !== section.questions.map((question) => question.questionId).join()) return null;
      const limits = section.limits.map((limit) => limitBody(limit, match.fields[section.questions.findIndex((question) => question.key === limit.questionKey)]?.id ?? ""));
      return { formSectionId: match.id, revision: baseline.current.get(match.id)?.revision ?? 0, limits };
    });
    const complete = body.flatMap((entry) => entry ? [entry] : []);
    if (complete.length !== body.length) return "The tests changed while they were being saved.";
    const denied = permission.check();
    if (denied) return denied;
    const result = await saveLimits({ ...templatesAudit, formId, domainEntitiesFormsSaveFormLimitsRequest: { reason, sections: complete } });
    return "error" in result ? apiErrorMessage(result.error) : null;
  };

  return { mode, error, loading: query.isFetching, specifications: templateId ? data?.specifications ?? 0 : 0, attach, problem, needsReason, changes: (sections: readonly TemplateSection[]) => sections.some(changed), save, refetch: async () => { if (!query.isUninitialized) await query.refetch(); } };
}

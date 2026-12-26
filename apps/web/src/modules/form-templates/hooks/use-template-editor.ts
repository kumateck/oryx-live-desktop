import { skipToken } from "@reduxjs/toolkit/query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { z } from "zod";
import { formsApi } from "@/shared/api/generated/forms";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import type { SelectOption } from "@/shared/forms/form-wizard-types";
import { invalidateTemplate, templatesApi } from "../api/templates-api";
import { createRequest, editPlan, emptySection, type FormType, type LoadedTemplate, type TemplateSection, type TemplateWrite } from "../lib/template-model";
import { readTemplate } from "../lib/template-schema";
import { useTemplateLimits } from "./use-template-limits";
import { editTemplatePath, templatePermissions, templatesAudit, templatesPath, templateTypes } from "../lib/templates";

export const templateFormSchema = z.object({ name: z.string().trim().min(1, "Enter the template name."), type: z.custom<SelectOption>().nullable().refine((value): boolean => value !== null, "Choose what the template is for.") });
export type TemplateFormValues = z.infer<typeof templateFormSchema>;
const typeOf = (option: SelectOption | null): FormType => option?.value === "1" ? 1 : 0;

/** Loads a template (or the one being copied), keeps its tests while they are edited, and saves the difference write by write. */
export function useTemplateEditor(templateId: string | null, copyFrom: string | null) {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const source = templateId ?? copyFrom;
  const query = templatesApi.useGetApiV1FormByFormIdQuery(source ? { ...templatesAudit, formId: source } : skipToken);
  const [create, creating] = templatesApi.usePostApiV1FormMutation();
  const [metadata] = formsApi.usePutApiV1FormByFormIdMetadataMutation();
  const [createSection] = formsApi.usePostApiV1FormByFormIdSectionMutation();
  const [updateSection] = formsApi.usePutApiV1FormSectionBySectionIdMutation();
  const [deleteSection] = formsApi.useDeleteApiV1FormSectionBySectionIdMutation();
  const [createField] = formsApi.usePostApiV1FormSectionBySectionIdFieldMutation();
  const [updateField] = formsApi.usePutApiV1FormFieldByFieldIdMutation();
  const [deleteField] = formsApi.useDeleteApiV1FormFieldByFieldIdMutation();
  const limits = useTemplateLimits(templateId, copyFrom);
  const permission = usePermissionAction(templateId ? templatePermissions.edit : templatePermissions.create);
  const form = useForm<TemplateFormValues>({ resolver: zodResolver(templateFormSchema), defaultValues: { name: "", type: templateTypes[0] } });
  const [sections, setSections] = useState<TemplateSection[]>(() => [emptySection()]);
  const loaded = useRef<LoadedTemplate | null>(null);
  const [ready, setReady] = useState(!source);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [asking, setAsking] = useState(false);
  useEffect(() => {
    if (!source || !query.data || ready || limits.loading) return;
    const read = readTemplate(query.data, Boolean(templateId));
    if (!read) return;
    loaded.current = read.loaded;
    form.reset({ name: templateId ? read.loaded.name : "", type: templateTypes[read.loaded.type] });
    const saved = read.loaded.sections;
    setSections(read.sections.length ? limits.attach(read.sections, saved.map((section) => section.id), (index) => saved[index]?.fields.map((field) => field.id) ?? []) : [emptySection()]);
    setReady(true);
  }, [form, limits, query.data, ready, source, templateId]);

  const write = async (step: TemplateWrite, formId: string) => {
    const audit = templatesAudit;
    switch (step.kind) {
      case "metadata": return metadata({ ...audit, formId, domainEntitiesFormsRequestUpdateFormMetadataRequest: step.body });
      case "delete-section": return deleteSection({ ...audit, sectionId: step.sectionId });
      case "create-section": return createSection({ ...audit, formId, domainEntitiesFormsRequestCreateFormSectionRequest: step.body });
      case "update-section": return updateSection({ ...audit, sectionId: step.sectionId, domainEntitiesFormsRequestUpdateFormSectionRequest: step.body });
      case "delete-field": return deleteField({ ...audit, fieldId: step.fieldId });
      case "create-field": return createField({ ...audit, sectionId: step.sectionId, domainEntitiesFormsRequestCreateFormFieldRequest: step.body });
      case "update-field": return updateField({ ...audit, fieldId: step.fieldId, domainEntitiesFormsRequestUpdateFormFieldRequest: step.body });
    }
  };

  // Reads what was saved before the page is filled again, so it never shows the template as it was before the edit.
  const reload = async (formId: string) => {
    await Promise.all([query.refetch(), limits.refetch()]);
    dispatch(invalidateTemplate(formId));
    setReady(false);
  };

  /** Saves the tests and then their limits. Returns why it failed, or null. */
  const save = async (values: TemplateFormValues, reason: string | null): Promise<string | null> => {
    const denied = permission.check();
    if (denied) return denied;
    if (!templateId) {
      const result = await create({ ...templatesAudit, domainEntitiesFormsRequestCreateFormRequest: createRequest(values.name, typeOf(values.type), sections) });
      if ("error" in result) return apiErrorMessage(result.error);
      const failure = await limits.save(result.data, sections, reason);
      if (failure) toast.error(`The template was created, but its limits were not saved: ${failure} Set them again here.`);
      else toast.success("Template created");
      void navigate(failure ? editTemplatePath(result.data) : templatesPath);
      return null;
    }
    const original = loaded.current;
    if (!original) return "The template has not loaded yet.";
    const plan = editPlan(original, values.name, typeOf(values.type), sections);
    for (const [index, step] of plan.entries()) {
      const again = permission.check();
      if (again) return again;
      const result = await write(step, templateId);
      if ("error" in result) {
        // Earlier steps are saved. Reload so the page matches the server before anything else is tried.
        await reload(templateId);
        return `${String(index)} of ${String(plan.length)} changes were saved before this failed: ${apiErrorMessage(result.error)} The template has been reloaded.`;
      }
    }
    const changesLimits = limits.changes(sections);
    const failure = await limits.save(templateId, sections, reason);
    if (failure) {
      await reload(templateId);
      return `${plan.length ? "The tests were saved, but the" : "The"} limits were not saved: ${failure} The template has been reloaded.`;
    }
    dispatch(invalidateTemplate(templateId));
    toast.success(changesLimits && limits.specifications ? "Template saved. Approve the specifications that use it again." : plan.length || changesLimits ? "Template saved" : "No changes to save");
    void navigate(templatesPath);
    return null;
  };
  const run = async (values: TemplateFormValues, reason: string | null) => {
    setSaving(true);
    try { setMessage(await save(values, reason) ?? ""); } finally { setSaving(false); }
  };

  const submit = form.handleSubmit(async (values) => {
    setMessage("");
    const denied = permission.check();
    if (denied) { setMessage(denied); return; }
    if (sections.some((section) => !section.name.replace(/<[^>]*>/g, "").trim())) { setMessage("Give every test a name."); return; }
    const problem = limits.problem(sections);
    if (problem) { setMessage(problem); return; }
    if (limits.needsReason(sections)) { setAsking(true); return; }
    await run(values, null);
  });
  // A failure is shown on the page, where the tests it is about are, so the dialog always closes.
  const confirmReason = async (reason: string): Promise<string | null> => { await run(form.getValues(), reason); return null; };

  return {
    form, sections, setSections, limits: { mode: limits.mode, error: limits.error, specifications: limits.specifications }, asking, cancelReason: () => setAsking(false), confirmReason, ready, saving: saving || creating.isLoading, message, submit, copying: !templateId && Boolean(copyFrom),
    loading: Boolean(source) && (query.isLoading || !ready && !query.error), error: query.error ? apiErrorMessage(query.error) : source && query.data && !readTemplate(query.data, true) ? "The server returned a template the app could not read." : null,
    retry: () => void query.refetch(), cancel: () => void navigate(templatesPath), editPath: editTemplatePath,
  };
}

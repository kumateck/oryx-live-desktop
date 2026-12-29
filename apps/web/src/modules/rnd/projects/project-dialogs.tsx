import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { useNavigate } from "react-router";
import { z } from "zod";
import { rndApi } from "@/shared/api/generated/rnd";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { choiceSchema, chosen, sentDayOrNull, writtenDay } from "@/shared/hr/hr-records";
import { ActionForm } from "../components/action-form";
import { keys } from "../lib/access";
import { audit, type Project } from "../lib/api";
import { ProjectStatus, choiceOf, choices, chosenNumber, projectPurposes, projectStatuses, word } from "../lib/labels";
import { labelled, useProductChoices, useProductionDepartmentChoices } from "../lib/options";
import { paths } from "../lib/paths";

const redevelopment = "1";
const schema = z.object({
  title: z.string().trim().min(1, "Give the project a title").max(255, "Keep the title under 255 characters"),
  objective: z.string().trim().min(1, "Say what the project must achieve").max(2000, "Keep the objective under 2000 characters"),
  purpose: chosen("Choose the purpose"), product: choiceSchema.nullable(), requestingDepartment: choiceSchema.nullable(), targetLaunchDate: z.date().nullable(),
}).refine((values) => values.purpose?.value !== redevelopment || values.product !== null, { path: ["product"], message: "Choose the product being redeveloped" });
type Values = z.infer<typeof schema>;

/** Starts a project, or changes its details while it is still being judged. */
export function ProjectDialog({ project, onClose }: { project?: Project; onClose: () => void }) {
  const navigate = useNavigate();
  const [create] = rndApi.usePostApiV1RndProjectsMutation();
  const [save] = rndApi.usePutApiV1RndProjectsByIdMutation();
  const loadProducts = useProductChoices(), departments = useProductionDepartmentChoices();
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: {
    title: project?.title ?? "", objective: project?.objective ?? "", purpose: choiceOf(projectPurposes, project?.purpose ?? 0), targetLaunchDate: writtenDay(project?.targetLaunchDate),
    product: project?.product?.id ? { value: project.product.id, label: labelled(project.product.code, project.product.name) } : null,
    requestingDepartment: project?.requestingDepartment?.id ? { value: project.requestingDepartment.id, label: project.requestingDepartment.name ?? "Unnamed" } : null } });
  const changing = useWatch({ control: form.control, name: "purpose" })?.value === redevelopment;
  const fields: WizardField<Values>[] = [
    { type: InputTypes.TEXT, name: "title", label: "Title", required: true, className: "md:col-span-2" },
    { type: InputTypes.SELECT, mode: "single", source: "sync", name: "purpose", label: "Purpose", required: true, options: choices(projectPurposes), className: changing ? "" : "md:col-span-2",
      ...(changing ? {} : { description: "The results decide whether it becomes a product. Link the product once a trial has met its objective." }) },
    ...(changing ? [{ type: InputTypes.SELECT, mode: "single", source: "async", name: "product", label: "Product being redeveloped", required: true, loadOptions: loadProducts, placeholder: "Search for a product",
      description: "Its present formula is kept as the baseline when development begins." } as const] : []),
    { type: InputTypes.SELECT, mode: "single", source: "sync", searchable: true, name: "requestingDepartment", label: "Requested by production department", options: departments },
    { type: InputTypes.DATE, name: "targetLaunchDate", label: "Target launch" },
    { type: InputTypes.TEXTAREA, name: "objective", label: "Objective", required: true, rows: 4, className: "md:col-span-2" },
  ];
  return <ActionForm require={project ? keys.editProject : keys.createProject} title={project ? "Edit project" : "New project"} description="The product design, formulas, procedures and trials are added inside the project."
    form={form} fields={fields} submitLabel={project ? "Save" : "Create project"} done={project ? "Project saved" : "Project created"} wide onClose={onClose}
    run={async (values) => {
      const body = { title: values.title, objective: values.objective, purpose: chosenNumber(projectPurposes, values.purpose), productId: values.purpose?.value === redevelopment ? values.product?.value ?? null : null, requestingDepartmentId: values.requestingDepartment?.value ?? null,
        targetLaunchDate: sentDayOrNull(values.targetLaunchDate), qtppFormId: project?.qtppFormId ?? null, attachmentId: project?.attachmentId ?? null };
      if (project?.id) return save({ ...audit, id: project.id, domainEntitiesRndProjectsUpdateRndProjectRequest: body });
      const made = await create({ ...audit, domainEntitiesRndProjectsCreateRndProjectRequest: body });
      if (made.data) void navigate(paths.project(made.data));
      return made;
    }} />;
}

const linkSchema = z.object({ product: chosen("Choose the product") });
type LinkValues = z.infer<typeof linkSchema>;
/** Points the project at the product its formula will be made as. */
export function LinkProductDialog({ project, onClose }: { project: Project; onClose: () => void }) {
  const [link] = rndApi.usePutApiV1RndProjectsByIdProductMutation();
  const loadProducts = useProductChoices();
  const form = useForm<LinkValues>({ resolver: zodResolver(linkSchema), defaultValues: { product: null } });
  return <ActionForm require={keys.linkProduct} title="Link to a product" description="A finished transfer creates the bill of materials and the procedure of this product." form={form} submitLabel="Link product" done="Product linked" onClose={onClose}
    fields={[{ type: InputTypes.SELECT, mode: "single", source: "async", name: "product", label: "Product", required: true, loadOptions: loadProducts, placeholder: "Search for a product", className: "md:col-span-2" }]}
    run={async (values) => values.product && project.id ? link({ ...audit, id: project.id, domainEntitiesRndProjectsLinkRndProjectProductRequest: { productId: values.product.value } }) : {}} />;
}

type ProjectStep = (typeof ProjectStatus)[keyof typeof ProjectStatus];
/** The steps open to a project from where it stands. Approval, not a person, moves it into development. */
export function nextSteps(project: Project): ProjectStep[] {
  const { intake, feasibility, development, transfer, completed, hold, cancelled } = ProjectStatus;
  switch (project.status) {
    case intake: return [feasibility, hold, cancelled];
    case feasibility: return [intake, hold, cancelled];
    case development: return [transfer, completed, hold, cancelled];
    case transfer: return [development, completed, hold, cancelled];
    case hold: return [project.statusBeforeHold ?? intake, cancelled];
    default: return [];
  }
}

const moveSchema = z.object({ status: chosen("Choose the next step"), comments: z.string().max(2000, "Keep the reason under 2000 characters") });
type MoveValues = z.infer<typeof moveSchema>;
export function MoveProjectDialog({ project, onClose }: { project: Project; onClose: () => void }) {
  const [move] = rndApi.usePutApiV1RndProjectsByIdStatusMutation();
  const steps = nextSteps(project);
  const form = useForm<MoveValues>({ resolver: zodResolver(moveSchema), defaultValues: { status: choiceOf(projectStatuses, steps[0]), comments: "" } });
  return <ActionForm require={keys.moveProject} title="Change the project's status" description={`It is now at ${word(projectStatuses, project.status).toLowerCase()}. The server checks that the evidence for the next step exists.`}
    form={form} submitLabel="Change status" done="Project status changed" onClose={onClose}
    fields={[{ type: InputTypes.SELECT, mode: "single", source: "sync", name: "status", label: "Next step", required: true, className: "md:col-span-2", options: steps.map((step) => ({ value: String(step), label: projectStatuses[step] })) },
      { type: InputTypes.TEXTAREA, name: "comments", label: "Reason", rows: 3, className: "md:col-span-2", description: "Needed to hold, cancel, go back, or finish without a transfer." }]}
    run={async (values) => project.id ? move({ ...audit, id: project.id, domainEntitiesRndProjectsUpdateRndProjectStatusRequest: { status: chosenNumber(projectStatuses, values.status), comments: values.comments.trim() || null } }) : {}} />;
}

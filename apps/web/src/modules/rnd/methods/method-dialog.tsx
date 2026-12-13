import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { useNavigate } from "react-router";
import { z } from "zod";
import { rndApi } from "@/shared/api/generated/rnd";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { choiceSchema } from "@/shared/hr/hr-records";
import { useMaterialOptions } from "@/shared/reference-data/use-material-options";
import { ActionForm } from "../components/action-form";
import { keys } from "../lib/access";
import { audit, type Method } from "../lib/api";
import { labelled, useProductChoices } from "../lib/options";
import { paths } from "../lib/paths";
import { needed, optional, textOrNull } from "../lib/values";

/** The method's own details, sent back whole because the server replaces what it holds. */
export const methodBody = (method: Method) => ({ materialId: method.material?.id ?? null, productId: method.product?.id ?? null, methodName: method.methodName ?? "", description: method.description ?? null, purpose: method.purpose ?? null, technique: method.technique ?? null, validationProtocolFormId: method.validationProtocolFormId ?? null,
  requirements: (method.requirements ?? []).map(({ name, criterion, lower, upper, unit }) => ({ name: name ?? "", criterion: criterion ?? "", lower: lower ?? null, upper: upper ?? null, unit: unit ?? null })) });

const schema = z.object({ methodName: needed("Name the method", 255), subject: z.enum(["raw", "packaging", "product"]), raw: choiceSchema.nullable(), packaging: choiceSchema.nullable(), product: choiceSchema.nullable(), technique: optional(255), purpose: optional(1000), description: optional() })
  .superRefine((values, context) => { if (!values[values.subject]) context.addIssue({ code: "custom", path: [values.subject], message: values.subject === "product" ? "Choose the product" : "Choose the material" }); });
type Values = z.infer<typeof schema>;

/** Starts an analytical method, or changes a draft one. What it must achieve is added on its page. */
export function MethodDialog({ projectId, method, onClose }: { projectId: string; method?: Method; onClose: () => void }) {
  const navigate = useNavigate();
  const [create] = rndApi.usePostApiV1RndProjectsByRndProjectIdAnalyticalMethodsMutation(), [save] = rndApi.usePutApiV1RndProjectsByRndProjectIdAnalyticalMethodsAndMethodIdMutation();
  const raw = useMaterialOptions(0), packaging = useMaterialOptions(1), products = useProductChoices();
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { methodName: method?.methodName ?? "", subject: method?.material ? "raw" : "product", technique: method?.technique ?? "", purpose: method?.purpose ?? "", description: method?.description ?? "", packaging: null,
    raw: method?.material?.id ? { value: method.material.id, label: labelled(method.material.code, method.material.name) } : null, product: method?.product?.id ? { value: method.product.id, label: labelled(method.product.code, method.product.name) } : null } });
  const subject = useWatch({ control: form.control, name: "subject" });
  const fields: WizardField<Values>[] = [
    { type: InputTypes.TEXT, name: "methodName", label: "Name", required: true, placeholder: "Assay by HPLC", className: "md:col-span-2" },
    { type: InputTypes.RADIO, name: "subject", label: "It tests", options: [{ value: "product", label: "A product" }, { value: "raw", label: "A raw material" }, { value: "packaging", label: "A packaging material" }], className: "md:col-span-2" },
    subject === "product" ? { type: InputTypes.SELECT, mode: "single", source: "async", name: "product", label: "Product", required: true, loadOptions: products, placeholder: "Search for a product", className: "md:col-span-2", description: "If the product does not exist yet, test a raw material or link a product to the project first." }
      : subject === "raw" ? { type: InputTypes.SELECT, mode: "single", source: "async", name: "raw", label: "Material", required: true, loadOptions: raw, placeholder: "Search for a raw material", className: "md:col-span-2" }
        : { type: InputTypes.SELECT, mode: "single", source: "async", name: "packaging", label: "Material", required: true, loadOptions: packaging, placeholder: "Search for a packaging material", className: "md:col-span-2" },
    { type: InputTypes.TEXT, name: "technique", label: "Technique", placeholder: "HPLC with UV detection" }, { type: InputTypes.TEXT, name: "purpose", label: "What it is for", placeholder: "Quantitative test of the active ingredient", description: "Needed before validation starts." },
    { type: InputTypes.TEXTAREA, name: "description", label: "Description", rows: 4, className: "md:col-span-2" },
  ];
  return <ActionForm require={method ? keys.editMethod : keys.createMethod} title={method ? "Edit method" : "New analytical method"} description="Validate it here, then transfer it to QC as a standard test procedure." form={form} fields={fields} wide submitLabel={method ? "Save" : "Create method"} done={method ? "Method saved" : "Method created"} onClose={onClose}
    run={async (values) => {
      const body = { ...methodBody(method ?? {}), methodName: values.methodName, technique: textOrNull(values.technique), purpose: textOrNull(values.purpose), description: textOrNull(values.description),
        productId: values.subject === "product" ? values.product?.value ?? null : null, materialId: values.subject === "product" ? null : values[values.subject]?.value ?? null };
      if (method?.id) return save({ ...audit, rndProjectId: projectId, methodId: method.id, domainEntitiesRndAnalyticalMethodsCreateRndAnalyticalMethodRequest: body });
      const made = await create({ ...audit, rndProjectId: projectId, domainEntitiesRndAnalyticalMethodsCreateRndAnalyticalMethodRequest: body });
      if (made.data) void navigate(paths.method(projectId, made.data));
      return made;
    }} />;
}

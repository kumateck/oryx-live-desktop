import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { useNavigate } from "react-router";
import { z } from "zod";
import { rndApi } from "@/shared/api/generated/rnd";
import { InputTypes } from "@/shared/forms/input-types";
import { chosen } from "@/shared/hr/hr-records";
import { ActionForm } from "../components/action-form";
import { keys } from "../lib/access";
import { audit } from "../lib/api";
import { useFormulaChoices } from "../lib/options";
import { paths } from "../lib/paths";
import { useProcedureChoices } from "../trials/plan";

const schema = z.object({ formula: chosen("Choose the formula"), procedure: chosen("Choose the procedure") });
/** Starts moving an approved formula and the approved procedure that makes it to Production. */
export function NewTransferDialog({ projectId, onClose }: { projectId: string; onClose: () => void }) {
  const navigate = useNavigate();
  const [create] = rndApi.usePostApiV1RndTransfersMutation();
  const form = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema), defaultValues: { formula: null, procedure: null } });
  const formulaId = useWatch({ control: form.control, name: "formula" })?.value;
  const formulas = useFormulaChoices(projectId, true), procedures = useProcedureChoices(projectId, formulaId, true);
  return <ActionForm require={keys.createTransfer} title="New technology transfer" description="Next come the transfer protocol, the transfer batches and the transfer report." form={form} submitLabel="Create transfer" done="Transfer created" onClose={onClose}
    fields={[{ type: InputTypes.SELECT, mode: "single", source: "sync", name: "formula", label: "Formula", required: true, options: formulas, placeholder: formulas.length ? "Select the approved formula" : "No approved formula yet", className: "md:col-span-2" },
      { type: InputTypes.SELECT, mode: "single", source: "sync", name: "procedure", label: "Procedure", required: true, options: procedures, placeholder: !formulaId ? "Choose the formula first" : procedures.length ? "Select the approved procedure" : "No approved procedure for this formula", className: "md:col-span-2" }]}
    run={async (values) => {
      const made = await create({ ...audit, domainEntitiesRndTechnologyTransfersCreateRndTechnologyTransferRequest: { rndFormulationId: values.formula?.value ?? "", procedureId: values.procedure?.value ?? "" } });
      if (made.data) void navigate(paths.transfer(made.data));
      return made;
    }} />;
}

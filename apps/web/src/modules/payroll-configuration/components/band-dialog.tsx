import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import { InputTypes as I } from "@/shared/forms/input-types";
import { payrollConfigApi } from "../api/config-api";
import { bandDefaults, bandEditorSchema, bandCommand, type BandValues } from "../schemas/editor-schema";
import { ConfigDialog, ConfigFormBody, ConfigFooter } from "./config-dialog";
const dateField: WizardField<BandValues>[] = [
  { type: I.DATE, name: "from", label: "In force from", required: true, description: "Payroll periods that end on or after this date use these bands." },
];
/** A complete set of bands is saved at once, so payroll never runs on half of one. It starts from the bands in force. */
export function BandDialog({ onClose }: { onClose: () => void }) {
  const schedules = payrollConfigApi.usePayrollTaxSchedulesQuery();
  const form = useForm<BandValues>({
    resolver: zodResolver(bandEditorSchema),
    defaultValues: bandDefaults(schedules.currentData?.find((row) => row.current)),
  });
  const rows = useFieldArray({ control: form.control, name: "bands" });
  const bands = useWatch({ control: form.control, name: "bands" });
  return (
    <ConfigDialog kind="band" original={null} onClose={onClose}>
      {(command) => (
        <form
          noValidate
          className="flex min-h-0 flex-1 flex-col gap-4"
          onSubmit={form.handleSubmit(async (values) => {
            const body = bandCommand(values);
            if (body) await command.run(body);
          })}
        >
          <ConfigFormBody {...command}>
            <FormWizard form={form} fields={dateField} />
            <p className="text-sm text-muted-foreground">Enter yearly incomes. Each band starts where the one before it ends.</p>
            {rows.fields.map((row, index) => {
              const last = index === rows.fields.length - 1;
              const start = index === 0 ? 0 : bands[index - 1]?.upTo;
              const fields: WizardField<BandValues>[] = [
                ...(last ? [] : [{ type: I.NUMBER, name: `bands.${index}.upTo`, label: `Band ${index + 1} ends at (GHS a year)`, min: 0, required: true } satisfies WizardField<BandValues>]),
                { type: I.NUMBER, name: `bands.${index}.rate`, label: last ? `Rate above ${start?.toLocaleString() ?? "the last band"} (%)` : "Rate (%)", min: 0, max: 100, required: true },
              ];
              return (
                <div key={row.id} className="space-y-2 rounded-md border p-3">
                  <FormWizard form={form} fields={fields} className="sm:grid-cols-2" />
                  {last ? null : (
                    <Button type="button" variant="outline" size="sm" onClick={() => rows.remove(index)}>
                      Remove band {index + 1}
                    </Button>
                  )}
                </div>
              );
            })}
            <Button type="button" variant="outline" onClick={() => rows.insert(rows.fields.length - 1, { upTo: Number.NaN, rate: Number.NaN })}>
              Add band
            </Button>
          </ConfigFormBody>
          <ConfigFooter {...command} onClose={onClose} />
        </form>
      )}
    </ConfigDialog>
  );
}

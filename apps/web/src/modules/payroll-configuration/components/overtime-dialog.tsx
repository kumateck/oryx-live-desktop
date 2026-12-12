import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import { InputTypes as I } from "@/shared/forms/input-types";
import { overtimeEditorSchema, overtimeCommand, type OvertimeValues } from "../schemas/editor-schema";
import { ConfigDialog, ConfigFormBody, ConfigFooter } from "./config-dialog";
const fields: WizardField<OvertimeValues>[] = [
  { type: I.DATE, name: "from", label: "Effective from", required: true, description: "Overtime worked from this date is paid at these rates." },
  { type: I.NUMBER, name: "monthlyHours", label: "Normal hours a month", min: 0, max: 744, required: true, description: "Basic salary divided by this is the hourly pay." },
  { type: I.NUMBER, name: "workingDayRate", label: "Working day (times hourly pay)", min: 0, max: 10, required: true, description: "1.5 is time and a half. 0 means not paid." },
  { type: I.NUMBER, name: "restDayRate", label: "Rest day or weekend (times hourly pay)", min: 0, max: 10, required: true },
  { type: I.NUMBER, name: "holidayRate", label: "Public holiday (times hourly pay)", min: 0, max: 10, required: true },
  { type: I.CHECKBOX, name: "juniorStaff", label: "Paid to junior staff" },
  { type: I.CHECKBOX, name: "seniorStaff", label: "Paid to senior staff" },
  { type: I.CHECKBOX, name: "seniorManagement", label: "Paid to senior management" },
];
export function OvertimeDialog({ onClose }: { onClose: () => void }) {
  const form = useForm<OvertimeValues>({
    resolver: zodResolver(overtimeEditorSchema),
    defaultValues: {
      from: null,
      monthlyHours: Number.NaN,
      workingDayRate: Number.NaN,
      restDayRate: Number.NaN,
      holidayRate: Number.NaN,
      juniorStaff: false,
      seniorStaff: false,
      seniorManagement: false,
    },
  });
  return (
    <ConfigDialog kind="overtime" original={null} onClose={onClose}>
      {(command) => (
        <form
          noValidate
          className="flex min-h-0 flex-1 flex-col gap-4"
          onSubmit={form.handleSubmit(async (values) => {
            const body = overtimeCommand(values);
            if (body) await command.run(body);
          })}
        >
          <ConfigFormBody {...command}>
            <FormWizard form={form} fields={fields} />
          </ConfigFormBody>
          <ConfigFooter {...command} onClose={onClose} />
        </form>
      )}
    </ConfigDialog>
  );
}

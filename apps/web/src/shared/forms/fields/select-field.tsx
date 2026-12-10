import { lazy, useId } from "react";
import { useController, useFormContext, type FieldValues } from "react-hook-form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FieldFrame } from "../field-frame";
import { fieldDescription } from "../field-description";
import type { SingleSelectField } from "../form-wizard-types";
import { isSelectOption } from "../select-option";

const SearchableSelect = lazy(() => import("../searchable-select").then(({ SearchableSelect }) => ({ default: SearchableSelect })));

export default function SelectInputField({ field }: {
  field: SingleSelectField<FieldValues> & { source: "sync" };
}) {
  const form = useFormContext<FieldValues>();
  const id = useId();
  const { field: control, fieldState } = useController({ name: field.name, control: form.control });
  const error = fieldState.error?.message;
  const selected = isSelectOption(control.value) ? control.value : null;
  const onOpenChange = (open: boolean) => { if (!open) control.onBlur(); };
  return <FieldFrame id={id} label={field.label} required={field.required} description={field.description} error={error} className={field.className}>
    {field.searchable ? <SearchableSelect id={id} ref={control.ref} label={field.label} options={field.options}
      value={selected} onChange={control.onChange} onOpenChange={onOpenChange} clearable={false}
      placeholder={field.placeholder} searchPlaceholder={field.searchPlaceholder} disabled={field.disabled}
      aria-required={field.required} aria-invalid={Boolean(error)} aria-describedby={fieldDescription(id, field.description, error)} />
    : <Select name={control.name} value={selected?.value ?? ""}
      onValueChange={(value) => {
        // Radix's native form bridge can emit an empty value while async options mount.
        // Only a real option selection changes this field; form.reset/setValue still clear it.
        const option = field.options.find((item) => item.value === value);
        if (option) control.onChange(option);
      }}
      onOpenChange={onOpenChange} disabled={field.disabled ?? false}>
      <SelectTrigger id={id} ref={control.ref} className="w-full" aria-required={field.required} aria-invalid={Boolean(error)}
        aria-describedby={fieldDescription(id, field.description, error)}>
        <SelectValue placeholder={field.placeholder ?? "Select an option"} />
      </SelectTrigger>
      <SelectContent>{field.options.map((option) => <SelectItem key={option.value} value={option.value} disabled={option.disabled ?? false}>{option.label}</SelectItem>)}</SelectContent>
    </Select>}
  </FieldFrame>;
}

import { useState, type ReactNode } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil } from "lucide-react";
import { useForm, type FieldValues } from "react-hook-form";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { Facts, Panel } from "./record";

function DetailsDialog<T extends FieldValues>({ title, schema, values, fields, onSave, onClose }: { title: string; schema: z.ZodType<T, T>; values: T; fields: readonly WizardField<T>[]; onSave: (values: T) => void; onClose: () => void }) {
  const [start] = useState(values);
  const form = useForm<T>({ resolver: zodResolver(schema), values: start });
  const submit = form.handleSubmit((next) => { onSave(next); onClose(); });
  return <FormDialog allowed title={title} description="Kept with the document when you save it." form={form} fields={fields} submitLabel="Keep changes" busy={false} message="" wide onSubmit={(event) => { void submit(event); }} onClose={onClose} />;
}

/** The single facts and texts of a document: shown as they read, edited together in one form. */
export function Details<T extends FieldValues>({ title, facts, schema, values, fields, onSave }: {
  title: string; facts: readonly (readonly [label: string, value: ReactNode])[]; schema: z.ZodType<T, T>; values: T; fields: readonly WizardField<T>[]; onSave?: ((values: T) => void) | undefined }) {
  const [open, setOpen] = useState(false);
  return <Panel title={title} aside={onSave ? <Button type="button" size="sm" variant="outline" onClick={() => setOpen(true)}><Pencil />Edit</Button> : null}><Facts facts={facts} />
    {open && onSave ? <DetailsDialog title={title} schema={schema} values={values} fields={fields} onSave={onSave} onClose={() => setOpen(false)} /> : null}</Panel>;
}

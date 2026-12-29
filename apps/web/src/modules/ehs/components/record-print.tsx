import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Printer } from "lucide-react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { useAccess } from "@/shared/auth/use-access";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import { InputTypes } from "@/shared/forms/input-types";
import { PrintPreviewDialog } from "@/shared/print/print-preview-dialog";
import { usePrintRecord } from "../api/print-api";
import { usePrintPictures } from "../hooks/use-print-pictures";
import { isPicture, placedFiles, printKeys, printTitles, type PrintedKind } from "../lib/prints";
import { costKeys, fileKeys, injuryKeys } from "../lib/reports";
import { printChoicesSchema, printSchema, type PrintChoices, type Printed } from "../schemas/print-schema";
import { PrintedRecord } from "./printed-record";

interface Asked { printed: Printed; photos: boolean }

function Choices({ on, id, number, onReady, onClose }: { on: PrintedKind; id: string; number: string; onReady: (asked: Asked) => void; onClose: () => void }) {
  const { has } = useAccess();
  const form = useForm<PrintChoices>({ resolver: zodResolver(printChoicesSchema), defaultValues: { photos: false, injuries: false, costs: false } });
  const permission = usePermissionAction(printKeys[on]), injury = usePermissionAction(injuryKeys.view), cost = usePermissionAction(costKeys.view);
  const print = usePrintRecord(on);
  const [busy, setBusy] = useState(false), [message, setMessage] = useState("");
  const submit = form.handleSubmit(async ({ photos, injuries, costs }) => {
    const denied = permission.check() ?? (injuries ? injury.check() : null) ?? (costs ? cost.check() : null);
    setMessage(denied ?? "");
    if (denied) return;
    setBusy(true);
    const result = await print(id, injuries, costs);
    setBusy(false);
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    const sheet = printSchema.safeParse(result.data);
    if (sheet.success) onReady({ printed: sheet.data, photos }); else setMessage("The server returned a sheet this app could not read.");
  });
  return <FormDialog allowed={permission.allowed} title={`Print ${number}`} description="The history of the record keeps that you made this sheet." form={form} columns="" submitLabel="Show the sheet" busyLabel="Preparing…" busy={busy} message={message} onClose={onClose} onSubmit={(event) => { void submit(event); }}
    fields={[...(has(fileKeys.view) ? [{ type: InputTypes.SWITCH, name: "photos", label: "Print the photos", description: "Other files are always listed by name only." } as const] : []),
      ...(has(injuryKeys.view) ? [{ type: InputTypes.SWITCH, name: "injuries", label: "Include injury details", description: "Who was hurt, the injuries and the photos of them. Every page is then marked confidential." } as const] : []),
      ...(on === "incident" && has(costKeys.view) ? [{ type: InputTypes.SWITCH, name: "costs", label: "Include the costs", description: "What the incident cost, with a total for each currency." } as const] : [])]} />;
}

function Preview({ on, asked: { printed, photos }, number, onClose }: { on: PrintedKind; asked: Asked; number: string; onClose: () => void }) {
  const wanted = useMemo(() => photos ? placedFiles(printed).filter(({ file }) => isPicture(file)) : [], [printed, photos]);
  const pictures = usePrintPictures(wanted);
  const confidential = printed.withInjuryDetails;
  const note = pictures.waiting ? `Loading ${pictures.waiting} of ${wanted.length} photos…` : pictures.failed.size ? `${pictures.failed.size} of ${wanted.length} photos could not be loaded. They are named, but not shown.`
    : confidential ? "This sheet has injury details. Give it only to people who may see them." : "Injury details are left out of this sheet.";
  return <PrintPreviewDialog title={number} ready={pictures.waiting === 0} note={note} onClose={onClose}
    runningHead={<div className="print-running-head"><span>{printTitles[on]} {number}</span>{confidential ? <span className="print-confidential">Confidential</span> : null}</div>}>
    <PrintedRecord on={on} printed={printed} wanted={wanted} pictures={pictures} />
  </PrintPreviewDialog>;
}

/** Asks what must be on the sheet, has the server put it together once, and shows it. */
export function RecordPrint({ on, id, number }: { on: PrintedKind; id: string; number: string }) {
  const [open, setOpen] = useState(false), [asked, setAsked] = useState<Asked | null>(null);
  const close = () => { setOpen(false); setAsked(null); };
  return <>
    <Button type="button" size="sm" variant="outline" onClick={() => setOpen(true)}><Printer />Print</Button>
    {!open ? null : asked ? <Preview on={on} asked={asked} number={number} onClose={close} /> : <Choices on={on} id={id} number={number} onReady={setAsked} onClose={close} />}
  </>;
}

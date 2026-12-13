import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { useNavigate } from "react-router";
import { z } from "zod";
import { Label } from "@/components/ui/label";
import { rndApi } from "@/shared/api/generated/rnd";
import { useAccess } from "@/shared/auth/use-access";
import { InputTypes } from "@/shared/forms/input-types";
import { SearchableFilterSelect } from "@/shared/forms/searchable-filter-select";
import { chosen, dated, sentDay } from "@/shared/hr/hr-records";
import { ActionForm } from "../components/action-form";
import { conditionText } from "../documents/stability";
import { DocumentKind, documentKeys, keys } from "../lib/access";
import { audit } from "../lib/api";
import { DocumentStatus, TrialStatus, conditionTypes, word } from "../lib/labels";
import { paths } from "../lib/paths";
import { chamberHolds, outOfCalibration } from "./chambers";

const schema = z.object({ trial: chosen("Choose the batch"), protocol: chosen("Choose the protocol"), startDate: dated("Enter the day the samples were stored") });
/** Puts a reviewed batch on stability under an approved protocol, with one chamber for each condition. */
export function NewStudyDialog({ projectId, onClose }: { projectId: string; onClose: () => void }) {
  const navigate = useNavigate(), access = useAccess();
  const [create] = rndApi.usePostApiV1RndStabilityStudiesMutation();
  const protocolsAllowed = access.allows(documentKeys(DocumentKind.stabilityProtocol).view);
  const trials = rndApi.useGetApiV1RndProjectsByRndProjectIdTrialBatchesQuery({ ...audit, rndProjectId: projectId, page: 1, pageSize: 100 }, { skip: !access.allows(keys.viewTrials) });
  const documents = rndApi.useGetApiV1RndDocumentsQuery({ ...audit, kind: DocumentKind.stabilityProtocol, projectId, status: DocumentStatus.approved, page: 1, pageSize: 100 }, { skip: !protocolsAllowed });
  const chambers = rndApi.useGetApiV1RndStabilityChambersQuery({ ...audit, page: 1, pageSize: 100 });
  const form = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema), defaultValues: { trial: null, protocol: null, startDate: null } });
  const protocolId = useWatch({ control: form.control, name: "protocol" })?.value ?? "";
  const protocol = rndApi.useGetApiV1RndDocumentsByIdQuery({ ...audit, id: protocolId }, { skip: !protocolId });
  const conditions = protocol.currentData?.content?.stabilityProtocol?.conditions ?? [];
  const [picked, setPicked] = useState<Record<string, string>>({});
  const batches = useMemo(() => (trials.data?.data ?? []).flatMap((row) => row.id && row.status === TrialStatus.ended && row.recordReviewedAt && !row.developmentUseOnly ? [{ value: row.id, label: row.batchCode ?? "Batch" }] : []), [trials.data]);
  const protocols = useMemo(() => (documents.data?.data ?? []).flatMap((row) => row.id ? [{ value: row.id, label: `${row.title ?? ""} · version ${row.version ?? 1}` }] : []), [documents.data]);
  // Only a chamber that holds the condition and is in calibration is offered; the server checks the same again.
  const fits = (temperature: number | undefined, humidity: number | null | undefined) => (chambers.data?.data ?? []).flatMap((row) => row.id && !outOfCalibration(row) && row.targetTemperature === temperature && (humidity === null || humidity === undefined || row.targetHumidity === humidity) ? [{ value: row.id, label: `${row.name ?? ""} · ${chamberHolds(row)}` }] : []);
  const choice = (key: string | null | undefined, options: { value: string }[]) => picked[key ?? ""] ?? (options.length === 1 ? options[0]?.value : undefined);
  const chosenChambers = conditions.map((row) => ({ conditionKey: row.key ?? "", rndStabilityChamberId: choice(row.key, fits(row.temperature, row.humidity)) ?? "" }));
  const ready = chosenChambers.length > 0 && chosenChambers.every((row) => row.rndStabilityChamberId);
  return <ActionForm require={keys.createStudy} title="New stability study" description="The pulls are scheduled from the day the samples went into the chamber." form={form} wide disabled={!ready} submitLabel="Start study" done="Study started" onClose={onClose}
    footnote={conditions.length ? <fieldset className="grid gap-3 md:grid-cols-2"><legend className="mb-2 text-sm font-medium">Chamber for each condition</legend>{conditions.map((row) => { const options = fits(row.temperature, row.humidity), name = `${word(conditionTypes, row.type)}, ${conditionText(row)}`; return <div key={row.key} className="space-y-1.5"><Label>{name}</Label>
      {options.length ? <SearchableFilterSelect label={`Chamber for ${name}`} all="Choose a chamber" options={options} value={choice(row.key, options)} onChange={(value) => setPicked((now) => { const next = { ...now }; if (value) next[row.key ?? ""] = value; else delete next[row.key ?? ""]; return next; })} /> : <p className="text-sm text-destructive">No calibrated chamber holds this condition.</p>}</div>; })}</fieldset>
      : <p className="text-sm text-muted-foreground">{protocolId ? "Loading the protocol's conditions…" : "Choose a protocol to see its conditions."}</p>}
    fields={[{ type: InputTypes.SELECT, mode: "single", source: "sync", name: "trial", label: "Batch", required: true, options: batches, placeholder: batches.length ? "Select a batch" : "No reviewed batch is ready", description: "The trial must be ended, reviewed and sent to stability." }, { type: InputTypes.SELECT, mode: "single", source: "sync", name: "protocol", label: "Protocol", required: true, options: protocols, placeholder: protocols.length ? "Select a protocol" : "No approved protocol yet" }, { type: InputTypes.DATE, name: "startDate", label: "Samples stored on", required: true }]}
    run={async (values) => {
      const made = await create({ ...audit, domainEntitiesRndStabilityStudiesCreateRndStabilityStudyRequest: { rndTrialBatchId: values.trial?.value ?? "", protocolId: values.protocol?.value ?? "", startDate: values.startDate ? sentDay(values.startDate) : "", chambers: chosenChambers } });
      if (made.data) void navigate(paths.study(made.data));
      return made;
    }} />;
}

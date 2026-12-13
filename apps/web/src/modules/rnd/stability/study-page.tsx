import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Flag, Settings2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { Link, useParams } from "react-router";
import { z } from "zod";
import { rndApi } from "@/shared/api/generated/rnd";
import { DropdownButton } from "@/shared/actions";
import { useAccess } from "@/shared/auth/use-access";
import { Tabs, useTabParam } from "@/shared/detail/tabs";
import { formatDate, formatDateTime } from "@/shared/format/dates";
import { InputTypes } from "@/shared/forms/input-types";
import { SearchableFilterSelect } from "@/shared/forms/searchable-filter-select";
import { PageHeader } from "@/shared/navigation/page-header";
import { PrintButton } from "@/shared/print/print-button";
import { PrintPreviewDialog } from "@/shared/print/print-preview-dialog";
import { PrintFacts, PrintHeader } from "@/shared/print/print-sheet";
import { ActionForm, password, passwordNote } from "../components/action-form";
import { Facts, History, Loaded, Panel, Status } from "../components/record";
import { useOpenDialog } from "../components/steps";
import { PrintRows, PrintSigned, RowList, cols, type Col } from "../components/tables";
import { RaiseDeviationDialog } from "../deviations/deviation-dialogs";
import { conditionText } from "../documents/stability";
import { DocumentKind, documentKeys, keys } from "../lib/access";
import { audit, type Pull, type Series, type Study } from "../lib/api";
import { StudyStatus, conditionTypes, stabilityPurposes, studyStatuses, word } from "../lib/labels";
import { paths } from "../lib/paths";
import { amount, limitText, maybeNumber, needed, orNull } from "../lib/values";
import { who } from "../tests/test-columns";
import { pullDefs, usePullActions } from "./pulls";
import { TrendPlot } from "./trend-plot";

const link = "underline underline-offset-2";
const closeSchema = z.object({ finished: z.string().min(1, "Say whether the schedule was finished"), conclusion: needed("Write the conclusion", 4000), shelfLife: maybeNumber.refine((value) => !(value <= 0), "Enter more than zero"), password });
function CloseStudyDialog({ study, onClose }: { study: Study; onClose: () => void }) {
  const [finish] = rndApi.usePostApiV1RndStabilityStudiesByIdCloseMutation();
  const form = useForm<z.infer<typeof closeSchema>>({ resolver: zodResolver(closeSchema), defaultValues: { finished: "", conclusion: "", shelfLife: Number.NaN, password: "" } });
  return <ActionForm require={keys.closeStudy} title={`Close ${study.code ?? "the study"}`} description="Your signature closes the study with its results as they stand." form={form} submitLabel="Sign and close" done="Study closed" onClose={onClose}
    fields={[{ type: InputTypes.RADIO, name: "finished", label: "The schedule was finished", options: [{ value: "yes", label: "Yes" }, { value: "no", label: "No, it ends early" }], className: "md:col-span-2" }, { type: InputTypes.NUMBER, name: "shelfLife", label: "Shelf life concluded, months", min: 1, description: "Leave empty when the study does not support one. Long-term data can be extended by up to 12 months." },
      { type: InputTypes.TEXTAREA, name: "conclusion", label: "Conclusion", required: true, rows: 5, className: "md:col-span-2" }, { type: InputTypes.PASSWORD, name: "password", label: "Password", required: true, description: passwordNote, className: "md:col-span-2" }]}
    run={(values) => finish({ ...audit, id: study.id ?? "", domainEntitiesRndStabilityStudiesCloseRndStabilityStudyRequest: { isComplete: values.finished === "yes", conclusion: values.conclusion, shelfLifeMonths: orNull(values.shelfLife), password: values.password } })} />;
}

const named = (study: Study, key: string | null | undefined) => { const row = study.protocol?.conditions?.find((item) => item.key === key); return row ? `${word(conditionTypes, row.type)}, ${conditionText(row)}` : key ?? ""; };
/** What the trend line says, in words. It supports a decision and never makes one. */
export const trendText = (series: Series): string => !series.trend ? "Needs three numeric results" : `${amount(Number((series.trend.slopePerMonth ?? 0).toPrecision(3))) ?? "0"} ${series.unit ?? ""} a month`.replace("  ", " ") + (series.trend.supportedMonths === null || series.trend.supportedMonths === undefined ? "" : `. Stays within its limit to month ${series.trend.supportedMonths}${series.trend.supportedMonths >= 60 ? " or later" : ""} (95% confidence)`);
const pointText = (series: Series, month: number) => { const point = series.points?.find((item) => item.months === month); return point ? [amount(point.value), point.observation].filter(Boolean).join(": ") + (point.passed === false ? " (outside)" : "") : null; };
const resultDefs = (rows: readonly Series[]): Col<Series>[] => {
  const months = [...new Set(rows.flatMap((row) => (row.points ?? []).map((point) => point.months ?? 0)))].sort((a, b) => a - b);
  return [{ id: "test", header: "Test", text: (row) => row.unit ? `${row.testName ?? ""}, ${row.unit}` : row.testName }, { id: "limit", header: "Limit", text: (row) => limitText(row.lowerLimit, row.upperLimit) ?? "None" }, ...months.map((month): Col<Series> => ({ id: `m${month}`, header: `Month ${month}`, size: 90, text: (row) => pointText(row, month) })),
    { id: "change", header: "Significant change", text: (row) => row.significantChange ? row.significantChangeReason : "No" }];
};

function StudyResults({ study }: { study: Study }) {
  const [picked, setPicked] = useState<string>();
  const key = (row: Series) => `${row.conditionKey ?? ""}/${row.testKey ?? ""}`, series = study.series ?? [], drawable = series.filter((row) => (row.points ?? []).filter((point) => typeof point.value === "number").length > 1);
  const plotted = drawable.find((row) => key(row) === picked) ?? drawable[0];
  return <div className="min-w-0 space-y-5">{study.protocol?.conditions?.map((condition) => { const rows = series.filter((row) => row.conditionKey === condition.key); return <Panel key={condition.key} title={named(study, condition.key)}><RowList label={named(study, condition.key)} rows={rows} columns={cols<Series>(resultDefs(rows))} rowId={key} empty="No results decided by QC yet." /></Panel>; })}
    {plotted ? <Panel title="Trend" aside={<SearchableFilterSelect label="Result shown" all={`${plotted.testName ?? ""}, ${plotted.conditionKey ?? ""}`} options={drawable.map((row) => ({ value: key(row), label: `${row.testName ?? ""}, ${named(study, row.conditionKey)}` }))} value={key(plotted)} onChange={setPicked} />}><p className="text-sm">{trendText(plotted)}</p><TrendPlot series={plotted} /></Panel> : null}
    <p className="text-sm text-muted-foreground">Only results QC has decided are used. Month 0 counts for every condition.</p></div>;
}

function StudyPrint({ study, onClose }: { study: Study; onClose: () => void }) {
  const series = study.series ?? [];
  return <PrintPreviewDialog title={`${study.code ?? ""} stability report`} landscape note={study.status === StudyStatus.active ? "This study is still running." : null} onClose={onClose}>
    <PrintHeader title="Stability study report" reference={study.code} aside={<p>{word(studyStatuses, study.status)}</p>} />
    <PrintFacts facts={[{ label: "Batch", value: study.batchCode }, { label: "Protocol", value: `${study.protocolTitle ?? ""}, version ${study.protocolVersion ?? 1}` }, { label: "Purpose", value: word(stabilityPurposes, study.purpose) }, { label: "Started", value: formatDate(study.startDate) }, { label: "Container and closure", value: study.protocol?.containerClosure }, { label: "Conclusion", value: study.conclusion }, { label: "Shelf life concluded", value: study.concludedShelfLifeMonths ? `${study.concludedShelfLifeMonths} months` : null }, { label: "Closed", value: who(study.closedBy, study.closedAt) }]} />
    <PrintRows title="Pulls" rows={study.pullPoints ?? []} defs={pullDefs} empty="No pulls." />
    {study.protocol?.conditions?.map((condition) => { const rows = series.filter((row) => row.conditionKey === condition.key); return <PrintRows key={condition.key} title={named(study, condition.key)} rows={rows} defs={[...resultDefs(rows), { id: "trend", header: "Trend", text: trendText }]} empty="No results." />; })}
    <PrintSigned signatures={study.signatures} /></PrintPreviewDialog>;
}

const tabs = [{ id: "pulls", label: "Schedule" }, { id: "results", label: "Results" }, { id: "record", label: "Record" }] as const;
function StudyView({ study }: { study: Study }) {
  const access = useAccess(), [tab, selectTab] = useTabParam(tabs, "pulls"), { menu, dialogs } = usePullActions(), { open, show, close } = useOpenDialog<"close" | "deviation">();
  const active = study.status === StudyStatus.active, name = study.code ?? "Stability study", protocol = `${study.protocolTitle ?? ""}, version ${study.protocolVersion ?? 1}`;
  return <section className="page-fill">
    <PageHeader title={name} crumbs={[{ label: "Stability studies", to: paths.studies }, { label: name }]} actions={<><PrintButton preview={(done) => <StudyPrint study={study} onClose={done} />} /><DropdownButton label="Study actions" icon={Settings2} items={[active && { id: "deviation", label: "Raise a deviation", icon: Flag, require: keys.raiseDeviation, onSelect: () => show("deviation") }, active && { id: "close", label: "Close study and sign", icon: Flag, require: keys.closeStudy, onSelect: () => show("close") }]} /></>} />
    <div><Status words={studyStatuses} value={study.status} tone={active ? "default" : "secondary"} /></div>
    {study.warnings?.length ? <ul className="list-disc space-y-1 pl-5 text-sm">{study.warnings.map((warning) => <li key={warning}>{warning}</li>)}</ul> : null}
    <Facts facts={[["Batch", access.allows(keys.viewTrials) ? <Link key="batch" className={link} to={paths.trial(study.rndTrialBatchId)}>{study.batchCode}</Link> : study.batchCode], ["Protocol", access.allows(documentKeys(DocumentKind.stabilityProtocol).view) ? <Link key="protocol" className={link} to={paths.document(study.protocolId)}>{protocol}</Link> : protocol], ["Purpose", word(stabilityPurposes, study.purpose)], ["Started", formatDate(study.startDate)], ["Pulls taken", `${study.pullsTaken ?? 0} of ${study.pullsPlanned ?? 0}`], ["Next pull", formatDate(study.nextPullDue)]]} />
    <Tabs label="Study" tabs={tabs} active={tab} onSelect={selectTab}>
      {tab === "pulls" ? <RowList label="Schedule" rows={study.pullPoints} columns={cols<Pull>(pullDefs, active ? menu : undefined)} rowId={(row) => row.id ?? ""} empty="No pulls are planned." /> : null}{tab === "results" ? <StudyResults study={study} /> : null}
      {tab === "record" ? <div className="space-y-5"><Facts facts={[["Conclusion", study.conclusion], ["Shelf life concluded", study.concludedShelfLifeMonths ? `${study.concludedShelfLifeMonths} months` : null], ["Closed by", who(study.closedBy, study.closedAt)]]} /><History signatures={study.signatures} events={study.events} /></div> : null}
    </Tabs>{dialogs}{open === "close" ? <CloseStudyDialog study={study} onClose={close} /> : null}{open === "deviation" ? <RaiseDeviationDialog projectId={study.rndProjectId ?? ""} subject={{ studyId: study.id }} about={name} onClose={close} /> : null}
  </section>;
}
export function StudyPage() {
  const { id = "" } = useParams();
  return <Loaded query={rndApi.useGetApiV1RndStabilityStudiesByIdQuery({ ...audit, id })} title="Stability study" list={{ label: "Stability studies", to: paths.studies }}>{(study) => <StudyView key={study.id} study={study} />}</Loaded>;
}

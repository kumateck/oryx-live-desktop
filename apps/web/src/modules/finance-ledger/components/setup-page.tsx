import { useMemo, useState } from "react";
import { CircleAlert, CircleCheck, CircleX, Pencil } from "lucide-react";
import { Link } from "react-router";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/shared/skeleton/skeleton";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { useLedgerReadinessQuery } from "../api/ledger-api";
import { currencyName, ledgerAudit, ledgerDate, ledgerKeys, ledgerPath, type LedgerCompany } from "../lib/ledger";
import { checkState, readinessSchema, setupStep, type SetupCheck, type SetupStep } from "../lib/setup";
import { costMethodLabel } from "../lib/stock";
import { LedgerFrame, ProblemNote } from "./ledger-frame";
import { PackDialog } from "./pack-dialog";
import { PeopleDialog } from "./people-dialog";
import { PracticeSection } from "./practice-section";
import { SettingsDialog } from "./settings-dialog";

type OpenStep = Exclude<SetupStep, { do: "open" }>;

const marks = {
  [checkState.ready]: { icon: CircleCheck, label: "Ready", tone: "text-emerald-600 dark:text-emerald-400" },
  [checkState.attention]: { icon: CircleAlert, label: "Needs attention", tone: "text-amber-600 dark:text-amber-400" },
  [checkState.missing]: { icon: CircleX, label: "Missing", tone: "text-destructive" },
};

function StepButton({ company, step, onStep }: { company: LedgerCompany; step: SetupStep; onStep: (step: OpenStep) => void }) {
  return <PermissionGuard require={{ kind: "all", permissions: step.keys }}>
    {step.do === "open" ? <Button asChild size="sm" variant="outline"><Link to={ledgerPath(step.page, company.id)}>{step.label}</Link></Button>
      : <Button size="sm" variant="outline" onClick={() => onStep(step)}>{step.label}</Button>}
  </PermissionGuard>;
}

function CheckRow({ company, check, onStep }: { company: LedgerCompany; check: SetupCheck; onStep: (step: OpenStep) => void }) {
  const { title, step } = setupStep(check);
  const mark = marks[check.state === checkState.ready || check.state === checkState.attention ? check.state : checkState.missing];
  const Icon = mark.icon;
  return <li className="flex items-start gap-3 border-b px-4 py-2.5 last:border-b-0">
    <Icon role="img" aria-label={mark.label} className={`mt-0.5 size-4 shrink-0 ${mark.tone}`} />
    <div className="min-w-0 flex-1"><p className="text-sm font-medium">{title}</p><p className="text-sm text-muted-foreground">{check.detail}</p></div>
    {step && check.state !== checkState.ready ? <StepButton company={company} step={step} onStep={onStep} /> : null}
  </li>;
}

const Detail = ({ label, value }: { label: string; value: string | null }) => <div><dt className="text-xs text-muted-foreground">{label}</dt><dd className="text-sm whitespace-pre-line break-words">{value ?? "Not entered"}</dd></div>;

function SetupContent({ company }: { company: LedgerCompany }) {
  const [step, setStep] = useState<OpenStep | null>(null);
  const query = useLedgerReadinessQuery({ ...ledgerAudit.companies, companyId: company.id }, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? readinessSchema.safeParse(query.currentData) : null, [query.currentData]);
  const readiness = parsed?.success ? parsed.data : null;
  const missing = readiness?.checks.filter((check) => check.state === checkState.missing).length ?? 0;
  const problem = query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The readiness check could not be read." : null;
  const close = () => setStep(null);
  return <div className="grid min-h-0 flex-1 items-start gap-4 overflow-y-auto lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
    <section aria-label="Readiness" className="min-w-0 rounded-lg border bg-card">
      <header className="flex items-center justify-between gap-3 border-b px-4 py-3"><h2 className="font-medium">Readiness</h2>
        {readiness ? <Badge variant={readiness.ready ? "default" : "destructive"}>{readiness.ready ? "Nothing is missing" : `${missing} missing`}</Badge> : null}</header>
      {problem ? <div className="p-4"><ProblemNote message={problem} onRetry={() => void query.refetch()} /></div>
        : readiness ? <ul>{readiness.checks.map((check) => <CheckRow key={check.code} company={company} check={check} onStep={setStep} />)}</ul> : <Skeleton className="m-4 h-72" />}
    </section>
    <div className="min-w-0 space-y-4">
      <section aria-label="Settings" className="rounded-lg border bg-card p-4">
        <header className="mb-3 flex items-center justify-between gap-3"><h2 className="font-medium">Settings</h2>
          <PermissionGuard require={ledgerKeys.editSettings}><Button size="sm" variant="outline" onClick={() => setStep({ do: "settings", label: "", keys: [] })}><Pencil />Edit</Button></PermissionGuard></header>
        <dl className="space-y-2"><Detail label="Legal name" value={company.legalName} /><Detail label="Address" value={company.address} /><Detail label="Tax number" value={company.taxNumber} />
          <Detail label="Invoice currency" value={company.invoiceCurrency ? currencyName(company.invoiceCurrency) : null} /><Detail label="Tax currency" value={company.taxCurrency ? currencyName(company.taxCurrency) : null} />
          <Detail label="Rates usable for" value={`${company.rateMaxAgeDays} ${company.rateMaxAgeDays === 1 ? "day" : "days"}`} />
          <Detail label="What stock is worth" value={`${costMethodLabel(company.stockCostMethod)}${company.stockCostMethodFixed ? " (fixed, because goods have moved)" : ""}`} /></dl>
      </section>
      <PracticeSection company={company} />
      <section aria-label="Choices that cannot change" className="rounded-lg border bg-card p-4">
        <h2 className="font-medium">Choices that cannot change</h2>
        <p className="mb-3 text-sm text-muted-foreground">If one is wrong, create another practice company.</p>
        <dl className="space-y-2"><Detail label="Books kept in" value={currencyName(company.ledgerCurrency)} /><Detail label="First financial year" value={`${ledgerDate(company.firstDate)} to ${ledgerDate(company.lastDate)}`} />
          <Detail label="Kind" value="Practice company" /><Detail label="Accounts" value="An account's number and type, once created" /></dl>
      </section>
    </div>
    {step?.do === "settings" ? <SettingsDialog company={company} onClose={close} /> : null}
    {step?.do === "people" ? <PeopleDialog company={company} onClose={close} /> : null}
    {step?.do === "pack" ? <PackDialog company={company} kind={step.kind} onClose={close} /> : null}
  </div>;
}

/** Everything a company needs before its books are used, with the way to settle each point. */
export function SetupPage() {
  return <LedgerFrame title="Company setup" description="What this company still needs, and the settings it uses. You can stop and come back at any time.">
    {(company) => <SetupContent key={company.id} company={company} />}
  </LedgerFrame>;
}

import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { useAccess } from "@/shared/auth/use-access";
import { DatePicker } from "@/shared/date-pickers/date-picker";
import { useItemChoice } from "../hooks/use-open-items";
import { dateText, localDay, type LedgerCompany } from "../lib/ledger";
import { itemViews, type ItemView, type OpenItem } from "../lib/open-items";
import { AgeingTable } from "./ageing-table";
import { DisputeDialog, WriteOffDialog } from "./dispute-dialogs";
import { ItemHistoryDialog } from "./item-history-dialog";
import { ItemsTable } from "./items-table";
import { LedgerFrame } from "./ledger-frame";
import { MatchDialog } from "./match-dialog";

export type ItemStep = { kind: "match" | "history" | "dispute" | "write-off"; item: OpenItem };

/** Tabs of open items with their ageing, items and matching. The views say whose. */
export function OpenItems({ company, views = itemViews }: { company: LedgerCompany; views?: readonly ItemView[] }) {
  const { has } = useAccess();
  const { choice, change } = useItemChoice(company, views);
  const [step, setStep] = useState<ItemStep | null>(null);
  const close = () => setStep(null);
  return <>
    <div className="flex flex-wrap items-end justify-between gap-3">
      {choice.party ? <Button size="sm" variant="outline" onClick={() => change({ party: null, settledToo: false })}><ArrowLeft />Back to all names</Button>
        : <div role="group" aria-label="Open items of" className="flex flex-wrap gap-1">{views.filter((item) => has(item.key)).map((item) => <Button key={item.view} size="sm" variant={item === choice.view ? "default" : "outline"} aria-pressed={item === choice.view} onClick={() => change({ view: item })}>{item.label}</Button>)}</div>}
      <div className="flex flex-wrap items-end gap-4">
        {choice.party ? <div className="flex h-9 items-center gap-2"><Checkbox id="settled-too" checked={choice.settledToo} onCheckedChange={(checked) => change({ settledToo: checked === true })} /><Label htmlFor="settled-too">Show settled items too</Label></div> : null}
        <div className="w-44 space-y-1 text-sm"><span aria-hidden="true">At the end of</span><DatePicker id="items-as-of" label="At the end of" value={localDay(choice.asOf)} minDate={localDay(company.firstDate)} maxDate={localDay(company.lastDate)} onChange={(day) => { if (day) change({ asOf: dateText(day) }); }} /></div>
      </div>
    </div>
    {choice.party ? <ItemsTable key={choice.party} company={company} choice={choice} party={choice.party} onStep={setStep} /> : <AgeingTable company={company} choice={choice} />}
    {step?.kind === "match" ? <MatchDialog company={company} view={choice.view} item={step.item} onClose={close} /> : null}
    {step?.kind === "dispute" ? <DisputeDialog company={company} item={step.item} onClose={close} /> : null}
    {step?.kind === "write-off" ? <WriteOffDialog company={company} item={step.item} onClose={close} /> : null}
    {step?.kind === "history" ? <ItemHistoryDialog company={company} view={choice.view} item={step.item} onClose={close} /> : null}
  </>;
}

/** Who owes what on any day, from the same posted lines as the trial balance. */
export function OpenItemsPage() {
  return <LedgerFrame title="Open items" description="Bills, invoices, claims and payments that are not settled yet, by how late they are. An amount in brackets is money or a credit not matched yet." keepView>
    {(company) => <OpenItems key={company.id} company={company} />}
  </LedgerFrame>;
}

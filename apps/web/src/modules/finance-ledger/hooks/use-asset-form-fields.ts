import type { WizardField } from "@/shared/forms/form-wizard";
import { rulesOf } from "../lib/asset-rules";
import { InputTypes } from "@/shared/forms/input-types";
import { useAccess } from "@/shared/auth/use-access";
import { settlements, type AssetFormValues } from "../lib/asset-forms";
import { assetKind } from "../lib/assets";
import { currencyName, ledgerKeys, localDay, type LedgerCompany } from "../lib/ledger";
import { billCosts, planFields } from "../lib/plan-fields";
import { useAssetSearches, type AssetChoices } from "./use-asset-options";

type Fields = WizardField<AssetFormValues>[];

/** The questions of the form for a new asset, in groups. Only what the earlier answers call for is asked. */
export function useAssetFormFields({ company, choices, values, takeOn }: { company: LedgerCompany; choices: AssetChoices; values: AssetFormValues; takeOn: boolean }): { title: string; fields: Fields }[] {
  const { has } = useAccess(); const search = useAssetSearches(company); const ledger = currencyName(company.ledgerCurrency); const byEntry = !takeOn && values.settled === "entry";
  const days = { minDate: localDay(company.firstDate), maxDate: localDay(company.lastDate) };
  const classes = choices.classes.filter((item) => !item.closed && rulesOf(item) && item.kind !== assetKind.rightOfUse).map((item) => ({ value: item.id, label: item.name }));
  const what: Fields = [{ type: InputTypes.TEXT, name: "name", label: "Name", required: true, placeholder: "For example, Blister machine" }, { type: InputTypes.SELECT, name: "class", label: "Class", mode: "single", source: "sync", options: classes, required: true, placeholder: "Choose the class" },
    { type: InputTypes.TEXT, name: "number", label: "Number", placeholder: "Empty gives the next one" }, { type: InputTypes.TEXT, name: "serial", label: "Serial number" },
    { type: InputTypes.SELECT, name: "parent", label: "Part of", mode: "single", source: "async", loadOptions: search.assets, placeholder: "Only when it is a part" }, { type: InputTypes.SELECT, name: "equipment", label: "Equipment record", mode: "single", source: "async", loadOptions: search.equipment, placeholder: "Only when ORYX has one" }];
  const reason: Fields = [{ type: InputTypes.TEXT, name: "reason", label: "What it is for", required: true, className: "md:col-span-2" }];
  const depreciated: Fields = [{ type: InputTypes.NUMBER, name: "depreciated", label: `Depreciated before, in ${ledger}`, min: 0 }];
  const cost: Fields = takeOn
    ? [{ type: InputTypes.DATE, name: "date", label: "Taken on", required: true, ...days, description: "Taken on during a month, it is charged from the next month." }, { type: InputTypes.NUMBER, name: "price", label: `What it cost, in ${ledger}`, min: 0, required: true }, ...depreciated, ...reason]
    : [{ type: InputTypes.DATE, name: "date", label: byEntry ? "Day of the entry" : "Day of the bill", required: true, ...days },
      { type: InputTypes.RADIO, name: "settled", label: "How it is paid", options: settlements.filter((item) => item.value !== "entry" || has(ledgerKeys.viewEntries)), required: true, className: "md:col-span-2" }, ...reason];
  if (!takeOn) {
    if (byEntry) cost.push({ type: InputTypes.SELECT, name: "entry", label: "The entry", mode: "single", source: "async", loadOptions: search.entries, required: true, description: "The assets take all of what it put on the asset account." }, ...depreciated);
    else cost.push({ type: InputTypes.SELECT, name: "currency", label: "Currency of the bill", mode: "single", source: "sync", options: choices.currencies, required: true });
    if (values.settled === "owed") cost.push({ type: InputTypes.SELECT, name: "party", label: "Supplier", mode: "single", source: "sync", searchable: true, options: choices.parties, required: true }, { type: InputTypes.DATE, name: "dueDate", label: "Due" });
    if (!byEntry) cost.push({ type: InputTypes.TEXT, name: "document", label: "Bill number" });
    cost.push(...billCosts.slice(0, byEntry ? 6 : 9));
  }
  const life: Fields = [{ type: InputTypes.CHECKBOX, name: "building", label: "Still being built, or not ready for use" }, ...(values.building ? [] : [{ type: InputTypes.DATE, name: "readyOn", label: "Ready for use on", required: true } as const]), ...planFields(values.method, ledger),
    { type: InputTypes.CHECKBOX, name: "factory", label: "Used in production", description: "Its depreciation is overhead, which batches take." }];
  const place: Fields = [{ type: InputTypes.TEXT, name: "location", label: "Place", placeholder: choices.locations[0] ? `For example, ${choices.locations[0]}` : "Where it stands" }, { type: InputTypes.SELECT, name: "department", label: "Department", mode: "single", source: "sync", searchable: true, options: choices.departments },
    { type: InputTypes.TEXT, name: "custodian", label: "Kept by" }, ...(choices.taxClasses.length ? [{ type: InputTypes.SELECT, name: "taxClass", label: "Class in the tax book", mode: "single", source: "sync", options: choices.taxClasses } as const] : []),
    ...(choices.taxClasses.length && !takeOn ? [{ type: InputTypes.NUMBER, name: "taxAmount", label: `Cost for tax${choices.taxCurrency ? `, in ${currencyName(choices.taxCurrency)}` : ""}`, min: 0, description: "Empty takes the approved rate of the day." } as const, { type: InputTypes.CHECKBOX, name: "privateCar", label: "A car that is not a commercial vehicle" } as const] : []),
    { type: InputTypes.TEXTAREA, name: "note", label: "Note", className: "md:col-span-3" }];
  return [{ title: "The asset", fields: what }, { title: "Cost", fields: cost }, { title: "Depreciation", fields: life }, { title: "Place and tax", fields: place }];
}

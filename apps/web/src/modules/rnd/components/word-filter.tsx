import { SearchableFilterSelect } from "@/shared/forms/searchable-filter-select";
import { choices, chosenNumber, type ChoiceNumber } from "../lib/labels";

/** Narrows a list to one of the numbered choices, or shows them all. */
export function WordFilter<W extends readonly string[]>({ label, all, words, value, onChange }: { label: string; all: string; words: W; value: ChoiceNumber<W> | undefined; onChange: (value: ChoiceNumber<W> | undefined) => void }) {
  return <div className="w-52 max-w-full"><SearchableFilterSelect label={label} all={all} options={choices(words)} value={value === undefined ? undefined : String(value)} onChange={(next) => onChange(next === undefined ? undefined : chosenNumber(words, { value: next }))} /></div>;
}

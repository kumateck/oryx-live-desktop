import { specificationReferences } from "@/shared/questions/question-types";

/** A test's reference as it is edited: the pharmacopoeia's code and, when given, the year of its edition. */
export type TestReferenceValue = { source: string; year: string };

const inHouse = "3";
/** An in-house method has no edition, so it takes no year. */
export const takesYear = (source: string) => source !== "" && source !== inHouse;
export const isReferenceYear = (year: string) => /^(19|20)\d{2}$/.test(year);

/** Reads a saved reference: a code ("0") or a name with its year ("BP 2024"). Null when it is neither. */
export function parseTestReference(saved: string | null): TestReferenceValue | null {
  const text = saved?.trim() ?? "";
  const year = /\s(\d{4})$/.exec(text)?.[1] ?? "";
  const name = year ? text.slice(0, -year.length).trim() : text;
  const option = specificationReferences.find((item) => item.value === name || item.label === name);
  if (!option || (year && (!takesYear(option.value) || !isReferenceYear(year)))) return null;
  return { source: option.value, year };
}

/** What is saved: the code alone without a year, or the text printed on certificates ("BP 2024") with one. */
export function formatTestReference({ source, year }: TestReferenceValue): string {
  const option = specificationReferences.find((item) => item.value === source);
  return option && year && takesYear(source) ? `${option.label} ${year}` : source;
}

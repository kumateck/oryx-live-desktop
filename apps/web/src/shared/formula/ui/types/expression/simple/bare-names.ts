/**
 * A simple formula reads a value only for a name written with a leading colon
 * (`:wtbg`). A name typed without it stays as text, so the formula can never
 * be evaluated. These helpers find such names and add the missing colon.
 */
const BARE_NAME = /(^|[^:A-Za-z0-9_.])([A-Za-z_][A-Za-z0-9_]*)/g;
const NUMBER_EXPONENT = /\d(?:\.\d*)?$/;

export const findBareNames = (expression: string): string[] => {
  const found = new Set<string>();
  for (const match of expression.matchAll(BARE_NAME)) {
    const lead = match[1] ?? "";
    const name = match[2] ?? "";
    const start = (match.index ?? 0) + lead.length;
    // 1e5 and 2.5E-3 are numbers, not names.
    if (/^[eE]\d*$/.test(name) && NUMBER_EXPONENT.test(expression.slice(0, start))) continue;
    found.add(name);
  }
  return [...found];
};

export const addMissingColons = (expression: string, names: string[]): string => {
  const wanted = new Set(names);
  return expression.replace(BARE_NAME, (whole, lead: string, name: string) =>
    wanted.has(name) ? `${lead}:${name}` : whole,
  );
};

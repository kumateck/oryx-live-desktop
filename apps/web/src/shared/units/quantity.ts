// Quantities are stored in the smallest unit of their family (mg for mass, ml for volume) and
// shown in the largest unit that keeps the number at 1 or more, as in Oryx Next.

// `names` lets a unit sent by name ("Milligram", as some reports do) be read as its symbol.
interface UnitStep { symbol: string; factor: number; names: readonly string[] }

const mass: readonly UnitStep[] = [
  { symbol: "mg", factor: 1, names: ["milligram", "milligrams"] },
  { symbol: "g", factor: 1_000, names: ["gram", "grams"] },
  { symbol: "kg", factor: 1_000_000, names: ["kilogram", "kilograms"] },
];
const volume: readonly UnitStep[] = [
  { symbol: "ml", factor: 1, names: ["milliliter", "milliliters", "millilitre", "millilitres"] },
  { symbol: "L", factor: 1_000, names: ["liter", "liters", "litre", "litres"] },
];
const families = [mass, volume];

function stepOf(symbol: string | null | undefined): { family: readonly UnitStep[]; step: UnitStep } | null {
  const wanted = symbol?.trim().toLowerCase() ?? "";
  if (!wanted) return null;
  for (const family of families) {
    const step = family.find((item) => item.symbol.toLowerCase() === wanted || item.names.includes(wanted));
    if (step) return { family, step };
  }
  return null;
}

export interface DisplayQuantity { value: number; unit: string; text: string }

// WaterStockMaintenanceService keeps 999,999,999,999,999,999,999,999.99 ml on each
// water shelf. JSON numbers round that to 1e24. Some stock and lot reports only
// carry a quantity and unit, including totals across several shelves.
const waterShelfMl = 1e24;
export function isUnlimitedWaterStock(value: number, unit: string | null | undefined): boolean {
  if (value < waterShelfMl / 1000 || !Number.isFinite(value)) return false;
  const source = stepOf(unit);
  if (unit?.trim() && source?.family !== volume) return false;
  const shelves = clean(value * (source?.step.factor ?? 1) / waterShelfMl);
  return shelves > 0 && Number.isSafeInteger(shelves);
}

/** How many decimals a number produced by the system is shown with, at most. */
export const calculatedDecimals = 4;

/**
 * Where a number came from decides how it is shown:
 * - "entered": typed by a person. Every digit they entered is kept; nothing is rounded away.
 * - "calculated": worked out by the system. Shown to at most four decimals.
 */
export type QuantityOrigin = "entered" | "calculated";

/** Removes binary floating-point noise (0.1 + 0.2) without rounding away real digits. */
function clean(value: number): number {
  return Number(value.toPrecision(12));
}

export function formatQuantityNumber(value: number, origin: QuantityOrigin): string {
  const exact = clean(value);
  if (origin === "entered") return new Intl.NumberFormat("en-US", { maximumFractionDigits: 12 }).format(exact);
  const smallest = 10 ** -calculatedDecimals;
  // A real amount must never be displayed as zero.
  if (exact !== 0 && Math.abs(exact) < smallest) return `${exact < 0 ? "> -" : "< "}${smallest}`;
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: calculatedDecimals }).format(exact);
}

/**
 * `value` is in `baseSymbol`. A unit outside the mass and volume families (pieces, tablets) is
 * shown unchanged. Symbols and names match regardless of case, so "ML", "ml" and "Milliliter" are the same unit.
 * Converting between units only moves the decimal point, so an entered value keeps all its digits.
 */
export function toLargestUnit(value: number | null | undefined, baseSymbol: string | null | undefined, origin: QuantityOrigin = "entered"): DisplayQuantity | null {
  if (value === null || value === undefined || !Number.isFinite(value)) return null;
  const symbol = baseSymbol?.trim() ?? "";
  const found = stepOf(symbol);
  const family = found?.family; const base = found?.step;
  const show = (amount: number, unit: string): DisplayQuantity => {
    if (isUnlimitedWaterStock(value, symbol)) return { value: clean(amount), unit, text: "Unlimited" };
    const number = formatQuantityNumber(amount, origin);
    return { value: clean(amount), unit, text: unit ? `${number} ${unit}` : number };
  };
  if (!family || !base) return show(value, symbol);
  const inSmallest = value * base.factor;
  const best = [...family].reverse().find((step) => Math.abs(inSmallest) >= step.factor) ?? family[0];
  return best ? show(inSmallest / best.factor, best.symbol) : show(value, symbol);
}

function familyOf(symbol: string | null | undefined) {
  return stepOf(symbol)?.family ?? null;
}

/** The units a quantity in `symbol` can be entered in: its whole family (mg, g, kg), or just itself for a counted unit. */
export function relatedUnits(symbol: string | null | undefined): string[] {
  const family = familyOf(symbol);
  return family ? family.map((step) => step.symbol) : symbol?.trim() ? [symbol.trim()] : [];
}

/** A quantity entered in `symbol`, in the smallest unit of its family, which is how quantities are stored. A counted unit is unchanged. */
export function toSmallestUnit(value: number, symbol: string | null | undefined): number {
  const step = stepOf(symbol)?.step;
  return step ? clean(value * step.factor) : value;
}

/** A stored quantity (smallest unit of its family) expressed in `symbol`. A counted unit is unchanged. */
export function fromSmallestUnit(value: number, symbol: string | null | undefined): number {
  const step = stepOf(symbol)?.step;
  return step ? clean(value / step.factor) : value;
}

/** The unit a quantity in `symbol` is stored in: the smallest of its family (kg → mg), or itself for a counted unit. */
export function smallestUnit(symbol: string | null | undefined): string {
  return familyOf(symbol)?.[0]?.symbol ?? symbol?.trim() ?? "";
}

/** Whether a unit is counted (pcs, pack) rather than measured in a family stored in its smallest unit (mg, ml). */
export function isCountedUnit(symbol: string | null | undefined): boolean {
  return Boolean(symbol?.trim()) && familyOf(symbol) === null;
}

/** Whether a unit measures volume (ml, L) as opposed to mass or a count. */
export function isVolumeUnit(symbol: string | null | undefined): boolean {
  return familyOf(symbol) === volume;
}

/**
 * A quantity in one unit expressed in another unit of the same family (2 kg in g is 2,000).
 * Null when the two units cannot be converted into each other: different families, or a counted unit that is not the same one.
 */
export function convertUnit(value: number, from: string | null | undefined, to: string | null | undefined): number | null {
  const source = from?.trim().toLowerCase() ?? "";
  const target = to?.trim().toLowerCase() ?? "";
  if (!source || !target) return null;
  if (source === target) return value;
  const family = familyOf(from);
  if (!family || family !== familyOf(to)) return null;
  return fromSmallestUnit(toSmallestUnit(value, from), to);
}

/**
 * A quantity in one unit expressed in another, crossing between mass and volume with a density in g/mL
 * (750 g of a 1.15 g/mL liquid is 652.17 ml). Null when the units cannot be converted, or a crossing has no density.
 */
export function convertWithDensity(value: number, from: string | null | undefined, to: string | null | undefined, densityGramsPerMilliliter: number | null | undefined): number | null {
  const direct = convertUnit(value, from, to);
  if (direct !== null) return direct;
  const source = familyOf(from);
  const target = familyOf(to);
  if (!source || !target || !densityGramsPerMilliliter || !(densityGramsPerMilliliter > 0)) return null;
  const smallest = toSmallestUnit(value, from);
  // 1 ml at 1 g/mL weighs 1,000 mg.
  if (source === volume && target === mass) return fromSmallestUnit(smallest * densityGramsPerMilliliter * 1_000, to);
  if (source === mass && target === volume) return fromSmallestUnit(smallest / (densityGramsPerMilliliter * 1_000), to);
  return null;
}

import { z } from "zod";
import { formulaPreview } from "@/shared/formula/formula-preview";
import { FormulaType } from "@/shared/questions/question-types";

const objectSchema = z.record(z.string(), z.json());
type Json = z.infer<ReturnType<typeof z.json>>;

const integerSetting = z.union([z.number(), z.string().trim().regex(/^\d+$/).transform(Number)]);
const weightSetting = z.union([z.number(), z.string().trim().min(1).transform(Number)]).pipe(z.number().finite());
const uniformitySchema = z.object({
  mode: z.enum(["capsule", "tablet", "tube"]),
  sampleCount: integerSetting.pipe(z.number().int().min(1).max(1000)),
  decimalPlaces: z.union([z.literal(""), integerSetting.pipe(z.number().int().min(0).max(10))]).nullish().transform((value) => value ?? ""),
  percent: z.boolean().nullish().transform((value) => value ?? false),
  nominal: z.union([z.literal("").transform(() => null), weightSetting]).nullish(),
});

function parseObject(raw: Json | undefined): Record<string, Json> | null {
  try {
    let value = raw;
    for (let depth = 0; depth < 4 && typeof value === "string"; depth += 1) value = z.json().parse(JSON.parse(value));
    const parsed = objectSchema.safeParse(value);
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

function nestedSettings(expression: Json | undefined): Record<string, Json> {
  if (typeof expression === "string" && !/^[{"]/.test(expression.trimStart())) return {};
  const nested = parseObject(expression);
  return nested && (typeof nested.expression === "string" || typeof nested.mode === "string") ? nested : {};
}

/** Preserve the stored calculation contract while unwrapping legacy JSON and settings envelopes. */
export function evaluationSettings(raw: string): { type: FormulaType; settings: string } | null {
  const root = parseObject(raw);
  if (!root) return null;
  const found = [root, ...[root.schema, root.data, root.value, root.settings, root.formula].map(parseObject)]
    .find((candidate) => candidate && (typeof candidate.expression === "string" || typeof candidate.mode === "string"));
  if (!found) return null;
  // An option's expression may contain builder settings, including Uniformity settings without an equation.
  const payload = { ...root, ...found, ...nestedSettings(found.expression) };
  const type = formulaPreview(JSON.stringify({ ...payload, type: root.type ?? root.formulaType ?? found.type ?? found.formulaType ?? payload.type })).type;
  if (type === FormulaType.Uniformity && !uniformitySchema.safeParse(payload).success) return null;
  if (type !== FormulaType.Uniformity && (typeof payload.expression !== "string" || !payload.expression.trim())) return null;
  return { type, settings: JSON.stringify({ ...payload, type }) };
}

export function uniformitySettings(raw: string) {
  const direct = uniformitySchema.safeParse(parseObject(raw));
  if (direct.success) return direct.data;
  const definition = evaluationSettings(raw);
  if (definition?.type !== FormulaType.Uniformity) return null;
  const result = uniformitySchema.safeParse(parseObject(definition.settings));
  return result.success ? result.data : null;
}

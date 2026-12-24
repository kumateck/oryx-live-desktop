import { z } from "zod";
import { ledgerRoot } from "./ledger";

const text = z.string().nullish().transform((value) => value?.trim() || null);
const maybeNumber = z.number().nullish().transform((value) => value ?? null);
export const ruleValuesSchema = z.object({ method: z.number(), lifeMonths: maybeNumber, yearRate: maybeNumber, residualShare: z.number(), factory: z.boolean(), fromNextMonth: z.boolean(), taxClass: text, shortMonths: maybeNumber, lowValue: maybeNumber });
export type RuleValues = z.infer<typeof ruleValuesSchema>;
export const assetRuleSchema = z.object({ id: z.string(), fromDate: z.string(), values: ruleValuesSchema, before: ruleValuesSchema.nullish().transform((value) => value ?? null), reason: text, status: z.number(), createdAt: z.string(), createdById: z.string(), createdBy: text, decidedBy: text, decisionReason: text });
export type AssetRule = z.infer<typeof assetRuleSchema>;
const maybeRule = assetRuleSchema.nullish().transform((value) => value ?? null);
export const ruleSetSchema = z.object({ inUse: maybeRule, next: maybeRule, waiting: maybeRule });
export type RuleSet = z.infer<typeof ruleSetSchema>;

/** What a new asset starts from: the rules of today, or the first ones when they start later. */
export const rulesOf = (item: { rules: RuleSet }): RuleValues | null => item.rules.inUse?.values ?? item.rules.next?.values ?? null;
/** The newest approved rules. A change is asked for on top of these. */
export const newestRule = (set: RuleSet) => set.next ?? set.inUse;
export const classRulesPath = (id: string, company: string) => `${ledgerRoot}/asset-classes/${encodeURIComponent(id)}?company=${encodeURIComponent(company)}`;

export type RuleRows = readonly (readonly [string, string])[];
/** What one change does, line by line: only what differs from the rules before it. */
export const ruleChanges = (rule: AssetRule, rows: (values: RuleValues) => RuleRows, usual: RuleValues | null) => {
  const before = rule.before ?? usual; const old = new Map(before ? rows(before) : []);
  return rows(rule.values).filter(([name, value]) => old.get(name) !== value).map(([name, value]) => ({ name, value, before: old.get(name) ?? null }));
};

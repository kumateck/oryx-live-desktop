import { z } from "zod";
import { chosen, type LedgerCompany } from "./ledger";

// The server describes every setting (its name, what it does and the values it takes), so a new one shows here without a change.
const text = z.string().nullish().transform((value) => value?.trim() || null);
const maybeNumber = z.number().nullish().transform((value) => value ?? null);
/** The numbers are the server's. */
export const settingKind = { switch: 0, choice: 1, number: 2 } as const;
const setting = z.object({ key: z.string(), group: z.string(), name: z.string(), explanation: text, kind: z.number(), value: z.string(), default: z.string(),
  choices: z.object({ value: z.string(), name: z.string() }).array(), lowest: maybeNumber, highest: maybeNumber, unit: text, changeWaits: z.boolean() });
export type LedgerSetting = z.infer<typeof setting>;
const closeTask = z.object({ id: z.string(), name: z.string(), detail: z.string(), signerId: text, signer: text, changeWaits: z.boolean() });
export type OwnCloseTask = z.infer<typeof closeTask>;
const change = z.object({ id: z.string(), key: z.string(), name: z.string(), oldValue: text, value: z.string(), reason: z.string(), status: z.number(), createdById: z.string(), createdBy: text, createdAt: z.string(), decidedBy: text, decidedAt: text, decisionReason: text });
export type SettingChange = z.infer<typeof change>;
const person = z.object({ id: z.string(), name: z.string() });
export type SettingPerson = z.infer<typeof person>;
export const settingsSchema = z.object({ settings: setting.array(), closeTasks: closeTask.array(), people: person.array(), changes: change.array() });
export type LedgerSettings = z.infer<typeof settingsSchema>;

export function settingWords(item: LedgerSetting, value: string): string {
  if (item.kind === settingKind.switch) return value === "on" ? "On" : "Off";
  return item.kind === settingKind.choice ? item.choices.find((choice) => choice.value === value)?.name ?? value : item.unit ? `${value} ${item.unit}` : value;
}
/** Groups in the order the server gives them. */
export const settingGroups = (settings: readonly LedgerSetting[]) => [...new Set(settings.map((item) => item.group))].map((name) => ({ name, settings: settings.filter((item) => item.group === name) }));
export const settingOptions = (item: LedgerSetting) => item.kind === settingKind.switch ? [{ value: "on", label: "On" }, { value: "off", label: "Off" }] : item.choices.map((choice) => ({ value: choice.value, label: choice.name }));

const reason = z.string().trim().min(1, "Say why").max(500, "Keep this within 500 characters");
const option = z.object({ value: z.string(), label: z.string() });
export const choiceFormSchema = z.object({ value: chosen("Choose a value"), reason });
export type ChoiceFormValues = z.infer<typeof choiceFormSchema>;
export const numberFormSchema = (item: LedgerSetting) => {
  const [lowest, highest] = [item.lowest ?? 0, item.highest ?? 2_147_483_647];
  return z.object({ value: z.number({ error: "Enter a whole number" }).int("Enter a whole number").min(lowest, `At least ${lowest}`).max(highest, `At most ${highest}`), reason });
};
export type NumberFormValues = z.infer<ReturnType<typeof numberFormSchema>>;
export const closeTaskFormSchema = z.object({ name: z.string().trim().min(1, "Name the task").max(150, "Keep this within 150 characters"), detail: z.string().trim().min(1, "Say what to do").max(500, "Keep this within 500 characters"), signer: option.nullable(), reason });
export type CloseTaskFormValues = z.infer<typeof closeTaskFormSchema>;
export interface SettingsProps { company: LedgerCompany; settings: LedgerSettings }

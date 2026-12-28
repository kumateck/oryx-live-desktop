import { expect, it } from "vitest";
import { procedureStepFormSchema } from "./procedure-schema";

const party = (id: string, action: string) => ({ kind: "user" as const, who: { value: id, label: id }, action: { value: action, label: action }, ard: action === "7" ? { value: "ard", label: "ARD" } : null });
const messages = (isCritical: boolean, ...actions: string[]) => {
  const result = procedureStepFormSchema.safeParse({ operation: { value: "o1", label: "Mixing" }, workCenters: [{ value: "w1", label: "Line 1" }], isCritical,
    parties: actions.map((action, index) => party(`u${index}`, action)) });
  return result.success ? [] : result.error.issues.map((issue) => issue.path.join("."));
};

it("takes a raw material reconciliation on a critical step, beside actions that leave the step open", () => {
  expect(messages(true, "8", "8")).toEqual([]);
  expect(messages(true, "8", "2", "3", "6")).toEqual([]);
});

it("refuses it on an automated step and beside an instruction that finishes the step", () => {
  expect(messages(false, "8")).toEqual(["isCritical"]);
  for (const action of ["0", "1", "4", "5", "7"]) expect(messages(true, "8", action)).toEqual(["parties"]);
});

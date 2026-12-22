import { expect, it } from "vitest";
import type { ProcedureParty, ProcedureStep } from "./procedure";
import { atrItems, atrProblem, atrState, removalDropsStep, stepsForProduct } from "./procedure-atr";

const party = (who: string, action: string, ard?: string): ProcedureParty => ({ kind: "role", who: { value: who, label: who }, action: { value: action, label: action }, ard: ard ? { value: ard, label: "STP-SRC" } : null });
const step = (key: string, parties: ProcedureParty[]): ProcedureStep => ({ key, operation: { value: key, label: key }, workCenters: [], estimatedTime: "", isCritical: true, parties });
const steps = [step("bulk", [party("Analyst", "7", "src-bulk"), party("QC head", "7", "src-bulk"), party("Store", "1")]), step("finished", [party("Analyst", "7", "src-finished")]), step("pack", [party("Packer", "4")])];
const ready = { sourceArdId: "src-bulk", status: 0, stage: 1, analysisType: 0, ardId: "own-bulk", stpNumber: "STP-DST" } as const;
const missing = { sourceArdId: "src-finished", status: 1, stage: 2, analysisType: 0 } as const;
const none: ReadonlySet<string> = new Set();

it("groups the people of one ATR at one step", () => {
  expect(atrItems(steps)).toEqual([{ key: "bulk:src-bulk", operation: "bulk", ardId: "src-bulk", people: ["Analyst", "QC head"] },
    { key: "finished:src-finished", operation: "finished", ardId: "src-finished", people: ["Analyst"] }]);
});
it("links the receiving product's own ATR for the same people and leaves other instructions alone", () => {
  const saved = stepsForProduct(steps, [ready, { ...missing, status: 0, ardId: "own-finished", stpNumber: "STP-DST" }], none);
  expect(saved?.map((item) => item.parties.map((person) => [person.who.value, person.ard?.value ?? null]))).toEqual([
    [["Analyst", "own-bulk"], ["QC head", "own-bulk"], ["Store", null]], [["Analyst", "own-finished"]], [["Packer", null]]]);
});
it("blocks the copy while any one ATR is undecided, and leaves out a critical step nobody could complete once it is removed", () => {
  expect(stepsForProduct(steps, [ready, missing], none)).toBeNull();
  const saved = stepsForProduct(steps, [ready, missing], new Set(["finished:src-finished"]));
  expect(saved?.map((item) => item.key)).toEqual(["bulk", "pack"]);
  expect(removalDropsStep(steps, none, "finished:src-finished")).toBe(true);
  expect(removalDropsStep(steps, none, "bulk:src-bulk")).toBe(false);
});
it("blocks when nothing would be left, when the source has no ATR selected and when the server gave no answer", () => {
  expect(stepsForProduct([steps[1]!], [missing], new Set(["finished:src-finished"]))).toBeNull();
  expect(stepsForProduct([step("bulk", [party("Analyst", "7")])], [], none)).toBeNull();
  expect(stepsForProduct([steps[0]!], [], none)).toBeNull();
});
it("says what is missing for which product", () => {
  const item = atrItems(steps)[1]!;
  const state = atrState(item, [missing]);
  expect(state.kind === "ready" ? "" : atrProblem(state, "DST · Target")).toBe("DST · Target has no Finished chemical ATR.");
  const twice = atrState(item, [{ ...missing, status: 2 }]);
  expect(twice.kind === "ready" ? "" : atrProblem(twice, "Target")).toContain("more than one Finished chemical ATR");
});

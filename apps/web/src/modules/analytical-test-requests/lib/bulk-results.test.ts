import { expect, it } from "vitest";
import { formSchema } from "@/shared/form-response/form-model";
import type { StoredAnswers } from "@/shared/form-response/use-answer-form";
import { bulkAnswers } from "./bulk-results";

const formula = (expression: string) => [{ name: JSON.stringify({ type: 0, expression }) }];
const form = (id: string, sections: object[]) => formSchema.parse({ id, sections });
const field = (id: string, questionId: string, type: number, label: string, options: { name: string }[] = []) => ({ id, question: { id: questionId, type, label, options } });
const saved = (values: Record<string, string>): StoredAnswers => new Map(Object.entries(values).map(([id, value]) => [id, { value, responseId: "bulk" }]));

const bulk = form("bulk", [
  { id: "b1", name: "<p>Assay</p>", fields: [field("b-assay", "q-assay", 10, "Assay", formula(":a"))] },
  { id: "b2", name: "Dissolution", fields: [field("b-diss", "q-diss", 10, "Dissolution", formula(":old"))] },
  { id: "b3", name: "Description", fields: [field("b-desc", "q-desc", 4, "Description", [{ name: "Complies" }])] },
  { id: "b4", name: "E. coli", analysisType: 1, fields: [field("b-coli", "q-coli", 0, "Result")] },
  { id: "b5", name: "pH", fields: [field("b-ph", "q-ph", 0, "pH")] },
]);
const finished = form("finished", [
  { id: "f1", name: "Assay", fields: [field("f-assay", "q-assay", 10, "Assay", formula(":a"))] },
  { id: "f2", name: "Dissolution", fields: [field("f-diss", "q-diss", 10, "Dissolution", formula(":new"))] },
  { id: "f3", name: "Description", fields: [field("f-desc", "q-desc", 4, "Description", [{ name: "Complies" }])] },
  { id: "f4", name: "E. coli", analysisType: 1, fields: [field("f-coli", "q-coli", 0, "Result")] },
  { id: "f5", name: "pH", fields: [field("f-ph", "q-ph", 0, "pH"), field("f-vol", "q-vol", 0, "Volume")] },
]);
const stored = saved({ "b-assay": '{"a":"1"}', "b-diss": '{"old":"2"}', "b-desc": "Complies", "b-coli": "Absent", "b-ph": "5.1" });
const all = new Set(["f-assay", "f-diss", "f-desc", "f-coli", "f-ph", "f-vol"]);

it("loads the same inputs for the chemical questions on both worksheets", () => {
  const { load, skipped } = bulkAnswers(bulk, stored, finished, all);
  expect(load.map(({ fieldId, value }) => [fieldId, value])).toEqual([["f-assay", '{"a":"1"}'], ["f-desc", "Complies"], ["f-ph", "5.1"]]);
  expect(skipped.map(({ fieldId, reason }) => [fieldId, reason])).toEqual([["f-diss", "The bulk worksheet used a different formula."], ["f-vol", "This question is not on the bulk worksheet."]]);
});

it("loads only the questions assigned to the analyst", () => {
  expect(bulkAnswers(bulk, stored, finished, new Set(["f-ph"])).load.map((answer) => answer.fieldId)).toEqual(["f-ph"]);
});

it("does not guess when a question appears more than once", () => {
  const twice = form("bulk", [{ id: "1", name: "A", fields: [field("x1", "q-ph", 0, "pH")] }, { id: "2", name: "B", fields: [field("x2", "q-ph", 0, "pH")] }]);
  expect(bulkAnswers(twice, saved({ x1: "1", x2: "2" }), finished, new Set(["f-ph"])).load).toEqual([]);
});

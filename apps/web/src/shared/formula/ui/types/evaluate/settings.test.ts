import { expect, it } from "vitest";
import { evaluationSettings, uniformitySettings } from "./settings";

it("preserves legacy formula metadata across nested JSON and settings envelopes", () => {
  const payload = { type: 3, expression: ":W2 - :W1", manualVarLabels: { W2: "Before drying" }, inputDecimalPlaces: 12 };
  for (const raw of [JSON.stringify(payload), JSON.stringify(JSON.stringify(payload)), JSON.stringify({ type: 3, settings: payload })]) {
    const parsed = evaluationSettings(raw);
    expect(parsed?.type).toBe(3);
    expect(JSON.parse(parsed?.settings ?? "{}")).toMatchObject(payload);
  }
});

it("reads numeric text and auto precision from older uniformity options", () => {
  expect(uniformitySettings('{"type":2,"mode":"tube","sampleCount":" 10 ","nominal":"62.25","decimalPlaces":"","percent":false}'))
    .toEqual({ mode: "tube", sampleCount: 10, nominal: 62.25, decimalPlaces: "", percent: false });
});

it("rejects missing and unreadable definitions instead of rendering an empty evaluator", () => {
  for (const raw of ["", "broken", "null", "{}", '{"type":3,"expression":""}', '{"type":2,"expression":"{}"}',
    '{"type":2,"mode":"capsule","sampleCount":0}', '{"type":2,"mode":"unknown","sampleCount":20}']) expect(evaluationSettings(raw)).toBeNull();
  expect(evaluationSettings('{"type":2,"mode":"tablet","sampleCount":20}')?.type).toBe(2);
});

it.each(["capsule", "tablet", "tube"])("loads %s settings from saved question options and legacy envelopes", (mode) => {
  const settings = { mode, sampleCount: 10, nominal: 622.5, decimalPlaces: 4, percent: true };
  const option = { type: 2, expression: JSON.stringify(settings), variableScopes: {} };
  for (const raw of [settings, option, JSON.stringify(option), { type: 2, settings }, { data: { ...option, expression: JSON.stringify(JSON.stringify(settings)) } }]) {
    const result = evaluationSettings(JSON.stringify(raw));
    expect(result?.type).toBe(2);
    expect(JSON.parse(result?.settings ?? "{}")).toMatchObject(settings);
  }
});

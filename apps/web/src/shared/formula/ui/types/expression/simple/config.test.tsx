// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { SimpleConfig } from "./config";

afterEach(cleanup);

it("opens an older flat Simple option with its expression", () => {
  const flat = JSON.stringify({ expression: "(:wtbg-:wtag)/:wtbg", decimalPlaces: 2, percent: true, type: 0, variables: { wtbg: { value: "", label: "Before" }, wtag: { value: "", label: "After" } }, constants: {} });
  render(<SimpleConfig value={flat} onChange={vi.fn()} />);
  const values = screen.getAllByRole("textbox").map((box) => (box as HTMLTextAreaElement).value);
  expect(values).toContain("(:wtbg-:wtag)/:wtbg");
});

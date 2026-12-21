// @vitest-environment jsdom
import { useState } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it } from "vitest";
import { LabelTextField, insertDegrees } from "./label-text-field";

afterEach(cleanup);

function Field() {
  const [value, setValue] = useState("");
  return <LabelTextField value={value} onChange={setValue} />;
}

it("adds °C after a typed temperature and lets typing continue", async () => {
  const user = userEvent.setup();
  render(<Field />);
  await user.type(screen.getByLabelText("Label text"), "Incubate at 35");
  await user.click(screen.getByRole("button", { name: "Insert °C" }));
  await new Promise((resolve) => requestAnimationFrame(resolve));
  await user.keyboard(" for 5 days");
  expect(screen.getByLabelText<HTMLInputElement>("Label text").value).toBe("Incubate at 35 °C for 5 days");
});

it("inserts in the middle, replaces a selection and adds no space where there is no number", () => {
  expect(insertDegrees("30 to 35", 2, 2)).toEqual({ text: "30 °C to 35", cursor: 5 });
  expect(insertDegrees("35 degrees", 3, 10)).toEqual({ text: "35 °C", cursor: 5 });
  expect(insertDegrees("", 0, 0)).toEqual({ text: "°C", cursor: 2 });
});

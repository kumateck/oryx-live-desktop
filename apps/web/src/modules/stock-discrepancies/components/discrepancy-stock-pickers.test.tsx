// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useForm, useWatch } from "react-hook-form";
import { afterEach, expect, it } from "vitest";
import { shelfSchema, type StockCountValues } from "../schemas/discrepancy";
import { DiscrepancyStockPickers } from "./discrepancy-stock-pickers";

afterEach(cleanup);
HTMLElement.prototype.scrollIntoView = () => {};
const shelves = shelfSchema.array().parse([
  { id: "stock-1", quantity: 25, uoM: { symbol: "kg" }, warehouseLocationShelf: { name: "G/01/A" },
    materialBatch: { id: "batch-1", batchNumber: "R-03310240", arNumber: "QCD/RM/25/024", material: { id: "m1", code: "RMO004", name: "Orange Flavour Powder" } } },
  { id: "stock-2", quantity: 12, uoM: { symbol: "kg" }, warehouseLocationShelf: { name: "G/01/B" },
    materialBatch: { id: "batch-1", batchNumber: "R-03310240", arNumber: "QCD/RM/25/024", material: { id: "m1", code: "RMO004", name: "Orange Flavour Powder" } } },
  { id: "stock-3", quantity: 18, warehouseLocationShelf: { name: "B/01" },
    materialBatch: { id: "batch-2", batchNumber: "VAN-1", material: { id: "m2", code: "RMV006", name: "Vanilla Powder" } } },
]);

function Pickers() {
  const form = useForm<StockCountValues>({ defaultValues: { material: null, batch: null, shelf: null, count: Number.NaN, reason: "0", notes: "" } });
  const [material, batch, shelf] = useWatch({ control: form.control, name: ["material", "batch", "shelf"] });
  return <><DiscrepancyStockPickers form={form} shelves={shelves} materialId={material?.value} batchId={batch?.value} />
    <output>{shelf?.value ?? "No shelf selected"}</output></>;
}

it("searches materials, batches and shelves separately and clears downstream choices when the material changes", async () => {
  const user = userEvent.setup();
  render(<Pickers />);
  const box = (name: string) => screen.getByRole("combobox", { name });
  expect(box("Batch").hasAttribute("disabled")).toBe(true);
  expect(box("Shelf").hasAttribute("disabled")).toBe(true);
  await user.click(box("Material"));
  await user.type(box("Search Material"), "rmo004");
  await user.click(screen.getByRole("option", { name: /Orange Flavour Powder/ }));
  await user.click(box("Batch"));
  await user.type(box("Search Batch"), "rm/25/024");
  expect(screen.getAllByRole("option")).toHaveLength(1);
  await user.click(screen.getByRole("option", { name: /R-03310240/ }));
  await user.click(box("Shelf"));
  await user.type(box("Search Shelf"), "01/b");
  expect(screen.getAllByRole("option")).toHaveLength(1);
  await user.click(screen.getByRole("option", { name: /G\/01\/B/ }));
  expect(screen.getByText("stock-2")).toBeTruthy();
  await user.click(box("Material"));
  await user.click(screen.getByRole("option", { name: /Vanilla Powder/ }));
  await waitFor(() => expect(box("Shelf").hasAttribute("disabled")).toBe(true));
  expect(screen.getByText("No shelf selected")).toBeTruthy();
});

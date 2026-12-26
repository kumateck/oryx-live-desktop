// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, expect, it } from "vitest";
import { ApiProvider } from "@/shared/api/api-provider";
import { SessionProvider } from "@/shared/auth/session-provider";
import { forgetSession, rememberSession, stubBackend } from "@/test/backend";
import { chooseAction } from "@/test/menu";
import { BomSection } from "./bom-section";

HTMLElement.prototype.hasPointerCapture = () => false;
HTMLElement.prototype.setPointerCapture = () => {};
HTMLElement.prototype.releasePointerCapture = () => {};
HTMLElement.prototype.scrollIntoView = () => {};

afterEach(() => { cleanup(); forgetSession(); });
const id = "658da105-a506-44a9-8ff5-8d005a54f294";
const name = "Gelatin Capsule Shells - Zinvite";

function open({ symbol = "piece", quantity = 500_000, unitResponse, failSave = false, densityResponse, savedSymbol, substitute }: {
  symbol?: string; quantity?: number; unitResponse?: () => Response; failSave?: boolean; densityResponse?: (page: number) => Response | Promise<Response>;
  savedSymbol?: string; substitute?: { symbol: string; savedSymbol: string; quantity: number };
} = {}) {
  const backend = stubBackend({ permissions: ["CanEditProductionProductInfo", "CanAddProductionProductBom", "CanEditProductionProductBom", "CanDeleteProductionProductBom", "CanArchiveProductionProductBom", "CanAddProductionProductPackingMaterials", "CanEditProductionProductPackingMaterials", "CanDeleteProductionProductPackingMaterials", "CanAddProductionProductPackingStyles", "CanEditProductionProductPackingStyles", "CanDeleteProductionProductPackingStyles", "CanEditProductionProductPackingOrder", "CanAddProductionProductProcedure", "CanEditProductionProductProcedure", "CanDeleteProductionProductProcedure"] });
  rememberSession();
  const writes: { path: string; body: string }[] = [];
  const reads: string[] = [];
  const unit = { id: `linked-${symbol}`, symbol };
  const session = backend.fetcher.getMockImplementation();
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    const url = new URL(input.url);
    const path = url.pathname;
    if (path.startsWith("/api/v1/material/")) {
      expect(url.searchParams.get("productId")).toBe(id);
      expect(url.searchParams.get("context")).not.toBe("qa");
    }
    if (input.method === "GET") reads.push(path);
    else writes.push({ path, body: await input.clone().text() });
    if (path === `/api/v1/product/${id}/bom`) return Response.json({ version: 2, isActive: true, billOfMaterial: { items: [
      { id: "line-shells", order: 1, baseQuantity: quantity, useDensityConversion: Boolean(densityResponse), baseUoM: { id: `saved-${savedSymbol ?? symbol}`, symbol: savedSymbol ?? (densityResponse ? "mg" : symbol) },
        material: { id: "shells", name, code: "RMG033" }, substitutes: substitute ? [{ substituteMaterial: { id: "sub", name: "Alternate material" },
          baseQuantity: substitute.quantity, baseUoM: { id: `saved-${substitute.savedSymbol}`, symbol: substitute.savedSymbol } }] : [] },
    ] } });
    if (path === "/api/v1/material/shells/uom") return unitResponse ? unitResponse() : Response.json(unit);
    if (path === "/api/v1/material/sub/uom" && substitute) return Response.json({ id: `linked-${substitute.symbol}`, symbol: substitute.symbol });
    if (path === "/api/v1/material/department" && densityResponse) return densityResponse(Number(new URL(input.url).searchParams.get("page") ?? 1));
    if (path === "/api/v1/material/department") return Response.json({ data: [
      { material: { id: "shells", name, code: "RMG033" }, uoM: unit },
      { material: { id: "liquid", name: "Liquid", code: "RM-L" }, uoM: { id: "linked-ml", symbol: "ml" } },
    ], pageIndex: 1, pageCount: 1 });
    if (path === "/api/v1/material/liquid/uom") return Response.json({ id: "linked-ml", symbol: "ml" });
    if (path === "/api/v1/bom") return failSave ? Response.json({ errors: [{ description: "BOM could not be saved." }] }, { status: 409 }) : Response.json("ok");
    return new Response(null, { status: 404 });
  });
  const router = createMemoryRouter([{ path: "/production/products/:id/edit/bom", element: <BomSection productId={id} compositionSize={1} batchSize={2} /> }],
    { initialEntries: [`/production/products/${id}/edit/bom`] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return { writes, reads };
}

async function edit(symbol: string) {
  await chooseAction(`Actions for ${name}`, "Edit");
  const dialog = await screen.findByRole("dialog");
  await within(dialog).findByRole("spinbutton", { name: `Unit quantity (${symbol})` });
  return dialog;
}

async function selectUnit(symbol: string) {
  const user = userEvent.setup();
  await user.click(screen.getByRole("combobox", { name: "Enter quantities in" }));
  await user.click(await screen.findByRole("option", { name: symbol }));
}

async function updateAndSave(dialog: HTMLElement) {
  fireEvent.click(within(dialog).getByRole("button", { name: "Update material" }));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  fireEvent.click(screen.getByRole("button", { name: "Save bill of materials" }));
}

it("keeps a counted material in its linked piece unit in the table, edit and save", async () => {
  const { writes, reads } = open();
  expect(await screen.findByText("500,000 piece")).toBeTruthy();
  expect(screen.getByText("1,000,000 piece")).toBeTruthy();
  expect(screen.queryByText("500 g")).toBeNull();
  expect(reads.filter((path) => path.endsWith("/uom"))).toHaveLength(0);
  const dialog = await edit("piece");
  expect(within(dialog).queryByRole("combobox", { name: "Enter quantities in" })).toBeNull();
  expect(within(dialog).getByRole("spinbutton", { name: "Unit quantity (piece)" })).toHaveProperty("value", "500000");
  await updateAndSave(dialog);
  await waitFor(() => expect(writes).toHaveLength(1));
  expect(JSON.parse(writes[0]?.body ?? "{}").items[0]).toMatchObject({ materialId: "shells", baseUoMId: "linked-piece", baseQuantity: 500_000, prescribedQuantity: 1_000_000 });
});

it.each([
  ["mg", "kg", "2.3456789", 2_345_678.9],
  ["ml", "L", "2.3456789", 2345.6789],
  ["ML", "L", "2.3456789", 2345.6789],
  ["g", "kg", "2.3456789", 2345.6789],
  ["kg", "g", "2345.6789", 2.3456789],
  ["L", "ml", "2345.6789", 2.3456789],
] as const)("converts %s entry through %s and saves the linked quantity without losing entered digits", async (symbol, entry, value, expected) => {
  const { writes } = open({ symbol, quantity: 1500 });
  const linkedSymbol = symbol.toLowerCase() === "l" ? "L" : symbol.toLowerCase();
  const dialog = await edit(linkedSymbol);
  await selectUnit(entry);
  fireEvent.change(within(dialog).getByRole("spinbutton", { name: `Unit quantity (${entry})` }), { target: { value } });
  await selectUnit(linkedSymbol);
  expect(within(dialog).getByRole("spinbutton", { name: `Unit quantity (${linkedSymbol})` })).toHaveProperty("value", String(expected));
  await updateAndSave(dialog);
  await waitFor(() => expect(writes).toHaveLength(1));
  expect(JSON.parse(writes[0]?.body ?? "{}").items[0]).toMatchObject({ baseUoMId: `linked-${symbol}`, baseQuantity: expected, prescribedQuantity: expected * 2 });
});

it("preloads a newly selected material's linkage and uses the same unit controls", async () => {
  const { writes, reads } = open();
  const user = userEvent.setup();
  await screen.findByText(name);
  fireEvent.click(await screen.findByRole("button", { name: "Add material" }));
  await user.click(await within(await screen.findByRole("dialog")).findByRole("combobox", { name: "Material" }));
  await user.click(await screen.findByRole("option", { name: /Liquid/ }));
  const dialog = screen.getByRole("dialog");
  await within(dialog).findByRole("spinbutton", { name: "Unit quantity (ml)" });
  await selectUnit("L");
  fireEvent.change(within(dialog).getByRole("spinbutton", { name: "Unit quantity (L)" }), { target: { value: "1.25" } });
  expect(reads).not.toContain("/api/v1/material/liquid/uom");
  fireEvent.click(within(dialog).getByRole("button", { name: "Add material" }));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  fireEvent.click(screen.getByRole("button", { name: "Save bill of materials" }));
  await waitFor(() => expect(writes).toHaveLength(1));
  expect(JSON.parse(writes[0]?.body ?? "{}").items[1]).toMatchObject({ materialId: "liquid", baseUoMId: "linked-ml", baseQuantity: 1250, prescribedQuantity: 2500 });
});

it("blocks missing linkage units and recovers from a failed lookup without writing", async () => {
  let healthy = false;
  const { writes } = open({ unitResponse: () => healthy ? Response.json({ id: "linked-piece", symbol: "piece" }) : new Response(null, { status: 503 }) });
  await chooseAction(`Actions for ${name}`, "Edit");
  const dialog = await screen.findByRole("dialog");
  expect(await within(dialog).findByText("The material unit could not be loaded.")).toBeTruthy();
  expect(within(dialog).queryByRole("spinbutton")).toBeNull();
  expect(within(dialog).getByRole("button", { name: "Update material" }).hasAttribute("disabled")).toBe(true);
  healthy = true;
  fireEvent.click(within(dialog).getByRole("button", { name: "Retry unit" }));
  expect(await within(dialog).findByRole("spinbutton", { name: "Unit quantity (piece)" })).toHaveProperty("value", "500000");
  expect(writes).toEqual([]);
});

it("keeps converted draft quantities when saving fails", async () => {
  open({ symbol: "mg", quantity: 1000, failSave: true });
  const dialog = await edit("mg");
  await selectUnit("g");
  fireEvent.change(within(dialog).getByRole("spinbutton", { name: "Unit quantity (g)" }), { target: { value: "2.5" } });
  await updateAndSave(dialog);
  expect(await screen.findByText("BOM could not be saved.")).toBeTruthy();
  expect(within(await edit("mg")).getByRole("spinbutton", { name: "Unit quantity (mg)" })).toHaveProperty("value", "2500");
});

it("refuses to reinterpret an edited quantity if the linkage changes before save", async () => {
  let changed = false;
  const { writes } = open({ unitResponse: () => Response.json(changed ? { id: "other-mg", symbol: "mg" } : { id: "linked-piece", symbol: "piece" }) });
  const dialog = await edit("piece");
  changed = true;
  await updateAndSave(dialog);
  expect(await screen.findByText(/A department-linked unit changed/)).toBeTruthy();
  expect(writes).toEqual([]);
});

it("loads and retries verified density when editing a persisted conversion", async () => {
  let recover = false;
  const { writes } = open({ symbol: "ml", densityResponse: () => recover
    ? Response.json({ data: [{ material: { id: "shells", name, code: "RMG033" },
      uoM: { id: "linked-ml", symbol: "ml" }, density: 1.5, densityUoM: { id: "density", symbol: "g/mL" } }] })
    : new Response(null, { status: 503 }) });
  const dialog = await edit("mg");
  const update = within(dialog).getByRole("button", { name: "Update material" });
  expect(await within(dialog).findByText("The material density could not be loaded.")).toBeTruthy();
  expect(update).toHaveProperty("disabled", true);
  recover = true;
  fireEvent.click(within(dialog).getByRole("button", { name: "Retry density" }));
  expect(await within(dialog).findByText("1.5 g/mL")).toBeTruthy();
  expect(within(dialog).getByText("1 kg → 666.6667 ml")).toBeTruthy();
  await updateAndSave(dialog);
  await waitFor(() => expect(writes).toHaveLength(1));
  expect(JSON.parse(writes[0]?.body ?? "{}").items[0]).toMatchObject({
    useDensityConversion: true, baseUoMId: null, baseQuantity: 500_000, prescribedQuantity: 1_000_000,
  });
});

it("requires a saved mass quantity to be reviewed before using a liquid department unit", async () => {
  const { writes } = open({ symbol: "ml", savedSymbol: "mg", quantity: 75000 });
  expect(await screen.findByText("75 g")).toBeTruthy();
  const dialog = await edit("ml");
  expect(within(dialog).getByRole("spinbutton", { name: "Unit quantity (ml)" })).toHaveProperty("value", "");
  fireEvent.click(within(dialog).getByRole("button", { name: "Update material" }));
  expect(writes).toHaveLength(0);
  fireEvent.change(within(dialog).getByRole("spinbutton", { name: "Unit quantity (ml)" }), { target: { value: "37500" } });
  await updateAndSave(dialog);
  await waitFor(() => expect(writes).toHaveLength(1));
  expect(JSON.parse(writes[0]?.body ?? "{}").items[0]).toMatchObject({ baseUoMId: "linked-ml", baseQuantity: 37500, prescribedQuantity: 75000 });
});

it("loads the substitute's own linked unit, converts its saved quantity, and saves both independent quantities", async () => {
  const { writes, reads } = open({ symbol: "ml", quantity: 500, substitute: { symbol: "g", savedSymbol: "mg", quantity: 2000 } });
  const dialog = await edit("ml");
  const substitute = within(dialog).getByRole("group", { name: "Alternate material" });
  expect(await within(substitute).findByRole("spinbutton", { name: "Unit quantity (g)" })).toHaveProperty("value", "2");
  const user = userEvent.setup();
  await user.click(within(substitute).getByRole("combobox", { name: "Enter quantities in" }));
  expect(screen.queryByRole("option", { name: "L" })).toBeNull();
  await user.click(screen.getByRole("option", { name: "kg" }));
  fireEvent.change(within(substitute).getByRole("spinbutton", { name: "Unit quantity (kg)" }), { target: { value: "0.0123456789" } });
  expect(within(dialog).getByRole("spinbutton", { name: "Unit quantity (ml)" })).toHaveProperty("value", "500");
  await updateAndSave(dialog);
  await waitFor(() => expect(writes).toHaveLength(1));
  expect(reads.filter(path => path.endsWith('/sub/uom')).length).toBeGreaterThan(0);
  expect(JSON.parse(writes[0]?.body ?? "{}").items[0]).toMatchObject({ baseUoMId: "linked-ml", baseQuantity: 500,
    substitutes: [{ materialId: "sub", baseUoMId: "linked-g", baseQuantity: 12.3456789, prescribedQuantity: 24.6913578 }] });
});

// The saved number belongs to another unit, so it must never show under the new one. Typing that same number again counts as a new entry.
it.each([
  ["the material", "Unit quantity (piece)", { symbol: "piece", savedSymbol: "mg", quantity: 50 }, "50", { baseUoMId: "linked-piece", baseQuantity: 50 }],
  ["a substitute", "Unit quantity (g)", { symbol: "piece", quantity: 50, substitute: { symbol: "g", savedSymbol: "piece", quantity: 2 } }, "2",
    { substitutes: [{ materialId: "sub", baseUoMId: "linked-g", baseQuantity: 2 }] }],
] as const)("keeps a quantity for %s that is typed the moment its field appears", async (_, field, setup, value, expected) => {
  const { writes } = open(setup);
  await screen.findByText(name);
  let shown: string | null = null;
  const watcher = new MutationObserver(() => {
    const box = shown === null ? screen.queryByRole<HTMLInputElement>("spinbutton", { name: field }) : null;
    if (!box) return;
    shown = box.value;
    fireEvent.change(box, { target: { value } });
  });
  watcher.observe(document.body, { childList: true, subtree: true });
  try {
    await chooseAction(`Actions for ${name}`, "Edit");
    await waitFor(() => expect(shown).toBe(""));
  } finally { watcher.disconnect(); }
  const dialog = screen.getByRole("dialog");
  expect(await within(dialog).findByRole("spinbutton", { name: field })).toHaveProperty("value", value);
  await updateAndSave(dialog);
  await waitFor(() => expect(writes).toHaveLength(1));
  expect(JSON.parse(writes[0]?.body ?? "{}").items[0]).toMatchObject(expected);
});

it("finds a saved density beyond the first matching search page", async () => {
  const pages: number[] = [];
  const { writes } = open({ symbol: "ml", densityResponse: (page) => {
    pages.push(page);
    return Response.json({ pageCount: 2, data: page === 1 ? [] : [{
      material: { id: "shells", name, code: "RMG033" }, uoM: { id: "linked-ml", symbol: "ml" },
      density: 1.05, densityUoM: { id: "density", symbol: "g/mL" },
    }] });
  } });
  const dialog = await edit("mg");
  expect(await within(dialog).findByText("1.05 g/mL")).toBeTruthy();
  expect(pages).toEqual([1, 2]);
  await updateAndSave(dialog);
  await waitFor(() => expect(writes).toHaveLength(1));
});

it("shows the stored density when its unit is missing and reloads after it is corrected", async () => {
  let corrected = false;
  const { writes } = open({ symbol: "ml", densityResponse: () => Response.json({ data: [{
    material: { id: "shells", name, code: "RMG033" }, uoM: { id: "linked-ml", symbol: "ml" }, density: 1.05,
    densityUoM: corrected ? { id: "density", symbol: "g/mL" } : null,
  }] }) });
  const dialog = await edit("mg");
  expect(await within(dialog).findByText(/Saved density: 1.05 \(unit not recorded\)/)).toBeTruthy();
  fireEvent.click(within(dialog).getByRole("button", { name: "Update material" }));
  expect(writes).toHaveLength(0);
  corrected = true;
  fireEvent.click(within(dialog).getByRole("button", { name: "Retry density" }));
  expect(await within(dialog).findByText("1.05 g/mL")).toBeTruthy();
  await updateAndSave(dialog);
  await waitFor(() => expect(writes).toHaveLength(1));
});

it("refreshes a cached invalid density when the editor is reopened", async () => {
  let corrected = false;
  open({ symbol: "ml", densityResponse: () => Response.json({ data: [{
    material: { id: "shells", name, code: "RMG033" }, uoM: { id: "linked-ml", symbol: "ml" }, density: 1.05,
    densityUoM: corrected ? { id: "density", symbol: "g/mL" } : null,
  }] }) });
  const first = await edit("mg");
  expect(await within(first).findByText(/Saved density: 1.05/)).toBeTruthy();
  fireEvent.click(within(first).getByRole("button", { name: "Cancel" }));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  corrected = true;
  const second = await edit("mg");
  expect(await within(second).findByText("1.05 g/mL")).toBeTruthy();
  expect(within(second).queryByText(/Saved density: 1.05/)).toBeNull();
});

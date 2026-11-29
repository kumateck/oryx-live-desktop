// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createContext, runInContext } from "node:vm";
import { afterEach, expect, it, vi } from "vitest";

const stu300 = { idVendor: 0x056a, idProduct: 0x00a2 };

function stubBridge(devices = [stu300]) {
  const calls: string[] = [];
  const ready = () => Promise.resolve();
  const usb = {
    Constructor: ready,
    connect: vi.fn(() => ready()),
    disconnect: () => { calls.push("usb disconnect"); return ready(); },
  };
  const tablet = {
    Constructor: ready,
    getCapability: async () => ({ tabletMaxX: 4000, tabletMaxY: 1000 }),
    getInkThreshold: async () => ({ onPressureMark: 12, offPressureMark: 5 }),
    setClearScreen: () => { calls.push("clear"); return ready(); },
    setInkingMode: (mode: number) => { calls.push(`ink ${mode}`); return ready(); },
    disconnect: () => { calls.push("tablet disconnect"); return ready(); },
  };
  const reports = {
    onReportPenData: vi.fn<(point: { x: number; y: number; pressure: number }) => void>(),
    onReportPenDataOption: vi.fn(),
    onReportPenDataTimeCountSequence: vi.fn(),
    tabletDisconnected: vi.fn(),
    startReporting: () => { calls.push("start"); return ready(); },
    stopReporting: () => { calls.push("stop"); return ready(); },
  };
  const close = vi.fn();
  const sdk = {
    isServiceReady: () => true,
    onDCAtimeout: null,
    Reinitialize: vi.fn(),
    close,
    getUsbDevices: async () => devices,
    UsbInterface: class { constructor() { return usb; } },
    Tablet: class { constructor() { return tablet; } },
    Protocol: class { InkingMode = { InkingMode_Off: 0, InkingMode_On: 1 }; },
    ProtocolHelper: { ReportHandler: class { constructor() { return reports; } } },
  };
  vi.stubGlobal("isSecureContext", true);
  vi.stubGlobal("WacomGSS", { STU: sdk });
  const append = vi.spyOn(document.head, "append").mockImplementation((node) => {
    if (node instanceof HTMLScriptElement) node.dispatchEvent(new Event("load"));
  });
  return { calls, usb, reports, close, append, sdk };
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.resetModules();
});

it("starts the STU-300, emits normalized points and releases the pad on cancellation", async () => {
  const { calls, usb, reports, close, append } = stubBridge();
  const { startWacomCapture } = await import("./wacom-capture");
  const controller = new AbortController();
  const onPoint = vi.fn();
  const capture = await startWacomCapture(controller.signal, { onPoint, onDisconnect: vi.fn() });
  expect(append.mock.calls.map(([node]) => node instanceof HTMLScriptElement ? new URL(node.src).pathname : null))
    .toEqual(["/vendor/wacom-stu/q.js", "/vendor/wacom-stu/wgssStuSdk.js"]);
  expect(usb.connect).toHaveBeenCalledWith(stu300, true);
  expect(calls).toEqual(["clear", "start", "ink 1"]);

  reports.onReportPenData({ x: 400, y: 100, pressure: 0 });
  reports.onReportPenData({ x: 1000, y: 500, pressure: 20 });
  reports.onReportPenData({ x: 2000, y: 250, pressure: 7 });
  reports.onReportPenData({ x: 2100, y: 260, pressure: 2 });
  expect(onPoint.mock.calls).toEqual([[null], [{ x: 0.25, y: 0.5 }], [{ x: 0.5, y: 0.25 }], [null]]);
  await capture.clear();
  controller.abort();
  await vi.waitFor(() => expect(close).toHaveBeenCalledOnce());
  expect(calls).toEqual(["clear", "start", "ink 1", "clear", "stop", "ink 0", "clear", "tablet disconnect"]);
  reports.onReportPenData({ x: 1000, y: 500, pressure: 20 });
  expect(onPoint).toHaveBeenCalledTimes(5);
});

it("refuses other devices and releases the bridge for a retry", async () => {
  const { usb, close } = stubBridge([{ idVendor: 0x056a, idProduct: 0xff }]);
  const { startWacomCapture } = await import("./wacom-capture");
  await expect(startWacomCapture(new AbortController().signal, { onPoint: vi.fn(), onDisconnect: vi.fn() }))
    .rejects.toThrow(/No Wacom STU-300/);
  expect(usb.connect).not.toHaveBeenCalled();
  expect(close).toHaveBeenCalledOnce();
});

it("keeps capture off on HTTP origins", async () => {
  const { append } = stubBridge();
  vi.stubGlobal("isSecureContext", false);
  const { startWacomCapture } = await import("./wacom-capture");
  await expect(startWacomCapture(new AbortController().signal, { onPoint: vi.fn(), onDisconnect: vi.fn() })).rejects.toThrow(/HTTPS/);
  expect(append).not.toHaveBeenCalled();
});

it("guides users of an older Electron shell before loading the vendor SDK", async () => {
  const { append } = stubBridge();
  vi.stubGlobal("oryxSession", {});
  const { startWacomCapture } = await import("./wacom-capture");
  await expect(startWacomCapture(new AbortController().signal, { onPoint: vi.fn(), onDisconnect: vi.fn() }))
    .rejects.toThrow(/updated Oryx desktop app/);
  expect(append).not.toHaveBeenCalled();
});

it("streams ink through the shipped Wacom scripts over the Windows bridge protocol", async () => {
  const requests: { function: string; ticket: number; streamId?: number; inkingMode?: number }[] = [];
  let socket: SimulatedBridge | undefined;
  let streamId: number | undefined;
  class SimulatedBridge {
    readyState = 0;
    onopen?: () => void;
    onclose?: () => void;
    onmessage?: (frame: { data: string }) => void;

    constructor(url: string) {
      expect(url).toBe("wss://localhost:9000/ws");
      socket = this;
      queueMicrotask(() => {
        this.readyState = 1;
        this.onopen?.();
      });
    }

    send(wire: string) {
      expect(wire[0]).toBe("1");
      const request = JSON.parse(wire.slice(1)) as typeof requests[number];
      requests.push(request);
      let data: object = {};
      switch (request.function) {
        case "getUsbDevices": data = [stu300]; break;
        case "Constructor": data = { id: requests.length }; break;
        case "getCapability": data = { tabletMaxX: 4000, tabletMaxY: 1000 }; break;
        case "getInkThreshold": data = { onPressureMark: 12, offPressureMark: 5 }; break;
        case "startReporting": streamId = request.streamId; data = { id: requests.length }; break;
      }
      queueMicrotask(() => this.onmessage?.({ data: JSON.stringify({ ticket: request.ticket, success: true, data }) }));
    }

    sendPenReport(x: number, y: number, pressure: number) {
      this.onmessage?.({ data: JSON.stringify({ stream: streamId, data: { reportId: 1, x, y, pressure } }) });
    }

    close() {
      this.readyState = 3;
      this.onclose?.();
    }
  }

  const context = createContext({ WebSocket: SimulatedBridge, setTimeout, clearTimeout, console: { log: () => {} } });
  context.window = context;
  vi.stubGlobal("isSecureContext", true);
  vi.stubGlobal("oryxSession", {});
  vi.stubGlobal("oryxWacomPadAvailable", true);
  vi.spyOn(document.head, "append").mockImplementation((node) => {
    if (!(node instanceof HTMLScriptElement)) return;
    const file = new URL(node.src).pathname.split("/").at(-1);
    if (!file) return;
    const path = resolve("public/vendor/wacom-stu", file);
    runInContext(readFileSync(path, "utf8"), context, { filename: file });
    vi.stubGlobal("WacomGSS", context.WacomGSS);
    node.dispatchEvent(new Event("load"));
  });
  const { startWacomCapture } = await import("./wacom-capture");
  const controller = new AbortController();
  const onPoint = vi.fn();
  await startWacomCapture(controller.signal, { onPoint, onDisconnect: vi.fn() });
  expect(requests.map((request) => request.function)).toEqual([
    "getUsbDevices", "Constructor", "connect", "Constructor", "getCapability", "getInkThreshold",
    "setClearScreen", "startReporting", "setInkingMode",
  ]);
  if (!socket) throw new Error("Expected the Wacom SDK to connect");
  socket.sendPenReport(1000, 500, 20);
  socket.sendPenReport(2000, 250, 20);
  socket.sendPenReport(2000, 250, 0);
  expect(onPoint.mock.calls).toEqual([[{ x: 0.25, y: 0.5 }], [{ x: 0.5, y: 0.25 }], [null]]);
  controller.abort();
  const connected = socket;
  await vi.waitFor(() => expect(connected.readyState).toBe(3));
  expect(requests.slice(-4).map((request) => request.function)).toEqual([
    "stopReporting", "setInkingMode", "setClearScreen", "disconnect",
  ]);
});

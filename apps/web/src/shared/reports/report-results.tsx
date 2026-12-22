import { AppliedFilterDetails } from "./applied-filter-details";
import { useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCurrentUser } from "@/shared/auth/session-provider";
import { PrintButton } from "@/shared/print/print-button";
import { PrintPreviewDialog } from "@/shared/print/print-preview-dialog";
import { ownReportBook, type ReportBook, type ReportSheet } from "./report-data";
import { ResultSheet } from "./report-sheet";
import { ReportPrint } from "./report-print";
import { DropdownButton } from "@/shared/actions";
const tabId = (sheet: ReportSheet | undefined) => sheet?.id ?? sheet?.name ?? "";
export function ReportResults({ book, children, printContent, actions, compactActions = false, printOnly = false }: {
  book: ReportBook; children?: ReactNode; printContent?: ReactNode; actions?: ReactNode; compactActions?: boolean; printOnly?: boolean;
}) {
  const user = useCurrentUser(); const guard = useRef(false); const [exporting, setExporting] = useState(false); const [error, setError] = useState("");
  // Sheets that are reports of their own are read one at a time, each with its own export and print; the buttons above act on all of them.
  const reports = book.sheets.every((sheet) => sheet.ownReport) ? book.sheets : []; const all = reports.length > 1 ? " all" : "";
  const exportFile = async (csv = false, target = book) => {
    if (guard.current) return; guard.current = true; setExporting(true); setError("");
    try { if (csv) { const { exportReportCsv } = await import("./export-csv"); await exportReportCsv(target); } else { const { exportReportWorkbook } = await import("./export-workbook"); await exportReportWorkbook(target, user?.name ?? null); } }
    catch { setError("The spreadsheet could not be created. Try exporting again."); }
    finally { guard.current = false; setExporting(false); }
  };
  return <div className={compactActions ? "space-y-3" : "space-y-4"}><div className="flex flex-wrap items-center justify-between gap-3"><div className="flex flex-wrap items-center gap-3">{actions}<p className={`${compactActions ? "text-xs" : "text-sm"} text-muted-foreground`}>Generated {new Date(book.generatedAt).toLocaleString()}</p></div>
    <div className="flex flex-wrap gap-2"><AppliedFilterDetails book={book} />{printOnly ? null : compactActions
      ? <DropdownButton label={exporting ? "Exporting…" : "Export"} disabled={exporting} items={[
        { id: "excel", label: "Export Excel", onSelect: () => void exportFile() },
        { id: "csv", label: "Export CSV", onSelect: () => void exportFile(true) },
      ]} />
      : <><Button variant="outline" disabled={exporting} onClick={() => void exportFile()}>{exporting ? "Exporting…" : `Export${all} Excel`}</Button>
        <Button variant="outline" disabled={exporting} onClick={() => void exportFile(true)}>{`Export${all} CSV`}</Button></>}
      <PrintButton label={`Print${all}`} preview={(close) => <PrintPreviewDialog title={book.title} onClose={close} landscape={book.sheets.some((sheet) => sheet.printLayout?.orientation === "landscape")}>{printContent ?? <ReportPrint book={book} />}</PrintPreviewDialog>} />
    </div></div>

    {book.warnings.length ? <ul role="status" className="list-disc space-y-1 rounded-md border p-3 pl-7">{book.warnings.map((warning) => <li key={warning}>{warning}</li>)}</ul> : null}
    {error ? <p role="alert" className="text-destructive">{error}</p> : null}
    {children ?? (reports.length > 1 ? <Tabs defaultValue={tabId(reports[0])} className="space-y-2">
      <TabsList aria-label="Reports">{reports.map((sheet) => <TabsTrigger key={tabId(sheet)} value={tabId(sheet)}>{sheet.name}</TabsTrigger>)}</TabsList>
      {reports.map((sheet) => { const own = sheet.ownReport ? ownReportBook(book, sheet, sheet.ownReport) : book;
        return <TabsContent key={tabId(sheet)} value={tabId(sheet)}><ResultSheet sheet={sheet} actions={<div className="flex gap-2">
          <DropdownButton label="Export" disabled={exporting} items={[{ id: "excel", label: "Export Excel", onSelect: () => void exportFile(false, own) }, { id: "csv", label: "Export CSV", onSelect: () => void exportFile(true, own) }]} />
          <PrintButton preview={(close) => <PrintPreviewDialog title={own.title} onClose={close} landscape={sheet.printLayout?.orientation === "landscape"}><ReportPrint book={own} /></PrintPreviewDialog>} />
        </div>} /></TabsContent>; })}
    </Tabs> : book.sheets.map((sheet) => <ResultSheet key={sheet.id ?? sheet.name} sheet={sheet} />))}
  </div>;
}

import { Suspense, lazy } from "react";
import { FormPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { DocumentKind } from "../lib/access";
import type { DocumentContent } from "../lib/api";
import type { EditorProps } from "./editor-types";

const editors = {
  [DocumentKind.design]: lazy(() => import("./design")),
  [DocumentKind.procedure]: lazy(() => import("./procedure")),
  [DocumentKind.stabilityProtocol]: lazy(() => import("./stability")),
  [DocumentKind.transferProtocol]: lazy(() => import("./transfer-protocol")),
  [DocumentKind.transferReport]: lazy(() => import("./reports").then((file) => ({ default: file.TransferReportEditor }))),
  [DocumentKind.developmentReport]: lazy(() => import("./reports").then((file) => ({ default: file.DevelopmentReportEditor }))),
} as const;

/** Shows a document's content, and lets it be changed when `onChange` is given. */
export function DocumentEditor({ kind, ...props }: EditorProps & { kind: DocumentKind }) {
  const Editor = editors[kind];
  return <Suspense fallback={<FormPageSkeleton label="Loading the document" />}><Editor {...props} /></Suspense>;
}

/** What a new document starts with: the part that belongs to its kind, empty. */
export function emptyContent(kind: DocumentKind): DocumentContent {
  switch (kind) {
    case DocumentKind.design: return { productDesign: { profile: [], attributes: [], risks: [], controls: [] } };
    case DocumentKind.procedure: return { procedure: { stages: [] } };
    case DocumentKind.stabilityProtocol: return { stabilityProtocol: { conditions: [], tests: [] } };
    case DocumentKind.transferProtocol: return { transferProtocol: { gaps: [], comparisons: [], responsibilities: [], criteria: [], batchesRequired: 3 } };
    case DocumentKind.transferReport: return { transferReport: { results: [] } };
    case DocumentKind.developmentReport: return { developmentReport: {} };
  }
}

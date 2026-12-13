import type { DocumentContent } from "../lib/api";

/** One editor per kind of document. Without `onChange` the same component shows the document for reading and printing. */
export interface EditorProps { content: DocumentContent; projectId: string; onChange?: ((content: DocumentContent) => void) | undefined; transferId?: string | null | undefined }

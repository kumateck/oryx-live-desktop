import { createContext, useContext } from "react";

/** True while a record is drawn for paper: tables and facts then use the print pieces, and everything folded is shown. */
export const PrintMode = createContext(false);
export const usePrintMode = (): boolean => useContext(PrintMode);

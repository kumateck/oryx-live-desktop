import type { ModuleManifest } from "../contract";
import { anyDocument, keys } from "./lib/access";

const one = (permission: string) => ({ kind: "all", permissions: [permission] }) as const;

export const manifest = { id: "rnd", label: "R&D", root: "/rnd", order: 46, access: one(keys.viewProjects), routes: [
  { pattern: "/rnd/projects", access: one(keys.viewProjects) },
  { pattern: "/rnd/projects/:id", access: one(keys.viewProjects) },
  { pattern: "/rnd/projects/:id/dossier", access: one(keys.viewDossier) },
  { pattern: "/rnd/projects/:id/formulas/new", access: one(keys.createFormula) },
  { pattern: "/rnd/projects/:id/formulas/:formulaId", access: one(keys.viewFormulas) },
  { pattern: "/rnd/projects/:id/methods/:methodId", access: one(keys.viewMethods) },
  { pattern: "/rnd/formulation-reviews", access: one(keys.viewFormulas) },
  { pattern: "/rnd/documents/:id", access: anyDocument },
  { pattern: "/rnd/trials/:id", access: one(keys.viewTrials) },
  { pattern: "/rnd/test-requests", access: one(keys.viewTests) },
  { pattern: "/rnd/test-requests/:id", access: one(keys.viewTests) },
  { pattern: "/rnd/deviations", access: one(keys.viewDeviations) },
  { pattern: "/rnd/deviations/:id", access: one(keys.viewDeviations) },
  { pattern: "/rnd/stability-chambers", access: one(keys.viewStability) },
  { pattern: "/rnd/stability-studies", access: one(keys.viewStability) },
  { pattern: "/rnd/stability-studies/:id", access: one(keys.viewStability) },
  { pattern: "/rnd/stability-pulls", access: one(keys.viewStability) },
  { pattern: "/rnd/transfers", access: one(keys.viewTransfers) },
  { pattern: "/rnd/transfers/:id", access: one(keys.viewTransfers) },
  { pattern: "/rnd/production-drafts", access: one(keys.viewDrafts) },
  { pattern: "/rnd/production-drafts/:id", access: one(keys.viewDrafts) },
] } satisfies ModuleManifest<"rnd", "/rnd">;

const part = (id: string | null | undefined) => encodeURIComponent(id ?? "");
export const paths = {
  projects: "/rnd/projects", project: (id?: string | null, tab?: string) => `/rnd/projects/${part(id)}${tab ? `?tab=${tab}` : ""}`,
  dossier: (id?: string | null) => `/rnd/projects/${part(id)}/dossier`,
  newFormula: (projectId?: string | null) => `/rnd/projects/${part(projectId)}/formulas/new`, formula: (projectId?: string | null, id?: string | null) => `/rnd/projects/${part(projectId)}/formulas/${part(id)}`,
  method: (projectId?: string | null, id?: string | null) => `/rnd/projects/${part(projectId)}/methods/${part(id)}`,
  document: (id?: string | null) => `/rnd/documents/${part(id)}`, trial: (id?: string | null) => `/rnd/trials/${part(id)}`,
  tests: "/rnd/test-requests", test: (id?: string | null) => `/rnd/test-requests/${part(id)}`,
  deviations: "/rnd/deviations", deviation: (id?: string | null) => `/rnd/deviations/${part(id)}`,
  chambers: "/rnd/stability-chambers", studies: "/rnd/stability-studies", study: (id?: string | null) => `/rnd/stability-studies/${part(id)}`, pulls: "/rnd/stability-pulls",
  transfers: "/rnd/transfers", transfer: (id?: string | null) => `/rnd/transfers/${part(id)}`,
  drafts: "/rnd/production-drafts", draft: (id?: string | null) => `/rnd/production-drafts/${part(id)}`,
} as const;

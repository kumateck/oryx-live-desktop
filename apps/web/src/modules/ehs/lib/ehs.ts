/** One key for each task, as the server checks them. */
export const ehsPermissions = {
  ownWork: "CanViewOwnEhsWork",
  viewLists: "CanViewEhsLists", addChoice: "CanCreateEhsListItem", editChoice: "CanEditEhsListItem", deleteChoice: "CanDeleteEhsListItem",
  viewRules: "CanViewEhsRules", editRules: "CanEditEhsRules",
} as const;

export const ehsListsPath = "/ehs/settings/lists", ehsRulesPath = "/ehs/settings/rules";

/** The numbers are the server's. */
export const ehsLists = [
  { kind: 0, value: "incident-types", label: "Incident types", description: "What kind of incident it was. A report can have several." },
  { kind: 1, value: "observation-types", label: "Observation types", description: "What somebody noticed. A report can have several." },
  { kind: 2, value: "severities", label: "Severities", description: "How serious an incident is. Put the least serious first." },
  { kind: 3, value: "injury-types", label: "Injury types", description: "How somebody was hurt. Shown only to people who may see injury details." },
  { kind: 4, value: "finding-types", label: "Finding types", description: "What kind of finding it is." },
  { kind: 5, value: "cause-types", label: "Cause types", description: "What led to a finding." },
  { kind: 6, value: "effect-types", label: "Effect types", description: "What a finding led to, or could lead to." },
  { kind: 7, value: "regulation-types", label: "Regulation types", description: "What a regulation is about. One can have several." },
  { kind: 8, value: "governing-bodies", label: "Governing bodies", description: "The authorities behind regulations, and those that issue licences. This list starts empty." },
  { kind: 9, value: "cost-types", label: "Cost types", description: "What an incident cost money for. Shown only to people who may see costs." },
] as const;
export type EhsList = (typeof ehsLists)[number];
export const ehsListOf = (value: string | null): EhsList => ehsLists.find((list) => list.value === value) ?? ehsLists[0];

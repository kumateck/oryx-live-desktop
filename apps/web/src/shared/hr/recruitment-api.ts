import { z } from "zod";
import { api } from "@/shared/api/base-api";
import { amount, named, rowsOf, text } from "./hr-records";

export const vacancyPermissions = { view: "CanViewVacancies", add: "CanCreateVacancy", edit: "CanEditVacancy" } as const;
export const candidatePermissions = {
  view: "CanViewCandidates", add: "CanCreateCandidate", edit: "CanEditCandidate", interview: "CanRecordInterview", offer: "CanMakeJobOffer", hire: "CanHireCandidate", erase: "CanDeleteCandidate",
} as const;

export enum VacancyStatus {
  Open,
  Filled,
  Closed,
}
export const vacancyStatuses = ["Open", "Filled", "Closed"];
export enum CandidateStage {
  Applied,
  Shortlisted,
  Interview,
  Offered,
  OfferAccepted,
  Hired,
  Rejected,
  Withdrawn,
}
export const candidateStages = ["Applied", "Shortlisted", "Interview", "Offer made", "Offer accepted", "Hired", "Turned down", "Withdrew"];
/** The server's order. */
export const offerTypes = ["Casual", "Permanent"];

const vacancy = z.object({
  id: z.string(), designation: named("Unnamed position"), department: text, positions: z.number().int(), hired: z.number().int(), candidates: z.number().int(), description: text, qualification: text,
  educationalQualification: text, closingDate: text, neededBy: text, status: z.enum(VacancyStatus), closeReason: text, createdAt: z.string(),
});
const candidate = z.object({
  id: z.string(), vacancyId: z.string(), name: named("Unnamed candidate"), email: text, phoneNumber: text, source: text, stage: z.enum(CandidateStage), interviewAt: text, score: amount, createdAt: z.string(),
});
export const vacanciesSchema = rowsOf(vacancy);
export const vacancySchema = vacancy;
export const vacancyChoicesSchema = rowsOf(z.object({ id: z.string(), designation: named("Unnamed position"), department: text, positions: z.number().int(), neededBy: text }));
export const candidatesSchema = rowsOf(candidate);
export const candidateSchema = candidate.extend({
  vacancyName: named("Vacancy"), vacancyStatus: z.enum(VacancyStatus), summary: text, interviewPlace: text, closeReason: text, invitedAt: text,
  notes: rowsOf(z.object({ id: z.string(), score: z.number().int(), text, by: text, createdAt: z.string() })),
  offer: z.object({ type: z.number().int(), salary: z.number(), startDate: z.string(), offeredAt: z.string(), note: text }).nullish().transform((value) => value ?? null),
});
export type Vacancy = z.output<typeof vacancySchema>;
export type CandidateRow = z.output<typeof candidate>;
export type Candidate = z.output<typeof candidateSchema>;
/** Nothing more happens to this person here. */
export const isOver = (stage: CandidateStage) => stage === CandidateStage.Hired || stage === CandidateStage.Rejected || stage === CandidateStage.Withdrawn;

interface VacancyPage { data?: z.input<typeof vacanciesSchema>; pageIndex?: number; totalRecordCount?: number }
export interface CandidateBody { name: string; email: string | null; phoneNumber: string | null; source: string | null; summary: string | null }

const desk = { Module: "HR Management", SubModule: "Recruitment" };
const all = { type: "Recruitment", id: "all" } as const;
const root = "/api/v1/recruitment", vacancyUrl = (id: string, step = "") => `${root}/vacancies/${encodeURIComponent(id)}${step}`, candidateUrl = (id: string, step = "") => `${root}/candidates/${encodeURIComponent(id)}${step}`;
const changed = (_result: unknown, error: unknown) => error ? [] : [all];
export const recruitmentApi = api.injectEndpoints({
  endpoints: (build) => ({
    vacancies: build.query<VacancyPage, { page: number; pageSize: number; searchQuery?: string; status?: VacancyStatus }>({ query: (params) => ({ url: `${root}/vacancies`, params, headers: desk }), providesTags: [all] }),
    vacancy: build.query<z.input<typeof vacancySchema>, string>({ query: (id) => ({ url: vacancyUrl(id), headers: desk }), providesTags: [all] }),
    vacancyChoices: build.query<z.input<typeof vacancyChoicesSchema>, void>({ query: () => ({ url: `${root}/vacancies/choices`, headers: desk }), providesTags: [all] }),
    createVacancy: build.mutation<string, { staffRequisitionId: string; description: string | null; closingDate: string | null }>({ query: (body) => ({ url: `${root}/vacancies`, method: "POST", body, headers: desk }), invalidatesTags: changed }),
    updateVacancy: build.mutation<void, { id: string; description: string | null; closingDate: string | null }>({ query: ({ id, ...body }) => ({ url: vacancyUrl(id), method: "PUT", body, headers: desk }), invalidatesTags: changed }),
    closeVacancy: build.mutation<void, { id: string; reason: string }>({ query: ({ id, reason }) => ({ url: vacancyUrl(id, "/close"), method: "PUT", body: { reason }, headers: desk }), invalidatesTags: changed }),
    candidates: build.query<z.input<typeof candidatesSchema>, string>({ query: (vacancyId) => ({ url: vacancyUrl(vacancyId, "/candidates"), headers: desk }), providesTags: [all] }),
    candidate: build.query<z.input<typeof candidateSchema>, string>({ query: (id) => ({ url: candidateUrl(id), headers: desk }), providesTags: [all] }),
    createCandidate: build.mutation<string, { vacancyId: string; body: CandidateBody }>({ query: ({ vacancyId, body }) => ({ url: vacancyUrl(vacancyId, "/candidates"), method: "POST", body, headers: desk }), invalidatesTags: changed }),
    updateCandidate: build.mutation<void, { id: string; body: CandidateBody }>({ query: ({ id, body }) => ({ url: candidateUrl(id), method: "PUT", body, headers: desk }), invalidatesTags: changed }),
    shortlistCandidate: build.mutation<void, string>({ query: (id) => ({ url: candidateUrl(id, "/shortlist"), method: "PUT", headers: desk }), invalidatesTags: changed }),
    planInterview: build.mutation<void, { id: string; interviewAt: string; place: string | null }>({ query: ({ id, ...body }) => ({ url: candidateUrl(id, "/interview"), method: "PUT", body, headers: desk }), invalidatesTags: changed }),
    addInterviewNote: build.mutation<void, { id: string; score: number; text: string }>({ query: ({ id, ...body }) => ({ url: candidateUrl(id, "/interview-notes"), method: "POST", body, headers: desk }), invalidatesTags: changed }),
    closeCandidate: build.mutation<void, { id: string; withdrew: boolean; reason: string }>({ query: ({ id, ...body }) => ({ url: candidateUrl(id, "/close"), method: "PUT", body, headers: desk }), invalidatesTags: changed }),
    makeOffer: build.mutation<void, { id: string; type: number; salary: number; startDate: string; note: string | null }>({ query: ({ id, ...body }) => ({ url: candidateUrl(id, "/offer"), method: "PUT", body, headers: desk }), invalidatesTags: changed }),
    acceptOffer: build.mutation<void, string>({ query: (id) => ({ url: candidateUrl(id, "/accept-offer"), method: "PUT", headers: desk }), invalidatesTags: changed }),
    hireCandidate: build.mutation<void, string>({ query: (id) => ({ url: candidateUrl(id, "/hire"), method: "PUT", headers: desk }), invalidatesTags: changed }),
    eraseCandidate: build.mutation<void, string>({ query: (id) => ({ url: candidateUrl(id), method: "DELETE", headers: desk }), invalidatesTags: changed }),
  }),
});

import { z } from "zod";
import { api } from "@/shared/api/base-api";
import type { AccessRule } from "@/shared/auth/access";
import { named, rowsOf, text } from "./hr-records";

export const ownDetailsPermissions = { view: "CanViewOwnDetails", ask: "CanRequestOwnDetailChange" } as const;
const reject = "CanRejectEmployeeDetailChange", approve = "CanApproveEmployeeDetailChange";

export enum DetailKind {
  Personal,
  Bank,
  Identity,
}
export enum DetailStatus {
  Waiting,
  Approved,
  Rejected,
  Withdrawn,
}
export const detailKindLabels = ["Contact and personal details", "Bank details", "Identity numbers"] as const;
export const detailStatusLabels = ["Waiting", "Approved", "Rejected", "Taken back"] as const;
/** In the server's order. */
export const detailFieldLabels = ["First name", "Last name", "Phone number", "Home address", "Region", "Marital status",
  "Emergency contact", "Emergency contact's phone", "Emergency contact's relationship", "Emergency contact's address",
  "Next of kin", "Next of kin's phone", "Next of kin's relationship", "Next of kin's address",
  "Bank", "Branch", "Account number", "SSNIT number", "Ghana Card number"] as const;
export enum DetailField {
  FirstName, LastName, PhoneNumber, ResidentialAddress, Region, MaritalStatus,
  EmergencyContactName, EmergencyContactNumber, EmergencyContactRelationship, EmergencyContactAddress,
  NextOfKinName, NextOfKinNumber, NextOfKinRelationship, NextOfKinAddress,
  BankName, BankBranch, BankAccountNumber, SsnitNumber, GhanaCardNumber,
}

const every = (...permissions: [string, ...string[]]): AccessRule => ({ kind: "all", permissions });
/** Deciding also takes the keys to see, and to approve also to change, that group of details. The server asks for the same. */
export const decisionRules: Record<DetailKind, { approve: AccessRule; reject: AccessRule }> = {
  [DetailKind.Personal]: { approve: every(approve, "CanViewEmployeePrivateDetails", "CanUpdateEmployeeInfo"), reject: every(reject, "CanViewEmployeePrivateDetails") },
  [DetailKind.Bank]: { approve: every(approve, "CanViewEmployeeBankDetails", "CanEditEmployeeBankDetails", "CanManageCompensation"), reject: every(reject, "CanViewEmployeeBankDetails") },
  [DetailKind.Identity]: { approve: every(approve, "CanViewEmployeeIdentityNumbers", "CanEditEmployeeIdentityNumbers"), reject: every(reject, "CanViewEmployeeIdentityNumbers") },
};

const changeSchema = z.object({
  id: z.string(), staffName: named("Unnamed employee"), staffNumber: text, department: text, kind: z.enum(DetailKind), status: z.enum(DetailStatus), reason: text, other: text,
  requestedAt: z.string(), decidedAt: text, decidedBy: text, decisionNote: text, isMine: z.boolean().default(false),
  lines: rowsOf(z.object({ field: z.enum(DetailField), oldValue: text, newValue: text })),
});
export const changesPageSchema = z.object({ totalRecordCount: z.number().int(), data: rowsOf(changeSchema) });
export const myDetailsSchema = z.object({
  isEmployee: z.boolean(), name: text, staffNumber: text, hasPay: z.boolean().default(false),
  values: rowsOf(z.object({ field: z.enum(DetailField), kind: z.enum(DetailKind), value: text })), requests: rowsOf(changeSchema),
});
export type DetailChange = z.output<typeof changeSchema>;
export type MyDetails = z.output<typeof myDetailsSchema>;
interface ContactBody { fullName: string; contactNumber: string; relationship: string; residentialAddress: string }
export type DetailChangeBody = { kind: DetailKind; reason: string } & Partial<{
  firstName: string; lastName: string; phoneNumber: string; residentialAddress: string; region: string; maritalStatus: number | null; emergencyContact: ContactBody; nextOfKin: ContactBody; other: string;
  bankName: string; bankBranch: string; bankAccountNumber: string; ssnitNumber: string; ghanaCardNumber: string;
}>;

const own = { Module: "HR Management", SubModule: "My Details" }, desk = { Module: "HR Management", SubModule: "Employee Detail Changes" };
const list = { type: "employee", id: "detail-changes" } as const;
const asked = (_result: unknown, error: unknown) => error ? [] : [list];
// An approval changes the employee's record and, for a bank account, their pay.
const decided = (_result: unknown, error: unknown) => error ? [] : [list, "employee" as const];
export const detailChangesApi = api.injectEndpoints({
  endpoints: (build) => ({
    myDetails: build.query<z.input<typeof myDetailsSchema>, void>({ query: () => ({ url: "/api/v1/my-details", headers: own }), keepUnusedDataFor: 0, providesTags: [list] }),
    requestDetailChange: build.mutation<string, DetailChangeBody>({ query: (body) => ({ url: "/api/v1/my-details/changes", method: "POST", body, headers: own }), invalidatesTags: asked }),
    withdrawDetailChange: build.mutation<void, string>({ query: (id) => ({ url: `/api/v1/my-details/changes/${encodeURIComponent(id)}/withdraw`, method: "PUT", headers: own }), invalidatesTags: asked }),
    detailChanges: build.query<z.input<typeof changesPageSchema>, { status: DetailStatus; page: number; pageSize: number }>({ query: (params) => ({ url: "/api/v1/employee-detail-changes", params, headers: desk }), keepUnusedDataFor: 0, providesTags: [list] }),
    decideDetailChange: build.mutation<void, { id: string; decision: "approve" | "reject"; note: string }>({ query: ({ id, decision, note }) => ({ url: `/api/v1/employee-detail-changes/${encodeURIComponent(id)}/${decision}`, method: "PUT", body: { note }, headers: desk }), invalidatesTags: decided }),
  }),
});

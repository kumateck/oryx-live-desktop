import type { Employee } from "../api/employee-api";
import { employeePermissions as p } from "./access";

/** The groups of private details, each with its own permission on the server. */
export interface PrivateGroups { personal: boolean; bank: boolean; identity: boolean }
export const everyPrivateGroup: PrivateGroups = { personal: true, bank: true, identity: true };

/**
 * What of this person's record may be shown. The server leaves a group out for anyone without its permission, except on
 * their own record, so a value it did send is shown. Marital status always has a value when personal details are sent.
 */
export const shownGroups = (employee: Employee, has: (key: string) => boolean): PrivateGroups => ({
  personal: has(p.privateDetails) || employee.maritalStatus !== undefined,
  bank: has(p.viewBank) || Boolean(employee.bankAccountNumber),
  identity: has(p.viewIdentity) || Boolean(employee.ssnitNumber || employee.ghanaCardNumber),
});
/** What the employee form may change. The server keeps the stored values of every other group. */
export const editableGroups = (has: (key: string) => boolean): PrivateGroups => ({
  personal: has(p.privateDetails), bank: has(p.viewBank) && has(p.editBank), identity: has(p.viewIdentity) && has(p.editIdentity),
});

/** Personal fields that belong to the private details. */
export const privatePersonalFields: readonly string[] = ["dateOfBirth", "residentialAddress", "maritalStatus", "religion"];

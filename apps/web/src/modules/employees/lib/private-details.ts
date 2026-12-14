import type { Employee } from "../api/employee-api";

/**
 * Whether the server sent this person's private details (bank, SSNIT, Ghana Card, birth date, address, marital status,
 * religion and family). It leaves them out for anyone without the permission, except on their own record. Marital status
 * always has a value when it is sent, so its absence means the details were withheld, not that they are empty.
 */
export const sentPrivateDetails = (employee: Employee): boolean => employee.maritalStatus !== undefined;

/** Personal fields that belong to the private details. */
export const privatePersonalFields: readonly string[] = ["dateOfBirth", "residentialAddress", "maritalStatus", "religion"];

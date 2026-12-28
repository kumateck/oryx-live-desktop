# Acceptance limits on templates, specifications and certificates

A template's test can carry acceptance limits: the rule Oryx checks a result against, beside the specification text that prints.
The backend rules are in `oryx-backend/docs/specification-acceptance-rules.md`.

- `shared/limits/limit-draft.ts` holds the eleven rules, which question types each can read, what is missing, the printed text and the API body.
- `modules/form-templates/hooks/use-template-limits.ts` loads the limits beside the template and saves them after its tests, because a limit names a saved question. Only changed tests are sent, with the revision they were changed from.
- `shared/limits/limit-box.tsx` is the box inside a test and the label beside its name.

A changed limit asks for a reason and sends the specifications that use the template for approval again. The first limits of a
template no specification uses need no reason. If the limits cannot be loaded, the rest of the template can still be edited.

| Key | Use |
| --- | --- |
| `CanViewTemplateLimits` | Read the limits. Without it they are neither requested nor shown. |
| `CanEditTemplateLimits` | Set, change and remove them. Without it the box is read-only. |

## A specification's own limits

**Acceptance limits** on a product or material specification lists its tests with the limit in force: *From template*, *Own limit*,
*Microbial limit* or *No limit set*. A test can be given its own limit, starting from the template's, or returned to the template's.
Saving needs a reason of at least 10 characters, applies to every item sharing the specification number, and sends that
specification for approval again. Later template changes do not replace an own limit. The specification page and its print show the
own limit in place of the template's wording (`ownLimits` on the specification).

| Specification | Read | Set, change and remove |
| --- | --- | --- |
| Product | `CanViewProductAcceptanceLimits` | `CanEditProductAcceptanceLimits` |
| Raw material | `CanViewRawMaterialAcceptanceLimits` | `CanEditRawMaterialAcceptanceLimits` |
| Packaging material | `CanViewPackagingMaterialAcceptanceLimits` | `CanEditPackagingMaterialAcceptanceLimits` |

The dialog is `shared/limits/specification-limits-dialog.tsx`; its mapping is `shared/limits/specification-limits.ts`.

## Certificates

The server judges each test and sends the verdict with the response. The order is the specification's own limit, then the template's
limit, then the check that reads the specification text. `shared/ard-view/raw-data/certificate-limits.ts` puts the verdicts on the page.

- A limit that decides a test fixes the decision; nobody can change it on the certificate.
- A limit that cannot decide (an unreadable result, a table, a described appearance) leaves the test to a person. It never falls back to the text check.
- The specification must be approved before a certificate that uses limits can be submitted.
- A submitted certificate keeps the limits and decisions it was submitted with (`acceptance`). Re-checking a pending certificate uses the current ones (`acceptanceNow`).
- A result already failed by assay reporting stays failed.

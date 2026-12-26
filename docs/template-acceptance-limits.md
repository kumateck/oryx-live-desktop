# Acceptance limits on templates

A template's test can carry acceptance limits: the rule Oryx checks a result against, beside the specification text that prints.
The backend rules are in `oryx-backend/docs/specification-acceptance-rules.md`.

- `modules/form-templates/lib/limit-draft.ts` holds the eleven rules, which question types each can read, what is missing, the printed text and the API body.
- `hooks/use-template-limits.ts` loads the limits beside the template and saves them after its tests, because a limit names a saved question. Only changed tests are sent, with the revision they were changed from.
- `components/limit-box.tsx` is the box inside a test and the label beside its name.

A changed limit asks for a reason and sends the specifications that use the template for approval again. The first limits of a
template no specification uses need no reason. If the limits cannot be loaded, the rest of the template can still be edited.

| Key | Use |
| --- | --- |
| `CanViewTemplateLimits` | Read the limits. Without it they are neither requested nor shown. |
| `CanEditTemplateLimits` | Set, change and remove them. Without it the box is read-only. |

Certificates do not use these limits yet; the analyst's decision and the text reader still apply.

# COA reported tests

A certificate of analysis shows only the tests chosen for it. Unreported tests are still performed and kept on the worksheet and its print.

- **Template:** each question in the template editor has **Report on COA** beside **Required** (`modules/form-templates/components/question-card.tsx`). It is on by default. It is saved through the existing field writes under the template edit permission.
- **Product specification override:** **Tests on COA → Chemical tests** or **Microbial tests** on the specification page (`shared/coa-reporting/coa-reporting-dialog.tsx`). Microbial appears only when the specification has a microbial template. It needs `CanViewProductCoaReportedTests` to open and `CanEditProductCoaReportedTests` to change. Only choices that differ from the template are sent. A reason is required, and saving sends the specification for approval again.
- **Certificates:** the server resolves each field (override, else template) and returns the fields left off as `coaHiddenFieldIds` on the response detail. `coaSections` (`shared/ard-view/raw-data/coa-sections.ts`) removes those fields and drops sections with none left. Every certificate call site applies it: QC product and material results, rework check, pending-approval ARD details and its COA print, and the pending-certificate edit. The overall "complies" and "Review required" then consider only the reported tests. Worksheet views and prints are not filtered.

## Formula outputs on the certificate

For a reported formula test, the same dialog lists the formula's outputs (from its approved revision) and sets:

- **Outputs printed on the COA.** For example, Uniformity of content weight prints average content weight and the + / − deviations, not the bulk content weight or the average capsule weight.
- **Compared with the specification.** "Usual result" keeps the previous check (every governed output against the specification text). Choosing an output checks only that output. It must be one that prints.
- **Unit.** As recorded, recorded in g and reported in mg, or recorded in mg and reported in g. The conversion moves the decimal point of the stored result, so it adds no rounding; the result keeps the formula's own decimal places (0.6184 g becomes 618.4 mg).

The choice is saved with the reported tests (same reason, same re-approval) and is returned on each worksheet answer as `coaOutputChoice`. `coaOutputs` (`shared/ard-view/raw-data/coa-output-choice.ts`) applies it in the certificate and specification views and in the compliance check. A compared value that cannot be converted is shown as recorded and the test needs review. Worksheets still show every output. The choice applies to governed formula results only; legacy formula answers and assay % w/v reporting are unchanged.

Each formula test names the approved formula revision its outputs come from. When the question has a newer revision still in draft or in review, the dialog warns that its outputs appear only once it is approved.

Every result on the **Uniformity of Weight** worksheet is an output. Capsules: weight of content, average content weight, average capsule weight, capsule min and max, content min and max, + Dev and − Dev. Tablets and tubes: average weight, minimum and maximum weight, + Dev and − Dev. The server reads the minimums and maximums from the individual readings. An existing Uniformity question lists the new outputs only after its formula is saved again and the new revision is approved; until then the dialog lists the earlier revision's outputs. Worksheets already pinned to the earlier revision keep its outputs; rework them to report the new ones.

Backend: `SpecificationCoaOutput`, migration `AddSpecificationCoaOutputs`. No new permission keys.

Backend: `SpecificationCoaReportingController`, `CoaReportingRuntime`, migrations `AddCoaReportedTests` and `GrantProductCoaReportedTestKeys`.

## Material specifications

Material specifications have the same override and output choices ("Tests on COA" on the specification page), through
`GET`/`PUT /api/v1/material-specifications/{id}/coa-reporting/{analysisType}`. The keys follow the specification's
material kind: `CanViewRawMaterialCoaReportedTests` / `CanEditRawMaterialCoaReportedTests` for raw materials and
`CanViewPackagingMaterialCoaReportedTests` / `CanEditPackagingMaterialCoaReportedTests` for packaging. The dialog is
shared (`shared/coa-reporting`) and takes the specification kind and its keys. Deploy the backend with
`AddMaterialCoaReportedTests` and `GrantMaterialCoaReportedTestKeys` first.

# Payroll implementation — 2026-10-21

## Contracts and permissions

The existing Payroll controller operations are listed in `api-untyped-operations.md` because OpenAPI omits their response annotations. Live uses narrow handwritten endpoints with Zod response validation, preserving all published DTO fields and numeric enums. No generated API file or payroll backend implementation changed. Shared pay-grade contracts/transport live in `shared/payroll`; configuration and compensation use the same query and invalidation tags. Writes carry `HR Management / Payroll Configuration`, `Employee Compensation` or `Payroll Runs` audit headers.

The configuration route requires `CanViewPayrollConfiguration`; all create/edit/delete boundaries recheck `CanManagePayrollConfiguration`. Compensation reads require `CanViewCompensation`; writes require that plus `CanManageCompensation`. Selecting/changing a graded salary requires access to current pay-grade ranges. Payroll runs require `CanViewPayrollRuns`; payslip routes and embedded reads require `CanViewPayslip`. Create/submit, approve/process, cancel and each export use their own keys, including `CanExportPayeReturn`, `CanExportAnnualPayeReturn`, `CanExportSsnitReturn` and `CanExportTier2Return`. No superuser bypass was added.

## Configuration

SSNIT rates and pay grades have client paging over the complete returned lists and short shared form dialogs. The UI preserves zero rates/levels/salary, validates ordered salary ranges, percentage bounds and effective periods, and keeps the last tax band without a limit. Saved records are frozen and reread before edit/deletion. Duplicate grade names, and tax bands or pension rates that start on a date already used, are refused. Failed creates are not blindly repeated.

Tax bands are shown and saved as a whole set with a start date. A new set starts from the one in force, and the latest set that has started applies. A set the server finds incomplete is marked, because payroll cannot run on it.

The Rules tab holds how part of a month is paid and the tax rates for bonus, junior staff overtime, non-residents and casual workers. The server supplies the defaults; see `docs/payroll.md` in the backend.

Overtime rates are a fourth tab under the same permissions. A rate holds a start date, normal hours a month, multiples of hourly pay for a working day, rest day and public holiday, and the staff grades that qualify; zero means not paid. The server includes approved overtime when a run is submitted and refuses the run if no rate covers it. Payslips show it as additions.

## Compensation

Selecting a current or former employee opens current compensation, its salary, all allowances and taxability, grade, bank details, TIN, tax status, SSNIT exemption, Tier 3 rate, effective dates and history. New compensation copies all current values while requiring an explicit new effective date. It supersedes the current record; it does not edit history in place. The save checks current evidence, employee eligibility and selected grade/range before writing. An unconfirmed effective-dated save requires checking history instead of repeating it.

Additions, deductions and annual tax reliefs retain every type/amount, description, recurrence/taxability and effective end date. Every page is read and validated before display or deletion; missing/duplicate identities and cross-employee rows are refused. Server paging is retained for full compensation history and a read-only record dialog exposes every historical field. Only the permission to read compensation is needed for viewing; the reference incorrectly required management permission for the whole page.

A one-off addition or deduction is taken once, by the first payroll that covers its date, so it has no end date. One marked "Every month" applies between its dates. Former staff can still receive additions and deductions for their final pay.

## Runs, approvals and payslips

The run register supports all statuses including draft `0`, server paging and draft creation for one month, with the end date worked out from the start. It retains all run totals. Dedicated details show generated payslips when permitted, original export viewers and approval history. Payslip pages and print preview retain all identity/period fields, every monetary summary field, the days paid, tax on bonus and overtime and every typed line item, including employer/tier-2/relief values omitted from the reference presentation.

State actions freeze evidence and reread status/totals before writes. Approve/reject also recheck the caller's actual pending assignment and block the requester from reviewing their own run. Approval reads complete active employee and payslip registers, checks unique employee identity and period/run ownership, rejects negative net pay or unreconciled payslips, compares complete coverage, accepts the final pay of people who have left, and reconciles every run summary total. The approval dialog requires `CanViewActiveEmployee` and `CanViewPayslip` alongside `CanApprovePayrollRun` for this verification.

The generic pending approval queue now routes payroll to the dedicated HR workflow; generic approve/reject buttons are disabled so those reconciliation checks cannot be bypassed. Direct payroll decisions invalidate their own list/detail/payslip tags as well as the generic approval cache behavior.

The server refuses a submission while someone it must pay has no salary, and names them. Until approval, Things to check lists final pay, earlier months that no longer match the records, and missing TIN or SSNIT numbers. A rejected draft can be submitted again, which replaces its payslips. Approval still blocks coverage differences, leaving out people who joined after the period. With `CanViewCompensation`, the run lists the pay changes it is the first to use and who entered them; whoever prepared the run or changed that pay cannot approve it. Bank advice is offered once the run is approved, and a refusal shows the server's reason. Process/paid is an explicit confirmed status change, does not transfer money and requires both approved status and the server-approved flag. Cancellation is refused for processed/cancelled runs.

The PAYE, SSNIT and Tier 2 and 3 returns are offered once the run is approved, and the annual PAYE return from the run register. They, bank advice and the payroll register request the actual existing `FileType=xlsx` contract. Their original bounded XLSX bytes open through the central read-only attachment viewer, with fresh access and session-identity checks. No external document service is connected. CSV from the current backend is not offered here the reference uses XLSX. Bank advice uses *current* compensation bank details rather than a period snapshot; the screen identifies this limitation before use.

## Verification and remaining scope

Focused configuration/compensation suites: 18 passing tests. Run/reconciliation/export suites: 13 passing tests before adding the generic-entry integration check. Web TypeScript passed and the production web build passed. Related generic approval regressions are being rerun after changing where payroll is decided. All business mutations are mocked; no real payroll, bank transfer, HR decision or deployment was performed.

Self-service own-payslip navigation is not introduced: the reference has no such page and the session profile has no employee ID to bind safely. The existing employee-ID endpoint needs a separate ownership contract review rather than guessing an employee ID from a user ID. Integrated live verification and target-screen checks remain pending while the running server still uses the old session-renewal implementation.

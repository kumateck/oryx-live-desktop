# Certificate of analysis: reading specification limits

When QC previews a product's certificate, each test is pre-marked Complies or Does not comply from its result and its specification (`shared/ard-view/raw-data/coa-compliance.ts`). The analyst confirms or changes every choice before generating the certificate.

## What the check understands (desktop #262, 17 November 2026)

| Specification | Rule |
| --- | --- |
| `NMT 120.0%`, `Not more than 2.0%`, `max 5`, `≤ 5`, `<= 5` | The result must not exceed the limit |
| `NLT 85%`, `Not less than 90.0%`, `min 1`, `≥ 1`, `>= 1` | The result must not fall below the limit |
| `NLT 90.0% and NMT 110.0%` | Both limits apply |
| `4.0 to 7.0`, `2 - 4` (no limit words) | The result must fall within the range |
| A result written as Complies / Does not comply | Taken as written |
| Anything else, such as a specification with no number | Marked "Review required: result cannot be assessed automatically" and left to the analyst |

Before this change, one-sided limits were not understood. They fell back to "Does not comply" with a review note, so the Amoximed assays (99.96 / 99.97 against NMT 120.0%, 91.68 / 90.15 against NLT 85%) showed as failing.

## Microbial counts, qualified results and undecided tests (22 December 2026)

A total viable count of `<10cfu/ml` against `100 cfu/ml (Maximum Acceptable count = 200cfu/ml)` was marked "Does not comply". The check did not read "Maximum Acceptable count =" as a limit, took 100 and 200 as a range, and dropped the `<`, so 10 was "below 100". Mold/yeast passed only because its two numbers were 10 and 20. The limits are now read in `shared/ard-view/raw-data/specification-limits.ts`.

| Specification or result | Rule |
| --- | --- |
| `100 cfu/ml (Maximum acceptable count = 200 cfu/ml)` | The stated maximum acceptable count, 200, governs |
| `100 cfu/ml`, `10² cfu/ml` with no maximum | Up to 100 complies; above it a person decides. The pharmacopoeia's factor of two is never assumed |
| `NMT 10² cfu/ml` | At most 100, as written |
| `< 0.5%`, `less than 5`, `> 5` | The limit itself does not comply |
| `100 mg per tablet, code 200` | Two numbers that nothing joins are not a range; a person decides |
| Result `<10`, `≤10`, `>200`, `≥200` | Every value it allows is within the limits: complies. None is: does not comply. Some are, such as `<250` against 200: a person decides |
| Result `Absent`, `Not detected`, `Present`, `Detected` | Compared with an absence or presence specification. An absence alone does not meet a specification that also sets a count |
| Result `TNTC` | Does not comply with a maximum |
| Result in another unit | mg, g and kg, or ml and l, are converted. `cfu/g` against `cfu/ml`, or `mg` against `%`, is left to a person. A result without a unit is taken in the specification's unit |

A CFU calculation answer is compared by its count, not by the plate average or dilution factor stored with it.

A test the check cannot decide has **neither choice selected**. The certificate cannot be generated until someone chooses, so nothing is saved as a failure by default.

A submitted certificate keeps its saved decisions. A pending one is corrected when its preparer opens **Edit COA**, which runs the check again, gives a reason and resubmits; the server keeps the change in the certificate's history. Decisions saved on approved certificates are not changed. Specifications with typed microbial limits are decided by the server, whatever the browser sent.

## Every sample counts

A formula with several samples (Sample 1, Sample 2, …) complies only when **every** sample's stored result meets the specification. Previously only the first sample was checked.

Results come from the stored, server-calculated values. A repaired field uses its recalculated result.

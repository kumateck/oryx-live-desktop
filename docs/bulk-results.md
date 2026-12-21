# Loading bulk results into a finished worksheet

The finished stage of a product can use the chemical results of its batch's bulk stage. On the finished test's
worksheet, "Load bulk results" fills in the inputs of the bulk worksheet. Nothing is saved until the analyst saves.

- Only the newest bulk test of the same batch is used, and only after QC has checked it (its certificate was generated
  and has not been returned or rejected).
- Only the questions assigned to the analyst are filled, and only chemical ones. Microbial tests are entered as usual.
- A question is matched when it is the same question on both worksheets. A formula or table must also have the same
  definition, so readings never go into a different calculation. The dialog lists what must be entered by hand and why.
- Answers already entered are replaced only when the analyst chooses to.
- "Save all answers" saves the loaded answers one after another through the normal draft save. Submission, checks,
  approval and the certificate are the same as for any other test. The answers belong to the analyst who saves them.

The worksheet record does not say that the inputs came from the bulk test. Where the laboratory's procedure requires it,
the analyst records the bulk AR number on the worksheet.

The bulk test is found with `GET /api/v1/qa/analytical-tests?batchManufacturingRecordId=`.

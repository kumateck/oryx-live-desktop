import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogBody, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AttachmentOpener } from "@/shared/attachments/attachment-opener";
import { useAccess } from "@/shared/auth/use-access";
import { readPayrollExport } from "../lib/read-export";
export function AnnualPayeDialog({ onClose }: { onClose: () => void }) {
  const { allowsNow } = useAccess();
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const valid = /^20\d\d$/.test(year);
  return (
    <Dialog open onOpenChange={(open) => (open ? undefined : onClose())}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Annual PAYE return</DialogTitle>
          <DialogDescription>Adds up every approved payroll whose period ends in the year, one line for each person paid.</DialogDescription>
        </DialogHeader>
        <DialogBody className="space-y-3">
          <Label htmlFor="paye-year">Year</Label>
          <Input id="paye-year" inputMode="numeric" maxLength={4} value={year} onChange={(event) => setYear(event.target.value.trim())} />
          {valid ? (
            <AttachmentOpener
              key={year}
              file={{ id: `annual-paye:${year}`, name: `Annual PAYE return ${year}.xlsx`, link: null, read: (signal) => readPayrollExport(year, "annualPaye", signal, allowsNow) }}
            />
          ) : (
            <p className="text-sm text-muted-foreground">Enter a year, such as 2026.</p>
          )}
        </DialogBody>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

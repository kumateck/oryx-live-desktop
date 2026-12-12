// @vitest-environment jsdom
import { cleanup,render,screen,waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach,expect,it } from "vitest";
import { SessionProvider } from "@/shared/auth/session-provider";
import { ApiProvider } from "@/shared/api/api-provider";
import { rememberSession,forgetSession,stubBackend } from "@/test/backend";
import { RosterOutcome } from "@/shared/shifts/roster-outcome";
import { useShiftCommand } from "./hooks/use-shift-command";
import { scheduleSchema,type Assignment } from "@/shared/shifts/contracts";
const id="01a152ee-6948-7e40-a0f0-8c01e2a43ea9";const employeeId="79e15fc7-4f91-45e3-abbb-330d35956510";
const schedule=scheduleSchema.parse({ id,scheduleName:"Tomorrow",startDate:"2099-01-05T00:00:00Z",endDate:"2099-01-06T00:00:00Z",frequency:0,departmentId:id,scheduleStatus:0,shiftType:[{ id,shiftName:"Day",startTime:"08:00 AM",endTime:"04:00 PM" }] });
const assignment:Assignment={ employees:[{ employeeId,firstName:"Staff" }],scheduleDate:schedule.startDate,shiftCategory:{ id,name:"A" },shiftType:{ shiftTypeId:id,shiftName:"Day" },shiftSchedule:{ scheduleId:id,startDate:schedule.startDate,endDate:schedule.endDate } };
function Probe() {
 const command=useShiftCommand(schedule,"assign",null,() => {});
 return <><button disabled={!command.allowed || command.busy} onClick={() => void command.run({ shiftScheduleId:id,shiftCategoryId:id,shiftTypeId:id,employeeIds:[employeeId] })}>Assign</button>{command.outcome ? <RosterOutcome result={command.outcome} /> : null}{command.error ? <p role="alert">{command.error}</p> : null}</>;
}
function open() {
 const backend=stubBackend({ permissions:["CanViewShiftSchedule","CanCreateShiftSchedule","CanViewEmployeeDetails","CanViewShiftCategories"] });const auth=backend.fetcher.getMockImplementation();
 const state={ schedule:structuredClone(schedule),available:true,partial:false,reported:true,writeStatus:200 };const writes:string[]=[];
 backend.fetcher.mockImplementation(async (input,init) => {
  if (!(input instanceof Request)) return auth ? auth(input,init) : new Response(null,{ status:500 });
  const url=new URL(input.url);const path=url.pathname;
  if (input.method === "POST") { writes.push(path);return state.writeStatus === 200 ? (state.reported ? Response.json({ assigned:[{ employeeId,name:"Staff",days:2,daysAway:1 }],skipped:[{ name:"Kofi Mensah",reason:"Not an active employee." }],holidaysOff:["2099-01-07T00:00:00Z"],removedShifts:0 }) : new Response(null,{ status:200 })) : Response.json({ errors:[{ code:"ShiftAssignment.NobodyAssigned",description:"Nobody was assigned. Staff: 56 hours in the week of 5 Jan 2099 is over the weekly limit of 40." }] },{ status:state.writeStatus }); }
  if (path.endsWith("/available")) return Response.json(state.available ? [{ employeeId,firstName:"Staff" }] : []);
  if (path.endsWith("/view")) return Response.json(!writes.length ? [] : state.partial ? [assignment] : [assignment,{ ...assignment,scheduleDate:schedule.endDate }]);
  if (path.includes("/shift-category/")) return Response.json({ id,name:"A" });
  if (path.endsWith(id)) return Response.json(state.schedule);
  return new Response(null,{ status:404 });
 });rememberSession();render(<SessionProvider><ApiProvider><Probe /></ApiProvider></SessionProvider>);return { state,writes };
}
afterEach(() => { cleanup();forgetSession(); });
const assign=async () => { await waitFor(() => expect(screen.getByRole("button").hasAttribute("disabled")).toBe(false));await userEvent.setup().click(screen.getByRole("button")); };
it("writes after the current schedule, category and availability checks, then says who was left out",async () => { const page=open();await assign();await waitFor(() => expect(page.writes).toHaveLength(1));await waitFor(() => expect(screen.getByRole("button").hasAttribute("disabled")).toBe(false));expect(screen.queryByRole("alert")).toBeNull();expect(screen.getByText("1 person rostered, 1 person left out.")).toBeTruthy();expect(screen.getByText("Not an active employee.",{ exact:false })).toBeTruthy();expect(screen.getByText(/1 day not rostered/)).toBeTruthy(); });
it.each(["stale","unavailable","partial","unreported","refused"] as const)("handles %s without silent success or write replay",async (kind) => {
 const page=open();if (kind === "stale") page.state.schedule={ ...schedule,scheduleName:"Changed" };if (kind === "unavailable") page.state.available=false;if (kind === "partial") page.state.partial=true;if (kind === "unreported") page.state.reported=false;if (kind === "refused") page.state.writeStatus=400;
 await assign();await screen.findByRole("alert");expect(page.writes).toHaveLength(kind === "stale" || kind === "unavailable" ? 0 : 1);
 if (kind === "refused") expect(screen.getByRole("alert").textContent).toContain("weekly limit of 40");
 if (kind === "partial" || kind === "unreported" || kind === "refused") { await assign();expect(page.writes).toHaveLength(1); }
});

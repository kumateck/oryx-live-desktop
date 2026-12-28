import { attendanceSettingsPermissions } from "@/shared/attendance/corrections-api";
import type { ModuleManifest } from "../contract";
export const manifest = { id: "attendance-settings", label: "Attendance settings", root: "/settings/attendance-settings", order: 96,
  access: { kind: "all", permissions: [attendanceSettingsPermissions.view] },
} satisfies ModuleManifest<"attendance-settings", "/settings/attendance-settings">;

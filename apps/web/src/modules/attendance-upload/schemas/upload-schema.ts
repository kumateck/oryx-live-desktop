import { z } from "zod";
export const attendanceFileSchema = z.object({ file: z.instanceof(File).nullable().refine((file): boolean => file !== null, "Choose an attendance workbook").refine((file) => !file || /\.xlsx$/i.test(file.name), "Choose an XLSX workbook. Legacy XLS files must be converted before upload.").refine((file) => !file || file.size <= 5 * 1024 * 1024, "The workbook must be 5 MB or smaller") });
export type AttendanceFileValues = z.infer<typeof attendanceFileSchema>;

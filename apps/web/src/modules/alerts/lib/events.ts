import { approvalRoutedEvent, eventLabels, eventValues as notificationValues } from "@/shared/notifications/event-catalog";
export { eventLabels };
// Approval confirmations are private to the requester.
export const eventValues = notificationValues.filter((value) => value !== approvalRoutedEvent);
export const eventOptions = eventValues.map((value) => ({ value: String(value), label: eventLabels[value] }));
export const channelOptions = [{ value: "0", label: "Email" }, { value: "1", label: "In-app" }] as const;

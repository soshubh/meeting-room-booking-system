import type { Booking } from "@/lib/types/employee";

export const formatDateTime = (value: string) =>
  new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(value));

export const toLocalInputValue = (value: string) => {
  const date = new Date(value);
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60000).toISOString().slice(0, 16);
};

export const toIso = (value: string) => new Date(value).toISOString();

export const statusClass = (value: string) =>
  String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-");

export type BookingPhase = "CANCELLED" | "COMPLETED" | "ONGOING" | "UPCOMING";

export const getBookingPhase = (booking: Booking): BookingPhase => {
  if (booking.status === "CANCELLED") {
    return "CANCELLED";
  }

  if (booking.status === "COMPLETED") {
    return "COMPLETED";
  }

  const now = Date.now();
  const start = new Date(booking.start_time).getTime();
  const end = new Date(booking.end_time).getTime();

  if (Number.isNaN(start) || Number.isNaN(end)) {
    return "UPCOMING";
  }

  if (end <= now) {
    return "COMPLETED";
  }

  if (start <= now && end > now) {
    return "ONGOING";
  }

  return "UPCOMING";
};

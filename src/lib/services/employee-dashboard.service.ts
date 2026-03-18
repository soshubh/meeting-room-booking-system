import { fetchAuthed } from "@/lib/client-auth";
import type {
  AvailabilityRoom,
  Booking,
  BookingPayload,
  Room,
} from "@/lib/types/employee";

export const employeeDashboardService = {
  getRooms: () => fetchAuthed<Room[]>("/api/rooms"),

  getMyBookings: () => fetchAuthed<Booking[]>("/api/my-bookings"),

  getAvailability: (startIso: string, endIso: string) =>
    fetchAuthed<AvailabilityRoom[]>(
      `/api/rooms/availability?start=${encodeURIComponent(startIso)}&end=${encodeURIComponent(endIso)}`,
    ),

  createBooking: (payload: BookingPayload) =>
    fetchAuthed("/api/bookings", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  updateBooking: (bookingId: string, payload: BookingPayload) =>
    fetchAuthed(`/api/bookings/${bookingId}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),

  cancelBooking: (bookingId: string) =>
    fetchAuthed(`/api/bookings/${bookingId}?source=WEB`, { method: "DELETE" }),
};

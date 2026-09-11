"use client";

import { useState } from "react";
import { toast } from "sonner";
import type { Booking, BookingEditForm } from "@/lib/types/employee";
import { toIso, toLocalInputValue } from "@/lib/utils/employee";
import { previewRooms, previewBookings, previewAvailabilityStart, previewAvailabilityEnd } from "./mock-data";

// All changes stay in this mounted page and reset on refresh.
export function usePreviewDashboard() {
  const rooms = previewRooms;
  const [previewNow] = useState(() => Date.now());
  const [bookings, setBookings] = useState(previewBookings);
  const [availabilityStart, setAvailabilityStart] = useState(previewAvailabilityStart);
  const [availabilityEnd, setAvailabilityEnd] = useState(previewAvailabilityEnd);
  const [editForm, setEditForm] = useState<BookingEditForm | null>(null);
  const validation = (start: string, end: string) => {
    if (!start || !end) return "Select start and end time first";
    const from = Date.parse(start);
    const until = Date.parse(end);
    if (!Number.isFinite(from) || !Number.isFinite(until)) return "Select valid dates";
    if (until - from < 5 * 60_000) return "Keep at least a 5-minute gap.";
    if (from < previewNow - 5 * 60_000) return "You can not book in the past.";
    return "";
  };
  const availabilityValidationMessage = availabilityStart && availabilityEnd
    ? validation(availabilityStart, availabilityEnd) : "";
  const overlaps = (booking: Booking, start: string, end: string) =>
    booking.status === "ACTIVE" && Date.parse(booking.start_time) < Date.parse(end)
    && Date.parse(booking.end_time) > Date.parse(start);
  const availabilitySelectionHasBookingConflict = bookings.some((booking) =>
    overlaps(booking, availabilityStart, availabilityEnd));
  const availability = !availabilityStart || !availabilityEnd || availabilityValidationMessage ? [] : rooms.map((room) => {
    const booked = bookings.some((booking) => booking.room_id === room.id && overlaps(booking, availabilityStart, availabilityEnd));
    return { ...room, is_available: room.status === "ACTIVE" && !booked,
      availability_status: room.status !== "ACTIVE" ? room.status : booked ? "BOOKED" : "AVAILABLE" };
  });
  const closeEdit = () => setEditForm(null);

  return {
    rooms, bookings, availability, availabilityStart, availabilityEnd,
    availabilityValidationMessage, availabilitySelectionHasBookingConflict,
    availabilityLockedMessage: availabilitySelectionHasBookingConflict ? "You already have a booking for this time. Look for another time." : "",
    bookingRequestInFlight: false, pendingCancelBookingId: null,
    loadingAvailability: false, savingBooking: false, isEditOpen: editForm !== null,
    editForm, setEditForm, setAvailabilityStart, setAvailabilityEnd, closeEdit,
    clearAvailability: () => { setAvailabilityStart(""); setAvailabilityEnd(""); },
    openEdit: (booking: Booking) => setEditForm({ id: booking.id, room_id: booking.room_id ?? "",
      start_time: toLocalInputValue(booking.start_time), end_time: toLocalInputValue(booking.end_time) }),
    bookRoom: (roomId: string) => {
      const error = validation(availabilityStart, availabilityEnd);
      if (error) { toast.error(error); return; }
      const room = availability.find((item) => item.id === roomId && item.is_available);
      if (!room || availabilitySelectionHasBookingConflict) return;
      setBookings((current) => [...current, { id: crypto.randomUUID(), room_id: roomId,
        start_time: toIso(availabilityStart), end_time: toIso(availabilityEnd),
        created_at: new Date().toISOString(), status: "ACTIVE", source: "WEB", rooms: room }]);
      toast.success("Preview booking created — sample data only");
    },
    cancelBooking: (id: string) => {
      setBookings((current) => current.map((booking) => booking.id === id ? { ...booking, status: "CANCELLED" } : booking));
      toast.success("Preview booking cancelled");
    },
    saveEdit: async () => {
      if (!editForm) return;
      const error = validation(editForm.start_time, editForm.end_time);
      if (error) { toast.error(error); return; }
      const room = rooms.find((item) => item.id === editForm.room_id && item.status === "ACTIVE");
      if (!room) { toast.error("Select an active room"); return; }
      if (bookings.some((booking) => booking.id !== editForm.id && overlaps(booking, editForm.start_time, editForm.end_time))) {
        toast.error("You already have a booking for this time."); return;
      }
      setBookings((current) => current.map((booking) => booking.id === editForm.id ? {
        ...booking, room_id: room.id, rooms: room, start_time: toIso(editForm.start_time), end_time: toIso(editForm.end_time),
      } : booking));
      closeEdit();
      toast.success("Preview booking updated");
    },
  };
}

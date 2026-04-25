export type BookingPhase = "CANCELLED" | "COMPLETED" | "ONGOING" | "UPCOMING";

type BookingPhaseInput = {
  status: "ACTIVE" | "CANCELLED" | "COMPLETED";
  start_time: string;
  end_time: string;
};

export const getBookingPhase = (booking: BookingPhaseInput): BookingPhase => {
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

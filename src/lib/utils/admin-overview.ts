// ─── Types ────────────────────────────────────────────────────────────────────

export type BookingStatus = "ACTIVE" | "CANCELLED" | "COMPLETED";
export type RoomStatus = "ACTIVE" | "INACTIVE" | "MAINTENANCE";

export type Booking = {
  id: string;
  room_id: string | null;
  room_name_snapshot?: string | null;
  room_capacity_snapshot?: number | null;
  user_id: string;
  start_time: string; // timestamptz ISO string
  end_time: string;
  status: BookingStatus;
  source: "WEB" | "SLACK" | "ADMIN";
  created_at?: string;
  updated_at?: string;
};

export type Room = {
  id: string;
  name: string;
  capacity: number;
  status: RoomStatus;
};

export type User = {
  id: string;
  name: string;
  email: string;
};

export type MinuteBookingPoint = {
  minute: number;
  label: string;
  count: number;
};

export type RoomStatusSlice = {
  label: string;
  count: number;
  color: string;
};

export type RoomCounts = {
  total: number;
  active: number;
  inactive: number;
  maintenance: number;
  available: number;
  booked: number;
};

export type EnrichedBooking = {
  id: string;
  roomName: string;
  userName: string;
  startTime: Date;
  endTime: Date;
  status: BookingStatus;
  source: string;
  durationMinutes: number;
  rawBooking?: Booking;
};

// ─── Date helpers ─────────────────────────────────────────────────────────────

function dayBounds(date: Date): { start: number; end: number } {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  const end = new Date(date);
  end.setHours(23, 59, 59, 999);
  return { start: start.getTime(), end: end.getTime() };
}

function minuteLabel(totalMinutes: number): string {
  const hour = Math.floor(totalMinutes / 60);
  const minute = totalMinutes % 60;
  const suffix = hour < 12 ? "am" : "pm";
  const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
  const displayMinute = minute.toString().padStart(2, "0");

  return `${displayHour}:${displayMinute}${suffix}`;
}

// ─── Existing helpers ─────────────────────────────────────────────────────────

export function getBookingsForDate(bookings: Booking[], date: Date): Booking[] {
  const { start, end } = dayBounds(date);
  return bookings.filter((b) => {
    const t = new Date(b.start_time).getTime();
    return t >= start && t <= end;
  });
}

export function getMinuteBookingData(
  bookings: Booking[],
  date: Date,
): MinuteBookingPoint[] {
  const { start, end } = dayBounds(date);
  const BUCKET_MINUTES = 5;
  const dayBookings = bookings.filter((booking) => {
    const activityTime = new Date(booking.created_at || booking.start_time).getTime();
    return (
      booking.status !== "CANCELLED" &&
      activityTime >= start &&
      activityTime <= end
    );
  });

  return Array.from({ length: (24 * 60) / BUCKET_MINUTES }, (_, index) => {
    const minute = index * BUCKET_MINUTES;
    const slotStart = new Date(date);
    slotStart.setHours(0, minute, 0, 0);
    const slotEnd = new Date(slotStart);
    slotEnd.setMinutes(slotEnd.getMinutes() + BUCKET_MINUTES);

    const slotStartTime = slotStart.getTime();
    const slotEndTime = slotEnd.getTime() - 1;

    const count = dayBookings.filter((booking) => {
      const activityTime = new Date(
        booking.created_at || booking.start_time,
      ).getTime();
      return activityTime >= slotStartTime && activityTime <= slotEndTime;
    }).length;

    return {
      minute,
      label: minuteLabel(minute),
      count,
    };
  });
}

// ─── New helpers ──────────────────────────────────────────────────────────────

export function getOverviewRoomCounts(
  rooms: Room[],
  bookings: Booking[],
  date: Date,
): RoomCounts {
  const activeBookingRoomIds = new Set(
    getBookingsForDate(bookings, date)
      .filter((b) => b.status === "ACTIVE")
      .filter((b): b is Booking & { room_id: string } => Boolean(b.room_id))
      .map((b) => b.room_id),
  );

  const active = rooms.filter((r) => r.status === "ACTIVE").length;
  const inactive = rooms.filter((r) => r.status === "INACTIVE").length;
  const maintenance = rooms.filter((r) => r.status === "MAINTENANCE").length;
  const booked = rooms.filter(
    (r) => r.status === "ACTIVE" && activeBookingRoomIds.has(r.id),
  ).length;

  return {
    total: rooms.length,
    active,
    inactive,
    maintenance,
    booked,
    available: active - booked,
  };
}

export function getRoomStatusSlices(
  rooms: Room[],
  bookings: Booking[],
  date: Date,
): RoomStatusSlice[] {
  const counts = getOverviewRoomCounts(rooms, bookings, date);
  return [
    { label: "Available", count: counts.available, color: "var(--success)" },
    { label: "Booked", count: counts.booked, color: "var(--brand)" },
    {
      label: "Maintenance",
      count: counts.maintenance,
      color: "var(--warning)",
    },
    { label: "Inactive", count: counts.inactive, color: "#c2c2c2" },
  ];
}

export function getEnrichedBookingsForDate(
  bookings: Booking[],
  rooms: Room[],
  users: User[],
  date: Date,
): EnrichedBooking[] {
  const roomMap = new Map(rooms.map((r) => [r.id, r.name]));
  const userMap = new Map(users.map((u) => [u.id, u.name]));

  return getBookingsForDate(bookings, date)
    .map((b) => ({
      id: b.id,
      roomName:
        (b.room_id ? roomMap.get(b.room_id) : null) ??
        b.room_name_snapshot ??
        "Deleted room",
      userName: userMap.get(b.user_id) ?? "Unknown user",
      startTime: new Date(b.start_time),
      endTime: new Date(b.end_time),
      status: b.status,
      source: b.source,
      durationMinutes: Math.round(
        (new Date(b.end_time).getTime() - new Date(b.start_time).getTime()) /
          60_000,
      ),
      rawBooking: b,
    }))
    .sort((a, b) => a.startTime.getTime() - b.startTime.getTime());
}

export function getOngoingCount(enriched: EnrichedBooking[]): number {
  const now = Date.now();
  return enriched.filter(
    (b) =>
      b.status === "ACTIVE" &&
      b.startTime.getTime() <= now &&
      b.endTime.getTime() >= now,
  ).length;
}

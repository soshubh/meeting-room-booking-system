"use client";

import type { AdminBooking, AdminRoom, AdminUser } from "@/lib/types/admin";
import type { EnrichedBooking } from "@/lib/utils/admin-overview";

type AdminBookingsTableProps = {
  bookings: Array<AdminBooking | EnrichedBooking>;
  users?: AdminUser[];
  rooms?: AdminRoom[];
  loading?: boolean;
  onEdit?: (booking: AdminBooking) => void;
  onCancel?: (bookingId: string) => void;
};

type BookingRow = {
  id: string;
  roomName: string;
  userName: string;
  startTime: Date;
  endTime: Date;
  status: "ACTIVE" | "CANCELLED" | "COMPLETED";
  source: string;
  durationMinutes: number;
  rawBooking?: AdminBooking;
};

function isEnrichedBooking(
  booking: AdminBooking | EnrichedBooking,
): booking is EnrichedBooking {
  return "startTime" in booking && booking.startTime instanceof Date;
}

function normalizeBooking(
  booking: AdminBooking | EnrichedBooking,
  users: AdminUser[],
  rooms: AdminRoom[],
): BookingRow {
  if (isEnrichedBooking(booking)) {
    return {
      id: booking.id,
      roomName: booking.roomName,
      userName: booking.userName,
      startTime: booking.startTime,
      endTime: booking.endTime,
      status: booking.status,
      source: booking.source,
      durationMinutes: booking.durationMinutes,
      rawBooking: undefined,
    };
  }

  const startTime = new Date(booking.start_time);
  const endTime = new Date(booking.end_time);

  return {
    id: booking.id,
    roomName:
      (booking.room_id
        ? rooms.find((room) => room.id === booking.room_id)?.name
        : null) ??
      booking.room_name_snapshot ??
      "Deleted room",
    userName: users.find((user) => user.id === booking.user_id)?.name ?? booking.user_id,
    startTime,
    endTime,
    status: booking.status,
    source: booking.source,
    durationMinutes: Math.max(
      0,
      Math.round((endTime.getTime() - startTime.getTime()) / 60_000),
    ),
    rawBooking: booking,
  };
}

function fmtTime(date: Date): string {
  return date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

function fmtDuration(mins: number): string {
  if (mins < 60) return `${mins}m`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

function effectiveStatus(row: BookingRow): "ONGOING" | BookingRow["status"] {
  const now = Date.now();

  if (
    row.status === "ACTIVE" &&
    !Number.isNaN(row.startTime.getTime()) &&
    !Number.isNaN(row.endTime.getTime()) &&
    row.startTime.getTime() <= now &&
    row.endTime.getTime() >= now
  ) {
    return "ONGOING";
  }

  return row.status;
}

const BADGE: Record<string, { label: string; cls: string }> = {
  ONGOING: { label: "Ongoing", cls: "booking-card__status--ongoing" },
  ACTIVE: { label: "Upcoming", cls: "booking-card__status--upcoming" },
  COMPLETED: { label: "Completed", cls: "booking-card__status--completed" },
  CANCELLED: { label: "Cancelled", cls: "booking-card__status--cancelled" },
};

export function AdminBookingsTable({
  bookings,
  users = [],
  rooms = [],
  loading,
  onEdit,
  onCancel,
}: AdminBookingsTableProps) {
  if (loading) {
    return <p className="admin-bookings-table__empty">Loading…</p>;
  }

  if (bookings.length === 0) {
    return <p className="admin-bookings-table__empty">No bookings found.</p>;
  }

  const rows = bookings.map((booking) => normalizeBooking(booking, users, rooms));
  const showActions = Boolean(onEdit && onCancel);

  return (
    <div className="admin-bookings-table">
      <table className="admin-bookings-table__table">
        <thead>
          <tr>
            <th>Room</th>
            <th>Booked by</th>
            <th>Time</th>
            <th>Duration</th>
            <th>Source</th>
            <th>Status</th>
            {showActions ? <th>Actions</th> : null}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const status = effectiveStatus(row);
            const badge = BADGE[status] ?? {
              label: status,
              cls: "booking-card__status--completed",
            };

            return (
              <tr key={row.id}>
                <td className="admin-bookings-table__room">{row.roomName}</td>
                <td>{row.userName}</td>
                <td className="admin-bookings-table__time">
                  {fmtTime(row.startTime)}–{fmtTime(row.endTime)}
                </td>
                <td>{fmtDuration(row.durationMinutes)}</td>
                <td>
                  <span className="admin-bookings-table__source">{row.source}</span>
                </td>
                <td>
                  <span className={`booking-card__status ${badge.cls}`}>
                    {badge.label}
                  </span>
                </td>
                {showActions ? (
                  <td>
                    <div className="admin-table__actions">
                      <button
                        type="button"
                        className="button button--outline"
                        onClick={() => row.rawBooking && onEdit?.(row.rawBooking)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="button button--outline"
                        onClick={() => onCancel?.(row.id)}
                      >
                        Cancel
                      </button>
                    </div>
                  </td>
                ) : null}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

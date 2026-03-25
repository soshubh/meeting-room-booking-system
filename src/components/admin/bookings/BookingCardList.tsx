"use client";

import { BookingCard } from "@/components/admin/bookings/BookingCard";
import type { AdminBooking, AdminRoom, AdminUser } from "@/lib/types/admin";
import type { EnrichedBooking } from "@/lib/utils/admin-overview";

type BookingCardListProps = {
  bookings: Array<AdminBooking | EnrichedBooking>;
  users?: AdminUser[];
  rooms?: AdminRoom[];
  loading?: boolean;
  onEdit?: (booking: AdminBooking) => void;
  onCancel?: (bookingId: string) => void;
  emptyMessage?: string;
};

type BookingRow = {
  id: string;
  roomName: string;
  userName: string;
  startTime: Date;
  endTime: Date;
  status: "ACTIVE" | "CANCELLED" | "COMPLETED";
  effectiveStatus: "ONGOING" | "UPCOMING" | "CANCELLED" | "COMPLETED";
  source: string;
  durationMinutes: number;
  createdAt?: Date;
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
    let effectiveStatus: BookingRow["effectiveStatus"];
    if (booking.status === "CANCELLED") effectiveStatus = "CANCELLED";
    else if (booking.status === "COMPLETED") effectiveStatus = "COMPLETED";
    else if (
      !Number.isNaN(booking.startTime.getTime()) &&
      !Number.isNaN(booking.endTime.getTime()) &&
      booking.startTime.getTime() <= Date.now() &&
      booking.endTime.getTime() >= Date.now()
    )
      effectiveStatus = "ONGOING";
    else effectiveStatus = "UPCOMING";

    return {
      id: booking.id,
      roomName: booking.roomName,
      userName: booking.userName,
      startTime: booking.startTime,
      endTime: booking.endTime,
      status: booking.status,
      effectiveStatus,
      source: booking.source,
      durationMinutes: booking.durationMinutes,
      rawBooking: undefined,
    };
  }

  const startTime = new Date(booking.start_time);
  const endTime = new Date(booking.end_time);
  const now = Date.now();

  let effectiveStatus: BookingRow["effectiveStatus"];
  if (booking.status === "CANCELLED") effectiveStatus = "CANCELLED";
  else if (booking.status === "COMPLETED") effectiveStatus = "COMPLETED";
  else if (
    !Number.isNaN(startTime.getTime()) &&
    !Number.isNaN(endTime.getTime()) &&
    startTime.getTime() <= now &&
    endTime.getTime() >= now
  )
    effectiveStatus = "ONGOING";
  else effectiveStatus = "UPCOMING";

  return {
    id: booking.id,
    roomName:
      (booking.room_id
        ? rooms.find((r) => r.id === booking.room_id)?.name
        : null) ??
      booking.room_name_snapshot ??
      "Deleted room",
    userName:
      users.find((u) => u.id === booking.user_id)?.name ?? booking.user_id,
    startTime,
    endTime,
    status: booking.status,
    effectiveStatus,
    source: booking.source,
    durationMinutes: Math.max(
      0,
      Math.round((endTime.getTime() - startTime.getTime()) / 60_000),
    ),
    createdAt: booking.created_at ? new Date(booking.created_at) : undefined,
    rawBooking: booking,
  };
}

function BookingCardSkeleton() {
  return (
    <div className="a-card a-card--row">
      <div className="a-card__body a-booking-card-list__skeleton">
        <div className="a-card__header">
          <div className="a-booking-card-list__skeleton-copy">
            <div className="a-card__skeleton-line a-booking-card-list__skeleton-line--title" />
            <div className="a-card__skeleton-line a-booking-card-list__skeleton-line--subtitle" />
          </div>
          <div className="a-card__skeleton-line a-booking-card-list__skeleton-line--status" />
        </div>
        <div className="a-booking-card-list__skeleton-row">
          <div className="a-card__skeleton-line a-booking-card-list__skeleton-line--time" />
          <div className="a-card__skeleton-line a-booking-card-list__skeleton-line--arrow" />
          <div className="a-card__skeleton-line a-booking-card-list__skeleton-line--time" />
          <div className="a-card__skeleton-line a-booking-card-list__skeleton-line--duration" />
          <div className="a-card__skeleton-line a-booking-card-list__skeleton-line--date" />
        </div>
        <div className="a-card__skeleton-badge a-booking-card-list__skeleton-badge" />
      </div>
    </div>
  );
}

export function BookingCardList({
  bookings,
  users = [],
  rooms = [],
  loading,
  onEdit,
  onCancel,
  emptyMessage = "No bookings found.",
}: BookingCardListProps) {
  if (loading) {
    return (
      <div className="a-list">
        {Array.from({ length: 6 }).map((_, i) => (
          <BookingCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (bookings.length === 0) {
    return (
      <div className="a-list__empty">
        {emptyMessage}
      </div>
    );
  }

  const rows = bookings.map((b) => normalizeBooking(b, users, rooms));

  return (
    <div className="a-list">
      {rows.map((row) => (
        <BookingCard
          key={row.id}
          booking={row}
          onEdit={onEdit}
          onCancel={onCancel}
        />
      ))}
    </div>
  );
}

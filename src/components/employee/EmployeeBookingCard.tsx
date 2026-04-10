"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Booking, Room } from "@/lib/types/employee";
import { formatDateTime, getBookingPhase } from "@/lib/utils/employee";

type EmployeeBookingCardProps = {
  booking: Booking;
  room?: Room;
  pendingCancel?: boolean;
  onEdit: (booking: Booking) => void;
  onCancel: (bookingId: string) => void;
};

const sourceLabel: Record<Booking["source"], string> = {
  SLACK: "Slack",
  WEB: "website",
  ADMIN: "admin panel",
};

export function EmployeeBookingCard({
  booking,
  room,
  pendingCancel = false,
  onEdit,
  onCancel,
}: EmployeeBookingCardProps) {
  const phase = getBookingPhase(booking);
  const showActions = phase === "ONGOING" || phase === "UPCOMING";
  const badgeLabel = pendingCancel ? "CANCELLING" : phase;
  const amenities =
    room?.amenities?.map((item) => item.name).join(", ") || "None";
  const bookedAt = formatDateTime(booking.created_at || booking.start_time);
  const sourceText = `Booked from ${sourceLabel[booking.source]} at ${bookedAt}`;
  const statusClass =
    badgeLabel === "CANCELLING"
      ? "booking-card__status--cancelling"
      : badgeLabel === "ONGOING"
      ? "booking-card__status--ongoing"
      : badgeLabel === "UPCOMING"
        ? "booking-card__status--upcoming"
        : badgeLabel === "CANCELLED"
          ? "booking-card__status--cancelled"
          : "booking-card__status--completed";

  return (
    <article className={`booking-card${pendingCancel ? " booking-card--cancelling" : ""}`}>
      <header className="flex items-start justify-between gap-2">
        <div>
          <h3 className="booking-card__room-name">
            {booking.rooms?.name || booking.room_name_snapshot || "Deleted room"}
          </h3>
          <div className="booking-card__room-hover">
            <span className="booking-card__hover-label">Room details</span>
            <span className="booking-card__hover-text">
              Amenities: {amenities}
            </span>
          </div>
        </div>
        <Badge className={`booking-card__status ${statusClass}`}>
          {badgeLabel}
        </Badge>
      </header>

      <div className="booking-card__time">
        <svg
          width="13"
          height="13"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
        <span className="booking-card__time-text">
          {formatDateTime(booking.start_time)}
          <span className="booking-card__arrow">→</span>
          {formatDateTime(booking.end_time)}
        </span>
      </div>

      <p className="booking-card__source">{sourceText}</p>

      {showActions ? (
        <div className="booking-card__actions">
          <Button
            variant="outline"
            type="button"
            className="rounded-full"
            disabled={pendingCancel}
            onClick={() => onEdit(booking)}
          >
            Edit
          </Button>
          <Button
            variant="destructive"
            type="button"
            className="rounded-full"
            disabled={pendingCancel}
            onClick={() => onCancel(booking.id)}
          >
            {pendingCancel ? "Cancelling..." : "Cancel"}
          </Button>
        </div>
      ) : null}
    </article>
  );
}

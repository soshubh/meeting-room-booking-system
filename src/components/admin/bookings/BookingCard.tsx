"use client";

import type { AdminBooking } from "@/lib/types/admin";

type BookingCardProps = {
  booking: {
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
  onEdit?: (booking: AdminBooking) => void;
  onCancel?: (bookingId: string) => void;
};

function fmtTime(date: Date): string {
  return date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

function fmtDate(date: Date): string {
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function fmtDuration(mins: number): string {
  if (mins < 60) return `${mins}m`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

const statusConfig: Record<
  BookingCardProps["booking"]["effectiveStatus"],
  { label: string; className: string }
> = {
  ONGOING: {
    label: "Ongoing",
    className: "a-booking-card__status--ongoing",
  },
  UPCOMING: {
    label: "Upcoming",
    className: "a-booking-card__status--upcoming",
  },
  CANCELLED: {
    label: "Cancelled",
    className: "a-booking-card__status--cancelled",
  },
  COMPLETED: {
    label: "Completed",
    className: "a-booking-card__status--completed",
  },
};

const sourceConfig: Record<string, string> = {
  WEB: "a-booking-card__source--web",
  ADMIN: "a-booking-card__source--admin",
  SLACK: "a-booking-card__source--slack",
};

export function BookingCard({ booking, onEdit, onCancel }: BookingCardProps) {
  const cfg = statusConfig[booking.effectiveStatus];
  const showEdit = Boolean(onEdit && booking.rawBooking);
  const showCancel =
    Boolean(onCancel) &&
    (booking.effectiveStatus === "ONGOING" ||
      booking.effectiveStatus === "UPCOMING");

  return (
    <article className="a-card a-card--row a-card--interactive">
      <div className="a-card__body">
        <div className="a-card__header">
          <div className="a-card__copy">
            <span className="a-card__title">{booking.roomName}</span>
            <span className="a-card__subtitle">{booking.userName}</span>
          </div>
          <div className={`a-booking-card__status ${cfg.className}`}>
            <span className="a-booking-card__status-dot" />
            {cfg.label}
          </div>
        </div>

        <div className="a-card__meta">
          <span className="a-card__label">For</span>
          <span className="a-card__value">{fmtTime(booking.startTime)}</span>
          <span className="a-card__separator">→</span>
          <span className="a-card__value">{fmtTime(booking.endTime)}</span>
          <span className="a-card__separator">·</span>
          <span>{fmtDuration(booking.durationMinutes)}</span>
          <span className="a-card__separator">·</span>
          <span>{fmtDate(booking.startTime)}</span>
        </div>

        {booking.createdAt && (
          <div className="a-card__meta">
            <span className="a-card__label">On</span>
            <span className="a-card__value">{fmtTime(booking.createdAt)}</span>
            <span className="a-card__separator">·</span>
            <span>{fmtDate(booking.createdAt)}</span>
          </div>
        )}

        <div className="a-card__footer">
          <span
            className={`a-booking-card__source ${sourceConfig[booking.source] ?? "a-booking-card__source--default"}`}
          >
            {booking.source}
          </span>

          {(showEdit || showCancel) && (
            <div className="a-card__actions">
              {showEdit && (
                <button
                  type="button"
                  onClick={() =>
                    booking.rawBooking && onEdit?.(booking.rawBooking)
                  }
                  className="a-card__action a-card__action--quiet"
                >
                  Edit
                </button>
              )}
              {showCancel && (
                <button
                  type="button"
                  onClick={() => onCancel?.(booking.id)}
                  className="a-card__action a-card__action--danger"
                >
                  Cancel
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

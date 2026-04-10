"use client";

import { Button } from "@/components/ui/button";
import type { AvailabilityRoom } from "@/lib/types/employee";

type EmployeeRoomCardProps = {
  room: AvailabilityRoom;
  onBook: (roomId: string) => void;
  availableUntil?: string;
  interactionDisabled?: boolean;
};

function RoomStateBadge({ room }: { room: AvailabilityRoom }) {
  const state =
    room.status === "MAINTENANCE"
      ? {
          label: "MAINTENANCE",
          bg: "var(--warning-soft)",
          fg: "var(--warning)",
        }
      : room.status === "INACTIVE"
        ? {
            label: "INACTIVE",
            bg: "var(--panel-alt)",
            fg: "var(--muted)",
          }
        : room.is_available
          ? {
              label: "AVAILABLE",
              bg: "var(--success-soft)",
              fg: "var(--success)",
            }
          : {
              label: "BOOKED",
              bg: "var(--danger-soft)",
              fg: "var(--danger)",
            };

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        padding: "4px 10px",
        borderRadius: 999,
        fontSize: "0.72rem",
        fontWeight: 700,
        letterSpacing: "0.04em",
        background: state.bg,
        color: state.fg,
      }}
    >
      {state.label}
    </span>
  );
}

export function EmployeeRoomCard({
  room,
  onBook,
  availableUntil,
  interactionDisabled = false,
}: EmployeeRoomCardProps) {
  const isBookable = room.is_available && !interactionDisabled;
  const cardClassName = [
    "room-card",
    interactionDisabled ? "room-card--selection-locked" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <article
      className={cardClassName}
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 12,
        padding: 18,
        borderRadius: 16,
        opacity: interactionDisabled ? 1 : isBookable ? 1 : 0.72,
      }}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3
            className="font-bold text-sm"
            style={{ color: "var(--text)", marginBottom: 2 }}
          >
            {room.name}
          </h3>
        </div>
        <RoomStateBadge room={room} />
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <p
            className="text-xs font-semibold uppercase tracking-wider"
            style={{ color: "var(--muted)" }}
          >
            Capacity
          </p>
          <p className="text-sm font-bold" style={{ color: "var(--text)" }}>
            {room.capacity}
          </p>
        </div>
      </div>

      {room.amenities.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {room.amenities.map((amenity) => (
            <span
              key={amenity.name}
              style={{
                padding: "3px 8px",
                borderRadius: 999,
                fontSize: "0.72rem",
                fontWeight: 600,
                border: "1px solid var(--line)",
                color: "var(--muted)",
              }}
            >
              {amenity.name}
            </span>
          ))}
        </div>
      ) : null}

      {availableUntil && (
        <p
          style={{
            fontSize: "0.75rem",
            color: room.is_available ? "var(--success)" : "var(--muted)",
            display: "flex",
            alignItems: "center",
            gap: 5,
          }}
        >¸
          <span
            style={{
              width: 6,
              height: 6,
              borderRadius: "50%",
              flexShrink: 0,
              background: room.is_available
                ? "var(--success)"
                : "var(--danger)",
              display: "inline-block",
            }}
          />
          {room.is_available
            ? `Free until ${availableUntil}`
            : `Busy until ${availableUntil}`}
        </p>
      )}

      <Button
        type="button"
        disabled={!isBookable}
        onClick={() => onBook(room.id)}
        variant={isBookable ? "default" : "outline"}
      >
        {interactionDisabled
          ? "Already booked"
          : room.is_available
            ? "Book this room"
            : "Unavailable"}
      </Button>
    </article>
  );
}

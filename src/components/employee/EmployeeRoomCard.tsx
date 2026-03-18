"use client";

import { Button } from "@/components/ui/button";
import type { AvailabilityRoom } from "@/lib/types/employee";

type EmployeeRoomCardProps = {
  room: AvailabilityRoom;
  onBook: (roomId: string) => void;
};

function AvailabilityBadge({ room }: { room: AvailabilityRoom }) {
  const isAvailable = room.is_available;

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
        background: isAvailable ? "var(--success-soft)" : "var(--danger-soft)",
        color: isAvailable ? "var(--success)" : "var(--danger)",
      }}
    >
      {isAvailable ? "AVAILABLE" : "BOOKED"}
    </span>
  );
}

function RoomStatusBadge({ status }: { status: AvailabilityRoom["status"] }) {
  const colorByStatus: Record<AvailabilityRoom["status"], { bg: string; fg: string }> = {
    ACTIVE: { bg: "var(--success-soft)", fg: "var(--success)" },
    INACTIVE: { bg: "var(--panel-alt)", fg: "var(--muted)" },
    MAINTENANCE: { bg: "var(--warning-soft)", fg: "var(--warning)" },
  };

  const colors = colorByStatus[status];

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
        background: colors.bg,
        color: colors.fg,
      }}
    >
      {status}
    </span>
  );
}

export function EmployeeRoomCard({ room, onBook }: EmployeeRoomCardProps) {
  return (
    <article
      className="room-card"
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 12,
        padding: 18,
        borderRadius: 16,
        opacity: room.is_available ? 1 : 0.72,
      }}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-bold text-sm" style={{ color: "var(--text)", marginBottom: 2 }}>
            {room.name}
          </h3>
          <p className="text-xs" style={{ color: "var(--muted)" }}>
            {room.location}
          </p>
        </div>
        <div className="flex flex-col items-end gap-1.5">
          <AvailabilityBadge room={room} />
          <RoomStatusBadge status={room.status} />
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 6,
        }}
      >
        <div
          style={{
            padding: "8px 10px",
            borderRadius: 10,
            background: "var(--panel-alt)",
            border: "1px solid var(--line)",
          }}
        >
          <p
            className="text-xs font-semibold uppercase tracking-wider mb-1"
            style={{ color: "var(--muted)" }}
          >
            Capacity
          </p>
          <p className="text-sm font-bold" style={{ color: "var(--text)" }}>
            {room.capacity}
          </p>
        </div>
        <div
          style={{
            padding: "8px 10px",
            borderRadius: 10,
            background: "var(--panel-alt)",
            border: "1px solid var(--line)",
          }}
        >
          <p
            className="text-xs font-semibold uppercase tracking-wider mb-1"
            style={{ color: "var(--muted)" }}
          >
            Amenities
          </p>
          <p className="text-sm font-bold" style={{ color: "var(--text)" }}>
            {room.amenities.length}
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
                background: "var(--panel-alt)",
                border: "1px solid var(--line)",
                color: "var(--muted)",
              }}
            >
              {amenity.name}
            </span>
          ))}
        </div>
      ) : null}

      <Button
        type="button"
        disabled={!room.is_available}
        onClick={() => onBook(room.id)}
        className="mt-auto w-full rounded-full font-semibold"
        variant={room.is_available ? "default" : "outline"}
      >
        {room.is_available ? "Book this room" : "Unavailable"}
      </Button>
    </article>
  );
}


"use client";

import { EmployeeRoomCard } from "@/components/employee/EmployeeRoomCard";
import type { AvailabilityRoom } from "@/lib/types/employee";

type EmployeeRoomListProps = {
  rooms: AvailabilityRoom[];
  onBook: (roomId: string) => void;
};

export function EmployeeRoomList({ rooms, onBook }: EmployeeRoomListProps) {
  if (rooms.length === 0) {
    return (
      <div
        style={{
          padding: "32px 20px",
          border: "1px dashed var(--line)",
          borderRadius: 16,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 8,
          color: "var(--muted)",
        }}
      >
        <svg
          width="28"
          height="28"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          opacity=".4"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="M21 21l-4.35-4.35" />
        </svg>
        <p className="text-sm font-medium" style={{ color: "var(--muted)" }}>
          Pick a time range above to see rooms
        </p>
      </div>
    );
  }

  return (
    <div className="employee-room-grid cards-grid">
      {rooms.map((room) => (
        <EmployeeRoomCard key={room.id} room={room} onBook={onBook} />
      ))}
    </div>
  );
}

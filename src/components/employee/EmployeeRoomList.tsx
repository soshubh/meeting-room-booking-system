"use client";

import { EmployeeRoomCard } from "@/components/employee/EmployeeRoomCard";
import type { AvailabilityRoom } from "@/lib/types/employee";

type EmployeeRoomListProps = {
  rooms: AvailabilityRoom[];
  loading: boolean;
  message?: string;
  interactionsDisabled?: boolean;
  onBook: (roomId: string) => void;
};

export function EmployeeRoomList({
  rooms,
  loading,
  message,
  interactionsDisabled = false,
  onBook,
}: EmployeeRoomListProps) {
  if (loading) {
    return (
      <div className="employee-room-grid cards-grid" aria-hidden="true">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="room-card"
            style={{ padding: 20, display: "grid", gap: 12 }}
          >
            <div
              style={{
                height: 20,
                width: "45%",
                borderRadius: 10,
                background: "var(--panel-alt)",
                animation: "pulse 1.2s ease-in-out infinite",
              }}
            />
            <div
              style={{
                height: 14,
                width: "30%",
                borderRadius: 10,
                background: "var(--panel-alt)",
                animation: "pulse 1.2s ease-in-out infinite",
              }}
            />
            <div
              style={{
                height: 14,
                width: "70%",
                borderRadius: 10,
                background: "var(--panel-alt)",
                animation: "pulse 1.2s ease-in-out infinite",
              }}
            />
            <div
              style={{
                height: 36,
                width: 120,
                borderRadius: 9999,
                background: "var(--panel-alt)",
                animation: "pulse 1.2s ease-in-out infinite",
              }}
            />
          </div>
        ))}
      </div>
    );
  }

  if (message || rooms.length === 0) {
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
          {message || "Pick a time range above to see rooms"}
        </p>
      </div>
    );
  }

  return (
    <div className="employee-room-grid cards-grid">
      {rooms.map((room) => (
        <EmployeeRoomCard
          key={room.id}
          room={room}
          interactionDisabled={interactionsDisabled}
          onBook={onBook}
        />
      ))}
    </div>
  );
}

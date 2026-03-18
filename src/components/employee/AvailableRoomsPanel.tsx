"use client";

import { useMemo, useState } from "react";

import { EmployeeRoomCard } from "@/components/employee/EmployeeRoomCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { AvailabilityRoom } from "@/lib/types/employee";

type AvailableRoomsPanelProps = {
  rooms: AvailabilityRoom[];
  onBook: (roomId: string) => void;
};

type RoomFilter = "AVAILABLE" | "BOOKED" | "ACTIVE" | "INACTIVE" | "MAINTENANCE";

export function AvailableRoomsPanel({ rooms, onBook }: AvailableRoomsPanelProps) {
  const [filter, setFilter] = useState<RoomFilter>("AVAILABLE");

  const filteredRooms = useMemo(() => {
    return rooms.filter((room) => {
      if (filter === "AVAILABLE") {
        return room.is_available;
      }
      if (filter === "BOOKED") {
        return room.status === "ACTIVE" && !room.is_available;
      }
      return room.status === filter;
    });
  }, [rooms, filter]);

  const sortedRooms = useMemo(() => {
    return [...filteredRooms].sort((a, b) => {
      if (a.is_available !== b.is_available) {
        return a.is_available ? -1 : 1;
      }
      return a.name.localeCompare(b.name);
    });
  }, [filteredRooms]);

  return (
    <Card className="minimal-card">
      <CardHeader className="booking-panel__header">
        <CardTitle className="text-lg">Available rooms</CardTitle>
        <Select value={filter} onValueChange={(value) => setFilter(value as RoomFilter)}>
          <SelectTrigger className="booking-filter-trigger" aria-label="Filter rooms">
            <SelectValue />
          </SelectTrigger>
          <SelectContent align="end" position="popper">
            <SelectItem value="AVAILABLE">Available</SelectItem>
            <SelectItem value="BOOKED">Booked</SelectItem>
            <SelectItem value="ACTIVE">Active</SelectItem>
            <SelectItem value="INACTIVE">Inactive</SelectItem>
            <SelectItem value="MAINTENANCE">Maintenance</SelectItem>
          </SelectContent>
        </Select>
      </CardHeader>

      <CardContent>
        {sortedRooms.length === 0 ? (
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
              background: "#fcfcfc",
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
        ) : (
          <div className="employee-room-grid cards-grid">
            {sortedRooms.map((room) => (
              <EmployeeRoomCard key={room.id} room={room} onBook={onBook} />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

"use client";

import { useMemo, useState } from "react";

import { EmployeeRoomList } from "@/components/employee/EmployeeRoomList";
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
  loading: boolean;
  message?: string;
  lockedMessage?: string;
  bookingInFlight?: boolean;
  interactionsDisabled?: boolean;
  onBook: (roomId: string) => void;
};

type RoomFilter = "ALL" | "AVAILABLE" | "BOOKED" | "ACTIVE" | "INACTIVE" | "MAINTENANCE";

export function AvailableRoomsPanel({
  rooms,
  loading,
  message,
  lockedMessage,
  bookingInFlight = false,
  interactionsDisabled = false,
  onBook,
}: AvailableRoomsPanelProps) {
  const [filter, setFilter] = useState<RoomFilter>("ALL");

  const filteredRooms = useMemo(() => {
    return rooms.filter((room) => {
      if (filter === "ALL") {
        return true;
      }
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
    <Card className="minimal-card employee-rooms-panel">
      <CardHeader className="booking-panel__header">
        <CardTitle className="text-lg">Available rooms</CardTitle>
        <Select value={filter} onValueChange={(value) => setFilter(value as RoomFilter)}>
          <SelectTrigger className="booking-filter-trigger" aria-label="Filter rooms">
            <SelectValue />
          </SelectTrigger>
          <SelectContent align="end" position="popper">
            <SelectItem value="ALL">All</SelectItem>
            <SelectItem value="AVAILABLE">Available</SelectItem>
            <SelectItem value="BOOKED">Booked</SelectItem>
            <SelectItem value="ACTIVE">Active</SelectItem>
            <SelectItem value="INACTIVE">Inactive</SelectItem>
            <SelectItem value="MAINTENANCE">Maintenance</SelectItem>
          </SelectContent>
        </Select>
      </CardHeader>

      <CardContent className="employee-rooms-panel__content">
        {bookingInFlight ? (
          <div className="employee-rooms-panel__notice" role="status">
            Booking in progress. Please wait.
          </div>
        ) : null}

        {!bookingInFlight && lockedMessage ? (
          <div className="employee-rooms-panel__notice" role="status">
            {lockedMessage}
          </div>
        ) : null}

        <EmployeeRoomList
          rooms={sortedRooms}
          loading={loading}
          message={message}
          interactionsDisabled={interactionsDisabled || bookingInFlight}
          onBook={onBook}
        />
      </CardContent>
    </Card>
  );
}

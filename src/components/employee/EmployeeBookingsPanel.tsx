"use client";

import { useMemo, useState } from "react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmployeeBookingCard } from "@/components/employee/EmployeeBookingCard";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Booking, Room } from "@/lib/types/employee";
import { getBookingPhase } from "@/lib/utils/employee";

type EmployeeBookingsPanelProps = {
  bookings: Booking[];
  rooms: Room[];
  onEdit: (booking: Booking) => void;
  onCancel: (bookingId: string) => void;
};

export function EmployeeBookingsPanel({
  bookings,
  rooms,
  onEdit,
  onCancel,
}: EmployeeBookingsPanelProps) {
  const [filter, setFilter] = useState<
    "ALL" | "ONGOING" | "UPCOMING" | "CANCELLED" | "COMPLETED"
  >("ALL");
  const roomById = new Map(rooms.map((room) => [room.id, room]));
  const filteredBookings = useMemo(() => {
    const base = bookings.filter((booking) => {
      const phase = getBookingPhase(booking);

      if (filter === "ALL") {
        return true;
      }

      return phase === filter;
    });

    if (filter !== "ALL") {
      return base;
    }

    return [...base].sort((a, b) => {
      const aTime = Date.parse(a.updated_at ?? a.created_at ?? a.start_time);
      const bTime = Date.parse(b.updated_at ?? b.created_at ?? b.start_time);
      return bTime - aTime;
    });
  }, [bookings, filter]);

  return (
    <Card className="minimal-card employee-bookings-panel">
      <CardHeader className="booking-panel__header">
        <CardTitle className="text-lg">My bookings</CardTitle>
        <Select
          value={filter}
          onValueChange={(value) =>
            setFilter(value as "ALL" | "ONGOING" | "UPCOMING" | "CANCELLED" | "COMPLETED")
          }
        >
          <SelectTrigger className="booking-filter-trigger" aria-label="Filter bookings">
            <SelectValue placeholder="Filter bookings" />
          </SelectTrigger>
          <SelectContent align="end" position="popper">
            <SelectItem value="ALL">All</SelectItem>
            <SelectItem value="ONGOING">Ongoing</SelectItem>
            <SelectItem value="UPCOMING">Upcoming</SelectItem>
            <SelectItem value="CANCELLED">Cancelled</SelectItem>
            <SelectItem value="COMPLETED">Completed</SelectItem>
          </SelectContent>
        </Select>
      </CardHeader>

      <CardContent className="employee-bookings-panel__content">
        {filteredBookings.length === 0 ? (
          <div className="empty-state">No bookings in this filter.</div>
        ) : (
          <div className="employee-bookings-list">
            {filteredBookings.map((booking) => (
              <EmployeeBookingCard
                key={booking.id}
                booking={booking}
                room={booking.room_id ? roomById.get(booking.room_id) : undefined}
                onEdit={onEdit}
                onCancel={onCancel}
              />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

"use client";

import { useMemo, useState } from "react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmployeeBookingCard } from "@/components/employee/EmployeeBookingCard";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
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
  pendingCancelBookingId: string | null;
  onEdit: (booking: Booking) => void;
  onCancel: (bookingId: string) => Promise<void> | void;
};

export function EmployeeBookingsPanel({
  bookings,
  rooms,
  pendingCancelBookingId,
  onEdit,
  onCancel,
}: EmployeeBookingsPanelProps) {
  const [filter, setFilter] = useState<
    "ALL" | "ONGOING" | "UPCOMING" | "CANCELLED" | "COMPLETED"
  >("ALL");
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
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
                pendingCancel={pendingCancelBookingId === booking.id}
                onEdit={onEdit}
                onCancel={(bookingId) => {
                  const selectedBooking =
                    filteredBookings.find((item) => item.id === bookingId) ??
                    bookings.find((item) => item.id === bookingId) ??
                    null;
                  setCancelTarget(selectedBooking);
                }}
              />
            ))}
          </div>
        )}
      </CardContent>

      <AlertDialog
        open={Boolean(cancelTarget)}
        onOpenChange={(open) => {
          if (!open && !pendingCancelBookingId) {
            setCancelTarget(null);
          }
        }}
      >
        <AlertDialogContent className="max-w-[30rem] gap-6 rounded-[28px] p-7 sm:p-8">
          <AlertDialogHeader className="gap-2 place-items-start text-left">
            <AlertDialogTitle className="text-3xl font-semibold tracking-tight text-foreground">
              Cancel this booking?
            </AlertDialogTitle>
            <AlertDialogDescription className="max-w-md text-base leading-7 text-muted-foreground">
              {cancelTarget
                ? `This will cancel ${cancelTarget.rooms?.name || cancelTarget.room_name_snapshot || "this room"} for the selected time.`
                : "This booking will be cancelled."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="grid w-full grid-cols-2 gap-3 sm:grid-cols-2 sm:justify-stretch">
            <AlertDialogCancel
              disabled={Boolean(pendingCancelBookingId)}
              size="default"
              className="h-12 w-full rounded-full px-5 text-base font-medium"
            >
              Keep booking
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={!cancelTarget || Boolean(pendingCancelBookingId)}
              size="default"
              className="h-12 w-full rounded-full px-5 text-base font-medium"
              onClick={async (event) => {
                event.preventDefault();
                if (!cancelTarget) {
                  return;
                }

                await onCancel(cancelTarget.id);
                setCancelTarget(null);
              }}
            >
              {pendingCancelBookingId ? "Cancelling..." : "Cancel booking"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}

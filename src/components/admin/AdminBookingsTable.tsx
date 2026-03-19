"use client";

import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { AdminBooking, AdminRoom, AdminUser } from "@/lib/types/admin";
import { formatDateTime } from "@/lib/utils/employee";

export function AdminBookingsTable({
  bookings,
  users,
  rooms,
  onEdit,
  onCancel,
}: {
  bookings: AdminBooking[];
  users: AdminUser[];
  rooms: AdminRoom[];
  onEdit: (booking: AdminBooking) => void;
  onCancel: (bookingId: string) => void;
}) {
  const userNameById = (userId: string) =>
    users.find((item) => item.id === userId)?.name || userId;
  const roomNameById = (roomId: string) =>
    rooms.find((item) => item.id === roomId)?.name || roomId;

  if (!bookings.length) {
    return <div className="empty-state">No bookings found.</div>;
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>User</TableHead>
          <TableHead>Room</TableHead>
          <TableHead>Time</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {bookings.map((booking) => (
          <TableRow key={booking.id}>
            <TableCell>{userNameById(booking.user_id)}</TableCell>
            <TableCell>{roomNameById(booking.room_id)}</TableCell>
            <TableCell className="admin-table__time-cell">
              <span>{formatDateTime(booking.start_time)}</span>
              <span>{formatDateTime(booking.end_time)}</span>
            </TableCell>
            <TableCell>{booking.status}</TableCell>
            <TableCell>
              <div className="admin-table__actions">
                <Button type="button" variant="outline" onClick={() => onEdit(booking)}>
                  Edit
                </Button>
                <Button type="button" variant="outline" onClick={() => onCancel(booking.id)}>
                  Cancel
                </Button>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

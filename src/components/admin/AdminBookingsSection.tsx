"use client";

import { useMemo, useState } from "react";

import { AdminBookingsTable } from "@/components/admin/AdminBookingsTable";
import { AdminSection } from "@/components/admin/AdminSection";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAdminDashboard } from "@/hooks/use-admin-dashboard";
import type { AdminBooking, BookingFormValue } from "@/lib/types/admin";
import { toIso, toLocalInputValue } from "@/lib/utils/employee";

const defaultForm: BookingFormValue = {
  userId: "",
  roomId: "",
  startTime: "",
  endTime: "",
};

export function AdminBookingsSection() {
  const {
    users,
    rooms,
    bookings,
    dataLoading,
    createBooking,
    updateBooking,
    cancelBooking,
  } = useAdminDashboard();
  const [form, setForm] = useState<BookingFormValue>(defaultForm);
  const [saving, setSaving] = useState(false);

  const isEditing = Boolean(form.id);
  const userOptions = useMemo(
    () => [...users].sort((a, b) => a.name.localeCompare(b.name)),
    [users],
  );
  const roomOptions = useMemo(
    () => [...rooms].sort((a, b) => a.name.localeCompare(b.name)),
    [rooms],
  );

  const resetForm = () => setForm(defaultForm);

  const handleEdit = (booking: AdminBooking) => {
    setForm({
      id: booking.id,
      userId: booking.user_id,
      roomId: booking.room_id,
      startTime: toLocalInputValue(booking.start_time),
      endTime: toLocalInputValue(booking.end_time),
    });
  };

  const handleCancel = async (bookingId: string) => {
    if (!window.confirm("Cancel this booking?")) {
      return;
    }
    await cancelBooking(bookingId);
    if (form.id === bookingId) {
      resetForm();
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    try {
      if (form.id) {
        await updateBooking(form.id, {
          room_id: form.roomId,
          start_time: toIso(form.startTime),
          end_time: toIso(form.endTime),
          source: "ADMIN",
        });
      } else {
        await createBooking({
          user_id: form.userId,
          room_id: form.roomId,
          start_time: toIso(form.startTime),
          end_time: toIso(form.endTime),
          source: "ADMIN",
        });
      }
      resetForm();
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminSection id="bookings" eyebrow="Reservations" title="Bookings">
      <div className="admin-bookings-layout">
        <Card className="minimal-card admin-fill-card">
          <CardHeader>
            <CardTitle>{isEditing ? "Edit booking" : "Create booking"}</CardTitle>
          </CardHeader>
          <CardContent className="admin-scroll-card__content">
            <form className="form-grid" onSubmit={handleSubmit}>
              <div className="grid gap-2">
                <Label htmlFor="booking-user-id">User</Label>
                <Select
                  value={form.userId}
                  onValueChange={(value) => setForm((current) => ({ ...current, userId: value }))}
                  disabled={isEditing}
                >
                  <SelectTrigger
                    id="booking-user-id"
                    className="h-11 w-full rounded-xl px-3 text-sm"
                    aria-required="true"
                  >
                    <SelectValue placeholder="Select user" />
                  </SelectTrigger>
                  <SelectContent>
                    {userOptions.map((user) => (
                      <SelectItem key={user.id} value={user.id}>
                        {user.name} ({user.email})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="booking-room-id">Room</Label>
                <Select
                  value={form.roomId}
                  onValueChange={(value) => setForm((current) => ({ ...current, roomId: value }))}
                >
                  <SelectTrigger
                    id="booking-room-id"
                    className="h-11 w-full rounded-xl px-3 text-sm"
                    aria-required="true"
                  >
                    <SelectValue placeholder="Select room" />
                  </SelectTrigger>
                  <SelectContent>
                    {roomOptions.map((room) => (
                      <SelectItem key={room.id} value={room.id}>
                        {room.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="form-grid two">
                <div className="grid gap-2">
                  <Label htmlFor="booking-start-time">Start</Label>
                  <Input
                    id="booking-start-time"
                    type="datetime-local"
                    value={form.startTime}
                    onChange={(event) =>
                      setForm((current) => ({ ...current, startTime: event.target.value }))
                    }
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="booking-end-time">End</Label>
                  <Input
                    id="booking-end-time"
                    type="datetime-local"
                    value={form.endTime}
                    onChange={(event) =>
                      setForm((current) => ({ ...current, endTime: event.target.value }))
                    }
                    required
                  />
                </div>
              </div>
              <div className="action-row">
                <Button className="rounded-full px-5" type="submit" disabled={saving}>
                  {saving ? "Saving..." : "Save"}
                </Button>
                <Button
                  variant="outline"
                  className="rounded-full px-5"
                  type="button"
                  onClick={resetForm}
                >
                  Reset
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card className="minimal-card admin-fill-card">
          <CardHeader>
            <CardTitle>All bookings</CardTitle>
          </CardHeader>
          <CardContent className="admin-scroll-card__content">
            {dataLoading ? (
              <div className="empty-state">Loading bookings...</div>
            ) : (
              <AdminBookingsTable
                bookings={bookings}
                users={users}
                rooms={rooms}
                onEdit={handleEdit}
                onCancel={handleCancel}
              />
            )}
          </CardContent>
        </Card>
      </div>
    </AdminSection>
  );
}

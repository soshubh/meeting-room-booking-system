"use client";

import { useMemo, useState } from "react";

import { AdminSection } from "@/components/admin/AdminSection";
import { SectionHeader } from "@/components/admin/SectionHeader";
import { AdminBookingDialog } from "@/components/admin/bookings/AdminBookingDialog";
import { BookingCardList } from "@/components/admin/bookings/BookingCardList";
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
import { Button } from "@/components/ui/button";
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
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formError, setFormError] = useState("");
  const [cancelBookingId, setCancelBookingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const userOptions = useMemo(
    () => [...users].sort((a, b) => a.name.localeCompare(b.name)),
    [users],
  );
  const roomOptions = useMemo(
    () =>
      [...rooms]
        .filter((room) => form.id || room.status === "ACTIVE")
        .sort((a, b) => a.name.localeCompare(b.name)),
    [form.id, rooms],
  );

  const filteredBookings = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    const now = Date.now();
    const getBookingActivityTime = (booking: AdminBooking) => {
      const activityTime = new Date(
        booking.updated_at || booking.created_at || booking.start_time,
      ).getTime();

      return Number.isNaN(activityTime) ? 0 : activityTime;
    };

    const effectiveStatus = (booking: AdminBooking) => {
      if (booking.status === "CANCELLED") return "CANCELLED";
      if (booking.status === "COMPLETED") return "COMPLETED";

      const start = new Date(booking.start_time).getTime();
      const end = new Date(booking.end_time).getTime();

      if (start <= now && end >= now) return "ONGOING";
      return "UPCOMING";
    };

    return bookings
      .filter((booking) => {
        const roomName =
          (booking.room_id
            ? rooms.find((room) => room.id === booking.room_id)?.name
            : null) ??
          booking.room_name_snapshot ??
          "Deleted room";
        const userName =
          users.find((user) => user.id === booking.user_id)?.name ?? booking.user_id;
        const computedStatus = effectiveStatus(booking);

        const matchesFilter =
          statusFilter === "ALL" || computedStatus === statusFilter;

        if (!matchesFilter) {
          return false;
        }

        if (!normalizedSearch) {
          return true;
        }

        const haystack = [
          roomName,
          userName,
          booking.source,
          booking.status,
          computedStatus,
        ]
          .join(" ")
          .toLowerCase();

        return haystack.includes(normalizedSearch);
      })
      .sort((a, b) => getBookingActivityTime(b) - getBookingActivityTime(a));
  }, [bookings, rooms, search, statusFilter, users]);

  const resetForm = () => {
    setForm(defaultForm);
    setFormError("");
    setDialogOpen(false);
  };

  const handleCreate = () => {
    setForm(defaultForm);
    setFormError("");
    setDialogOpen(true);
  };

  const handleEdit = (booking: AdminBooking) => {
    setForm({
      id: booking.id,
      userId: booking.user_id,
      roomId: booking.room_id ?? "",
      startTime: toLocalInputValue(booking.start_time),
      endTime: toLocalInputValue(booking.end_time),
    });
    setFormError("");
    setDialogOpen(true);
  };

  const handleCancel = (bookingId: string) => {
    setCancelBookingId(bookingId);
  };

  const confirmCancel = async () => {
    if (!cancelBookingId) {
      return;
    }
    await cancelBooking(cancelBookingId);
    if (form.id === cancelBookingId) {
      resetForm();
    }
    setCancelBookingId(null);
  };

  const handleSubmit = async () => {
    setFormError("");
    setSaving(true);
    try {
      const selectedRoom = rooms.find((room) => room.id === form.roomId);
      const startTime = new Date(form.startTime).getTime();
      const endTime = new Date(form.endTime).getTime();

      if (!selectedRoom) {
        setFormError("Select a valid room.");
        return;
      }

      if (selectedRoom.status !== "ACTIVE") {
        setFormError("Room is not active");
        return;
      }

      if (!Number.isFinite(startTime) || !Number.isFinite(endTime)) {
        setFormError("Select valid start and end times.");
        return;
      }

      if (startTime >= endTime) {
        setFormError("start_time must be before end_time");
        return;
      }

      const hasOverlap = bookings.some((booking) => {
        if (booking.id === form.id || booking.user_id !== form.userId) {
          return false;
        }

        if (booking.status === "CANCELLED" || booking.status === "COMPLETED") {
          return false;
        }

        const bookingStart = new Date(booking.start_time).getTime();
        const bookingEnd = new Date(booking.end_time).getTime();

        return startTime < bookingEnd && endTime > bookingStart;
      });

      if (hasOverlap) {
        setFormError(
          "You already have a booking in this time range. Please choose another time or cancel/update your existing booking.",
        );
        return;
      }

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
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "Failed to save booking.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminSection id="bookings" className="admin-bookings-page">
      <SectionHeader
        title="All bookings"
        sticky
        search={
          <input
            className="admin-section-control admin-section-control--search"
            type="search"
            placeholder="Search bookings"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Search bookings"
          />
        }
        filter={
          <select
            className="admin-section-control admin-section-control--filter"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="Filter bookings by status"
          >
            <option value="ALL">All statuses</option>
            <option value="ONGOING">Ongoing</option>
            <option value="UPCOMING">Upcoming</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        }
        action={
          <Button
            type="button"
            size="icon"
            onClick={handleCreate}
            aria-label="Add booking"
          >
            <span aria-hidden="true">+</span>
          </Button>
        }
      />
      <div className="admin-bookings-page__body">
        {dataLoading ? (
          <BookingCardList
            bookings={[]}
            users={users}
            rooms={rooms}
            loading
          />
        ) : (
          <BookingCardList
            bookings={filteredBookings}
            users={users}
            rooms={rooms}
            onEdit={handleEdit}
            onCancel={handleCancel}
            emptyMessage="No matching bookings."
          />
        )}
      </div>

      <AdminBookingDialog
        open={dialogOpen}
        form={form}
        errorMessage={formError}
        users={userOptions}
        rooms={roomOptions}
        saving={saving}
        onOpenChange={setDialogOpen}
        onFormChange={(updater) => setForm((current) => updater(current))}
        onSubmit={handleSubmit}
        onReset={resetForm}
      />

      <AlertDialog
        open={Boolean(cancelBookingId)}
        onOpenChange={(open) => {
          if (!open) {
            setCancelBookingId(null);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel booking</AlertDialogTitle>
            <AlertDialogDescription>
              This will cancel the selected booking. You can’t undo this action.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setCancelBookingId(null)}>
              Keep booking
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => void confirmCancel()}
            >
              Cancel booking
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminSection>
  );
}

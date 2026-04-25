"use client";

import { useMemo, useState } from "react";

import { AdminSection } from "@/components/admin/AdminSection";
import { SectionHeader } from "@/components/admin/SectionHeader";
import { AdminBookingDialog } from "@/components/admin/bookings/AdminBookingDialog";
import { BookingCardList } from "@/components/admin/bookings/BookingCardList";
import { AdminBookingTimeline } from "@/components/admin/overview/AdminBookingTimeline";
import { AdminOverviewChart } from "@/components/admin/overview/AdminOverviewChart";
import { AdminOverviewStatCard } from "@/components/admin/overview/AdminOverviewStatCard";
import { OverviewPanel } from "@/components/admin/overview/OverviewPanel";
import { Button } from "@/components/ui/button";
import { useAdminDashboard } from "@/hooks/use-admin-dashboard";
import type { AdminBooking, BookingFormValue } from "@/lib/types/admin";
import { toIso, toLocalInputValue } from "@/lib/utils/employee";
import {
  getEnrichedBookingsForDate,
  getMinuteBookingData,
  getOngoingCount,
  getOverviewRoomCounts,
} from "@/lib/utils/admin-overview";

const defaultForm: BookingFormValue = {
  userId: "",
  roomId: "",
  startTime: "",
  endTime: "",
};

function getLocalDateInputValue(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function AdminOverviewSection() {
  const {
    rooms,
    bookings,
    users,
    dataLoading,
    updateBooking,
    cancelBooking,
    syncSlackUsers,
  } = useAdminDashboard();

  const [selectedDate, setSelectedDate] = useState<string>(() =>
    getLocalDateInputValue(),
  );
  const [form, setForm] = useState<BookingFormValue>(defaultForm);
  const [saving, setSaving] = useState(false);
  const [syncingSlackUsers, setSyncingSlackUsers] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formError, setFormError] = useState("");

  const selectedDay = useMemo(() => {
    const d = new Date(`${selectedDate}T00:00:00`);
    return Number.isNaN(d.getTime()) ? new Date() : d;
  }, [selectedDate]);

  const counts = useMemo(
    () => getOverviewRoomCounts(rooms, bookings, selectedDay),
    [rooms, bookings, selectedDay],
  );

  const minuteData = useMemo(
    () => getMinuteBookingData(bookings, selectedDay),
    [bookings, selectedDay],
  );

  const enrichedBookings = useMemo(
    () => getEnrichedBookingsForDate(bookings, rooms, users, selectedDay),
    [bookings, rooms, users, selectedDay],
  );

  const recentBookings = useMemo(
    () =>
      [...enrichedBookings].sort(
        (a, b) => b.startTime.getTime() - a.startTime.getTime(),
      ),
    [enrichedBookings],
  );

  const ongoingCount = useMemo(
    () => getOngoingCount(enrichedBookings),
    [enrichedBookings],
  );

  const v = (n: number | string) => (dataLoading ? "…" : n);

  const roomOptions = useMemo(
    () =>
      [...rooms]
        .filter((room) => form.id || room.status === "ACTIVE")
        .sort((a, b) => a.name.localeCompare(b.name)),
    [form.id, rooms],
  );

  const resetForm = () => {
    setForm(defaultForm);
    setFormError("");
    setDialogOpen(false);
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

  const handleCancel = async (bookingId: string) => {
    if (!window.confirm("Cancel this booking?")) {
      return;
    }
    await cancelBooking(bookingId);
    if (form.id === bookingId) {
      resetForm();
    }
  };

  const handleSyncSlackUsers = async () => {
    setSyncingSlackUsers(true);
    try {
      await syncSlackUsers();
    } finally {
      setSyncingSlackUsers(false);
    }
  };

  const handleSubmit = async () => {
    if (!form.id) {
      return;
    }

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

      await updateBooking(form.id, {
        room_id: form.roomId,
        start_time: toIso(form.startTime),
        end_time: toIso(form.endTime),
        source: "ADMIN",
      });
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
    <AdminSection id="overview" className="admin-overview-page">
      <SectionHeader
        sticky
        title="Overview"
        actions={
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="admin-section-header__text-action"
            onClick={() => void handleSyncSlackUsers()}
            disabled={syncingSlackUsers}
          >
            {syncingSlackUsers ? "Syncing..." : "Sync Slack users"}
          </Button>
        }
        calendar={
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="admin-section-control admin-section-control--filter"
            aria-label="Select overview date"
          />
        }
      />

      <div className="admin-overview-page__body">
        <div className="admin-stats--overview">
          <AdminOverviewStatCard label="Total rooms" value={v(counts.total)} />
          <AdminOverviewStatCard
            label="Available"
            value={v(counts.available)}
          />
          <AdminOverviewStatCard label="Booked" value={v(counts.booked)} />
          <AdminOverviewStatCard label="Ongoing now" value={v(ongoingCount)} />
          <AdminOverviewStatCard label="Total users" value={v(users.length)} />
        </div>

        <div className="admin-overview-charts-row">
          <OverviewPanel
            title="Booking activity"
            className="admin-overview-panel--fill"
            contentClassName="admin-overview-top-card__content"
          >
            <AdminOverviewChart data={minuteData} />
          </OverviewPanel>

          <OverviewPanel
            title="Booking timeline"
            className="admin-overview-panel--fill"
            contentClassName="admin-overview-top-card__content"
          >
            <AdminBookingTimeline bookings={enrichedBookings} />
          </OverviewPanel>
        </div>

        <div className="admin-overview-bottom-row">
          <OverviewPanel
            title="Today's bookings"
            className="admin-overview-panel--full"
            badge={
              <span className="admin-overview-panel__count-badge">
                {dataLoading ? "…" : enrichedBookings.length}
              </span>
            }
            contentClassName="admin-overview-bookings-content"
          >
            <BookingCardList
              bookings={recentBookings}
              loading={dataLoading}
              onEdit={handleEdit}
              onCancel={handleCancel}
            />
          </OverviewPanel>
        </div>
      </div>

      <AdminBookingDialog
        open={dialogOpen}
        form={form}
        errorMessage={formError}
        users={users}
        rooms={roomOptions}
        saving={saving}
        onOpenChange={setDialogOpen}
        onFormChange={(updater) => setForm(updater)}
        onSubmit={handleSubmit}
        onReset={resetForm}
      />
    </AdminSection>
  );
}

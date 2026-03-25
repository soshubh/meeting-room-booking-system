"use client";

import { useMemo, useState } from "react";

import { AdminSection } from "@/components/admin/AdminSection";
import {
  AdminNotificationDialog,
  type NotificationFormValue,
  type NotificationStatus,
} from "@/components/admin/notifications/AdminNotificationDialog";
import { NotificationCardList } from "@/components/admin/notifications/NotificationCardList";
import { SectionHeader } from "@/components/admin/SectionHeader";
import { Button } from "@/components/ui/button";
import { useAdminDashboard } from "@/hooks/use-admin-dashboard";
import type { AdminNotification, NotificationFormValue } from "@/lib/types/admin";

type NotificationItem = NotificationFormValue & {
  id: string;
  updatedAt: string;
  sentAt?: string | null;
  failureReason?: string | null;
};

const createLocalValue = (date: Date) => {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  const hours = `${date.getHours()}`.padStart(2, "0");
  const minutes = `${date.getMinutes()}`.padStart(2, "0");

  return `${year}-${month}-${day}T${hours}:${minutes}`;
};

const defaultForm = (): NotificationFormValue => {
  const now = new Date();
  const startTime = new Date(now.getTime() + 30 * 60 * 1000);
  const endTime = new Date(startTime.getTime() + 2 * 60 * 60 * 1000);
  const sendTime = new Date(startTime.getTime() - 15 * 60 * 1000);

  return {
    title: "",
    channel: "#all-test",
    status: "SCHEDULED",
    startTime: createLocalValue(startTime),
    endTime: createLocalValue(endTime),
    sendTime: createLocalValue(sendTime),
    message: "",
    description: "",
  };
};

const fromApiValue = (notification: AdminNotification): NotificationItem => ({
  id: notification.id,
  title: notification.title,
  channel: notification.channel,
  status: notification.status,
  startTime: notification.start_time ? createLocalValue(new Date(notification.start_time)) : "",
  endTime: notification.end_time ? createLocalValue(new Date(notification.end_time)) : "",
  sendTime: notification.send_time ? createLocalValue(new Date(notification.send_time)) : "",
  message: notification.message,
  description: notification.description ?? "",
  updatedAt: notification.updated_at || notification.created_at || new Date().toISOString(),
  sentAt: notification.sent_at ?? null,
  failureReason: notification.failure_reason ?? null,
});

export function AdminNotificationsSection() {
  const { notifications, dataLoading, createNotification, updateNotification } = useAdminDashboard();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | NotificationStatus>("ALL");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<NotificationFormValue>(defaultForm);

  const filteredNotifications = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return notifications
      .map(fromApiValue)
      .filter((notification) => {
        const matchesStatus =
          statusFilter === "ALL" || notification.status === statusFilter;

        if (!matchesStatus) {
          return false;
        }

        if (!normalizedSearch) {
          return true;
        }

        const haystack = [
          notification.title,
          notification.channel,
          notification.message,
          notification.description,
          notification.status,
        ]
          .join(" ")
          .toLowerCase();

        return haystack.includes(normalizedSearch);
      })
      .sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
      );
  }, [notifications, search, statusFilter]);

  const handleCreate = () => {
    setForm(defaultForm());
    setDialogOpen(true);
  };

  const handleEdit = (notification: NotificationItem) => {
    setForm({
      id: notification.id,
      title: notification.title,
      channel: notification.channel,
      status: notification.status,
      startTime: notification.startTime,
      endTime: notification.endTime,
      sendTime: notification.sendTime,
      message: notification.message,
      description: notification.description,
    });
    setDialogOpen(true);
  };

  const handleReset = () => {
    setForm(defaultForm());
    setDialogOpen(false);
  };

  const handleSubmit = async () => {
    setSaving(true);

    try {
      const payload = {
        title: form.title.trim(),
        channel: form.channel.trim(),
        message: form.message.trim(),
        description: form.description.trim() || undefined,
        start_time: form.startTime ? new Date(form.startTime).toISOString() : null,
        end_time: form.endTime ? new Date(form.endTime).toISOString() : null,
        send_time: form.sendTime ? new Date(form.sendTime).toISOString() : null,
        status: form.status,
      };

      if (form.id) {
        await updateNotification(form.id, payload);
      } else {
        await createNotification(payload);
      }

      handleReset();
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminSection id="notifciation" className="admin-notifciation-page">
      <SectionHeader
        title="Notifications"
        description="Create and manage channel announcements with clear send windows."
        sticky
        search={
          <input
            className="admin-section-control admin-section-control--search"
            type="search"
            placeholder="Search notifications"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Search notifications"
          />
        }
        filter={
          <select
            className="admin-section-control admin-section-control--filter"
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value as "ALL" | NotificationStatus)
            }
            aria-label="Filter notifications by status"
          >
            <option value="ALL">All statuses</option>
            <option value="DRAFT">Draft</option>
            <option value="SCHEDULED">Scheduled</option>
            <option value="SENT">Sent</option>
          </select>
        }
        action={
          <Button
            type="button"
            size="icon"
            onClick={handleCreate}
            aria-label="Add notification"
          >
            <span aria-hidden="true">+</span>
          </Button>
        }
      />

      <div className="admin-notifciation-page__body">
        {dataLoading ? (
          <div className="a-list__empty">Loading notifications...</div>
        ) : (
          <NotificationCardList
            notifications={filteredNotifications}
            onEdit={handleEdit}
            emptyMessage="No matching notifications."
          />
        )}
      </div>

      <AdminNotificationDialog
        open={dialogOpen}
        form={form}
        saving={saving}
        onOpenChange={setDialogOpen}
        onFormChange={(updater) => setForm((current) => updater(current))}
        onSubmit={() => void handleSubmit()}
        onReset={handleReset}
      />
    </AdminSection>
  );
}

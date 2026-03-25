"use client";

import { useMemo } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import type { NotificationFormValue } from "@/lib/types/admin";

export type NotificationStatus = "DRAFT" | "SCHEDULED" | "SENT" | "FAILED";

type AdminNotificationDialogProps = {
  open: boolean;
  form: NotificationFormValue;
  saving: boolean;
  onOpenChange: (open: boolean) => void;
  onFormChange: (updater: (value: NotificationFormValue) => NotificationFormValue) => void;
  onSubmit: () => void;
  onReset: () => void;
};

export function AdminNotificationDialog({
  open,
  form,
  saving,
  onOpenChange,
  onFormChange,
  onSubmit,
  onReset,
}: AdminNotificationDialogProps) {
  const dialogTitle = useMemo(
    () => (form.id ? "Edit notification" : "Create notification"),
    [form.id],
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[720px]">
        <DialogHeader>
          <DialogTitle>{dialogTitle}</DialogTitle>
          <DialogDescription>
            Build the channel message, define the active window, and choose when it should send.
          </DialogDescription>
        </DialogHeader>

        <div className="admin-notification-dialog">
          <div className="admin-notification-dialog__grid admin-notification-dialog__grid--two">
            <label className="admin-notification-dialog__field">
              <span className="admin-notification-dialog__label">Title</span>
              <input
                className="admin-section-control"
                type="text"
                value={form.title}
                placeholder="Maintenance update"
                onChange={(event) =>
                  onFormChange((current) => ({ ...current, title: event.target.value }))
                }
              />
            </label>
            <label className="admin-notification-dialog__field">
              <span className="admin-notification-dialog__label">Channel</span>
              <input
                className="admin-section-control"
                type="text"
                value={form.channel}
                placeholder="#all-test"
                onChange={(event) =>
                  onFormChange((current) => ({ ...current, channel: event.target.value }))
                }
              />
            </label>
          </div>

          <div className="admin-notification-dialog__grid admin-notification-dialog__grid--three">
            <label className="admin-notification-dialog__field">
              <span className="admin-notification-dialog__label">Start time</span>
              <input
                className="admin-section-control"
                type="datetime-local"
                value={form.startTime}
                onChange={(event) =>
                  onFormChange((current) => ({ ...current, startTime: event.target.value }))
                }
              />
            </label>
            <label className="admin-notification-dialog__field">
              <span className="admin-notification-dialog__label">End time</span>
              <input
                className="admin-section-control"
                type="datetime-local"
                value={form.endTime}
                onChange={(event) =>
                  onFormChange((current) => ({ ...current, endTime: event.target.value }))
                }
              />
            </label>
            <label className="admin-notification-dialog__field">
              <span className="admin-notification-dialog__label">Send time</span>
              <input
                className="admin-section-control"
                type="datetime-local"
                value={form.sendTime}
                onChange={(event) =>
                  onFormChange((current) => ({ ...current, sendTime: event.target.value }))
                }
              />
            </label>
          </div>

          <div className="admin-notification-dialog__grid admin-notification-dialog__grid--two">
            <label className="admin-notification-dialog__field">
              <span className="admin-notification-dialog__label">Status</span>
              <select
                className="admin-section-control admin-section-control--filter"
                value={form.status}
                onChange={(event) =>
                  onFormChange((current) => ({
                    ...current,
                    status: event.target.value as NotificationStatus,
                  }))
                }
              >
                <option value="DRAFT">Draft</option>
                <option value="SCHEDULED">Scheduled</option>
                <option value="SENT">Sent</option>
              </select>
            </label>
            <label className="admin-notification-dialog__field">
              <span className="admin-notification-dialog__label">Message description</span>
              <input
                className="admin-section-control"
                type="text"
                value={form.description}
                placeholder="Bot maintenance notice for workspace users"
                onChange={(event) =>
                  onFormChange((current) => ({
                    ...current,
                    description: event.target.value,
                  }))
                }
              />
            </label>
          </div>

          <label className="admin-notification-dialog__field">
            <span className="admin-notification-dialog__label">Message</span>
            <textarea
              className="admin-notification-dialog__textarea"
              value={form.message}
              placeholder="Meeting Room Bot will be under maintenance after 12:00 PM on 21 March 2026. Service will resume by 2:30 PM."
              onChange={(event) =>
                onFormChange((current) => ({ ...current, message: event.target.value }))
              }
              rows={5}
            />
          </label>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={onReset} disabled={saving}>
            Reset
          </Button>
          <Button type="button" onClick={onSubmit} disabled={saving}>
            {saving ? "Saving..." : form.id ? "Save changes" : "Add notification"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

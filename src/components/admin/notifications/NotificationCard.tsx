"use client";

import type { NotificationFormValue } from "@/lib/types/admin";
import type { NotificationStatus } from "@/components/admin/notifications/AdminNotificationDialog";

type NotificationCardProps = {
  notification: NotificationFormValue & {
    id: string;
    updatedAt: string;
    sentAt?: string | null;
    failureReason?: string | null;
  };
  onEdit: (notification: NotificationFormValue & { id: string; updatedAt: string }) => void;
};

const statusClassName: Record<NotificationStatus, string> = {
  DRAFT: "a-notification-card__badge a-notification-card__badge--draft",
  SCHEDULED: "a-notification-card__badge a-notification-card__badge--scheduled",
  SENT: "a-notification-card__badge a-notification-card__badge--sent",
  FAILED: "a-notification-card__badge a-notification-card__badge--failed",
};

function formatDateTime(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not set";
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export function NotificationCard({ notification, onEdit }: NotificationCardProps) {
  return (
    <article className="a-card a-card--stack a-card--interactive">
      <div className="a-card__header">
        <div className="a-card__copy">
          <h3 className="a-card__title">{notification.title}</h3>
          <p className="a-card__subtitle">{notification.channel || "No channel selected"}</p>
        </div>
        <span className={statusClassName[notification.status]}>{notification.status}</span>
      </div>

      <p className="a-notification-card__message">{notification.message}</p>
      <p className="a-card__subtitle">{notification.description}</p>

      <div className="a-card__meta a-notification-card__meta">
        <span className="a-card__label">Start</span>
        <span className="a-card__value">{formatDateTime(notification.startTime)}</span>
        <span className="a-card__separator">•</span>
        <span className="a-card__label">End</span>
        <span className="a-card__value">{formatDateTime(notification.endTime)}</span>
        <span className="a-card__separator">•</span>
        <span className="a-card__label">Send</span>
        <span className="a-card__value">{formatDateTime(notification.sendTime)}</span>
      </div>

      <div className="a-card__footer a-card__footer--split">
        <div className="a-card__meta">
          <span className="a-card__label">
            {notification.sentAt ? "Sent" : notification.failureReason ? "Failed" : "Updated"}
          </span>
          <span className="a-card__value">
            {notification.sentAt
              ? formatDateTime(notification.sentAt)
              : notification.failureReason || formatDateTime(notification.updatedAt)}
          </span>
        </div>
        <div className="a-card__actions">
          <button
            className="a-card__action a-card__action--quiet"
            type="button"
            onClick={() => onEdit(notification)}
          >
            Edit
          </button>
        </div>
      </div>
    </article>
  );
}

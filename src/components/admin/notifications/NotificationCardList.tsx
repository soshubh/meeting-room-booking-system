"use client";

import { NotificationCard } from "@/components/admin/notifications/NotificationCard";
import type { NotificationFormValue } from "@/lib/types/admin";

type NotificationItem = NotificationFormValue & {
  id: string;
  updatedAt: string;
  sentAt?: string | null;
  failureReason?: string | null;
};

type NotificationCardListProps = {
  notifications: NotificationItem[];
  onEdit: (notification: NotificationItem) => void;
  emptyMessage?: string;
};

function NotificationCardSkeleton() {
  return (
    <div className="a-card a-card--stack">
      <div className="a-card__header">
        <div className="a-card__copy">
          <div className="a-card__skeleton-line a-notification-card-list__skeleton-line--title" />
          <div className="a-card__skeleton-line a-notification-card-list__skeleton-line--subtitle" />
        </div>
        <div className="a-card__skeleton-badge a-notification-card-list__skeleton-badge" />
      </div>
      <div className="a-card__skeleton-line a-notification-card-list__skeleton-line--message" />
      <div className="a-card__skeleton-line a-notification-card-list__skeleton-line--description" />
      <div className="a-card__skeleton-line a-notification-card-list__skeleton-line--meta" />
    </div>
  );
}

export function NotificationCardList({
  notifications,
  onEdit,
  emptyMessage = "No notifications created yet.",
}: NotificationCardListProps) {
  if (notifications.length === 0) {
    return <div className="a-list__empty">{emptyMessage}</div>;
  }

  return (
    <div className="a-list">
      {notifications.map((notification) => (
        <NotificationCard
          key={notification.id}
          notification={notification}
          onEdit={onEdit}
        />
      ))}
    </div>
  );
}

export function NotificationCardListSkeleton() {
  return (
    <div className="a-list">
      {Array.from({ length: 5 }).map((_, index) => (
        <NotificationCardSkeleton key={index} />
      ))}
    </div>
  );
}

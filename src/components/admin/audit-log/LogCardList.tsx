"use client";

import type { AuditLog, AdminUser } from "@/lib/types/admin";
import { LogCard } from "@/components/admin/audit-log/LogCard";
import { useAdminDashboard } from "@/hooks/use-admin-dashboard";

type LogCardListProps = {
  logs?: AuditLog[];
  users?: AdminUser[];
  dataLoading?: boolean;
  emptyMessage?: string;
};

function LogCardSkeleton() {
  return (
    <div className="a-card a-card--row a-log-card a-log-card--skeleton">
      <div className="a-card__body a-log-card__body--skeleton">
        <div className="a-card__skeleton-line a-log-card__skeleton-line--title" />
        <div className="a-log-card__skeleton-meta">
          <div className="a-card__skeleton-line a-log-card__skeleton-line--short" />
          <div className="a-card__skeleton-line a-log-card__skeleton-line--entity" />
          <div className="a-card__skeleton-line a-log-card__skeleton-line--actor" />
        </div>
      </div>
      <div className="a-log-card__skeleton-badge" />
    </div>
  );
}

export function LogCardList({
  logs: logsProp,
  users: usersProp,
  dataLoading: dataLoadingProp,
  emptyMessage = "No audit logs found.",
}: LogCardListProps) {
  const dashboard = useAdminDashboard();
  const logs = logsProp ?? dashboard.logs;
  const users = usersProp ?? dashboard.users;
  const dataLoading = dataLoadingProp ?? dashboard.dataLoading;

  const userNameById = (userId: string | null) =>
    users.find((item) => item.id === userId)?.name || userId || "-";

  return (
    <div className="a-list">
      {dataLoading ? (
        Array.from({ length: 8 }).map((_, i) => <LogCardSkeleton key={i} />)
      ) : logs.length ? (
        logs
          .slice(0, 40)
          .map((log) => (
            <LogCard
              key={log.id}
              log={log}
              actorName={userNameById(log.actor_user_id)}
            />
          ))
      ) : (
        <div className="a-list__empty">
          {emptyMessage}
        </div>
      )}
    </div>
  );
}

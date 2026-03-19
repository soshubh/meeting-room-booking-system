"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import { AdminSection } from "@/components/admin/AdminSection";
import { useAdminDashboard } from "@/hooks/use-admin-dashboard";
import { formatDateTime } from "@/lib/utils/employee";

export function AdminAuditLogSection() {
  const { logs, users, dataLoading } = useAdminDashboard();
  const userNameById = (userId: string | null) =>
    users.find((item) => item.id === userId)?.name || userId || "-";

  return (
    <AdminSection id="audit-log" eyebrow="Activity" title="Audit log">
      <Card className="minimal-card admin-fill-card">
        <CardHeader>
          <CardTitle>Recent activity</CardTitle>
        </CardHeader>
        <CardContent className="admin-scroll-card__content">
          <div className="content-stack">
            {dataLoading ? (
              <div className="empty-state">Loading activity...</div>
            ) : logs.length ? (
              logs.slice(0, 40).map((log) => (
                <article key={log.id} className="log-item">
                  <header>
                    <div>
                      <h3>{log.message}</h3>
                      <p className="muted">{formatDateTime(log.created_at)}</p>
                    </div>
                    <span className="pill">{log.action_type}</span>
                  </header>
                  <ul className="meta-list">
                    <li>
                      Entity: {log.entity_type} / {log.entity_id}
                    </li>
                    <li>Actor: {userNameById(log.actor_user_id)}</li>
                    <li>Source: {log.source}</li>
                  </ul>
                </article>
              ))
            ) : (
              <div className="empty-state">No audit logs found.</div>
            )}
          </div>
        </CardContent>
      </Card>
    </AdminSection>
  );
}

"use client";

import { Card, CardContent } from "@/components/ui/card";

import { AdminSection } from "@/components/admin/AdminSection";
import { useAdminDashboard } from "@/hooks/use-admin-dashboard";

export function AdminOverviewSection() {
  const { rooms, bookings, logs, dataLoading } = useAdminDashboard();

  return (
    <AdminSection id="overview" eyebrow="Dashboard" title="Overview">
      <div className="admin-stats">
        <Card className="minimal-card">
          <CardContent className="stat-block">
            <span className="stat-label">Rooms</span>
            <span className="stat-value">{dataLoading ? "..." : rooms.length}</span>
          </CardContent>
        </Card>
        <Card className="minimal-card">
          <CardContent className="stat-block">
            <span className="stat-label">Bookings</span>
            <span className="stat-value">{dataLoading ? "..." : bookings.length}</span>
          </CardContent>
        </Card>
        <Card className="minimal-card">
          <CardContent className="stat-block">
            <span className="stat-label">Logs</span>
            <span className="stat-value">{dataLoading ? "..." : logs.length}</span>
          </CardContent>
        </Card>
      </div>
    </AdminSection>
  );
}

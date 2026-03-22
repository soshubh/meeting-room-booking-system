import type { ReactNode } from "react";

import "./admin.css";

import { AdminLayout as AdminPageLayout } from "@/components/admin/AdminLayout";
import { AdminDashboardProvider } from "@/hooks/use-admin-dashboard";

export default function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <AdminDashboardProvider>
      <AdminPageLayout>{children}</AdminPageLayout>
    </AdminDashboardProvider>
  );
}

"use client";

import type { ReactNode } from "react";

import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminDashboardProvider, useAdminDashboard } from "@/hooks/use-admin-dashboard";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";

function AdminDashboardFrame({ children }: { children: ReactNode }) {
  const { authLoading } = useAdminDashboard();

  return (
    <SidebarProvider defaultOpen>
      <AdminSidebar />
      <SidebarInset className="admin-shell">
        <main className="admin-page admin-viewport">
          <section
            id="admin-dashboard"
            className={`admin-dashboard ${authLoading ? "admin-dashboard--loading" : ""}`}
          >
            {children}
          </section>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}

export function AdminDashboardShell({ children }: { children: ReactNode }) {
  return (
    <AdminDashboardProvider>
      <AdminDashboardFrame>{children}</AdminDashboardFrame>
    </AdminDashboardProvider>
  );
}

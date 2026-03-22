"use client";

import type { ReactNode } from "react";

import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";

type AdminLayoutProps = {
  children: ReactNode;
};

export function AdminLayout({ children }: AdminLayoutProps) {
  return (
    <SidebarProvider defaultOpen className="a-sidebar-provider">
      <div className="a-shell">
        <div className="a-mobile-sidebar-toggle">
          <SidebarTrigger className="a-mobile-sidebar-toggle__button" />
        </div>
        <AdminSidebar />
        <main className="a-page">
          <section id="admin-dashboard" className="a-dashboard">
            {children}
          </section>
        </main>
      </div>
    </SidebarProvider>
  );
}

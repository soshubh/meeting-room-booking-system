"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Audit01Icon,
  Calendar01Icon,
  DashboardSquare01Icon,
  Shield01Icon,
} from "@hugeicons/core-free-icons";
import { useMemo } from "react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { useAdminDashboard } from "@/hooks/use-admin-dashboard";

const items = [
  { href: "/admin", label: "Overview", icon: DashboardSquare01Icon },
  { href: "/admin/rooms", label: "Rooms", icon: Shield01Icon },
  { href: "/admin/bookings", label: "Bookings", icon: Calendar01Icon },
  { href: "/admin/audit-log", label: "Audit log", icon: Audit01Icon },
];

export function AdminSidebar() {
  const { state } = useSidebar();
  const pathname = usePathname();
  const { logout, refreshDashboard, refreshing, user } = useAdminDashboard();
  const isCollapsed = state === "collapsed";
  const initials = useMemo(() => user?.name?.trim().charAt(0).toUpperCase() || "A", [user]);

  return (
    <Sidebar className="admin-app-sidebar">
      <SidebarHeader className="admin-sidebar__header">
        <div className="admin-sidebar__brand">
          <SidebarTrigger className="admin-sidebar__trigger" />
          {!isCollapsed ? (
            <div className="admin-sidebar__brand-copy">
              <h2 className="admin-sidebar__title">MROS</h2>
            </div>
          ) : (
            <h2 className="admin-sidebar__title">MROS</h2>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent className="admin-sidebar__content">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname === item.href}
                    className={isCollapsed ? "justify-center px-0" : undefined}
                  >
                    <Link href={item.href}>
                      <HugeiconsIcon icon={item.icon} strokeWidth={2} className="size-4" />
                      {!isCollapsed ? <span>{item.label}</span> : null}
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="admin-sidebar__footer">
        <div className="admin-sidebar__identity-wrap">
          <div className="admin-sidebar__identity">
            <div className="admin-sidebar__avatar">{initials}</div>
            <div
              className={`admin-sidebar__identity-copy ${isCollapsed ? "admin-sidebar__identity-copy--hidden" : ""}`}
            >
              <p className="admin-sidebar__identity-name">{user?.name || "Loading..."}</p>
              <p className="admin-sidebar__identity-email">{user?.email || ""}</p>
            </div>
          </div>
          <div className="admin-sidebar__menu" role="menu" aria-label="Admin actions">
            <button
              className="admin-sidebar__menu-button"
              type="button"
              onClick={() => void refreshDashboard()}
            >
              {refreshing ? "Refreshing..." : "Refresh"}
            </button>
            <button
              className="admin-sidebar__menu-button admin-sidebar__menu-button--danger"
              type="button"
              onClick={() => void logout()}
            >
              Logout
            </button>
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}

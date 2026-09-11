"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Audit01Icon,
  Calendar01Icon,
  DashboardSquare01Icon,
  Logout03Icon,
  Mail01Icon,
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
} from "@/components/ui/sidebar";
import Logo from "@/components/ui/Logo.png";
import { useAdminDashboard } from "@/hooks/use-admin-dashboard";

const items = [
  { href: "/admin/overview", label: "Overview", icon: DashboardSquare01Icon },
  { href: "/admin/bookings", label: "Bookings", icon: Calendar01Icon },
  { href: "/admin/rooms", label: "Rooms", icon: Shield01Icon },
  { href: "/admin/notifciation", label: "Notifications", icon: Mail01Icon },
  { href: "/admin/audit-log", label: "Audit log", icon: Audit01Icon },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const { logout, user } = useAdminDashboard();
  const initials = useMemo(() => user?.name?.trim().charAt(0).toUpperCase() || "A", [user]);
  const userName = user?.name || "Loading...";
  const userEmail = user?.email || "";

  const isActive = (href: string) =>
    href === "/admin/overview"
      ? pathname === "/admin" || pathname === href
      : pathname === href;

  return (
    <Sidebar collapsible="icon" className="a-sidebar">
      <SidebarHeader>
        <div className="a-sidebar__brand">
          <Image
            src={Logo}
            alt="GradRight"
            className="a-sidebar__logo"
            priority
          />
          <SidebarTrigger className="a-sidebar__trigger" />
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu className="a-sidebar__menu">
              {items.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton asChild isActive={isActive(item.href)}>
                    <Link
                      href={item.href}
                      className={isActive(item.href)
                        ? "a-sidebar__nav-link a-sidebar__nav-link--active"
                        : "a-sidebar__nav-link"}
                    >
                      <HugeiconsIcon
                        icon={item.icon}
                        strokeWidth={2}
                        className="a-sidebar__icon"
                      />
                      <span>{item.label}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <div className="a-sidebar__profile">
          <div className="group a-sidebar__profile-trigger">
            <div className="a-sidebar__profile-row">
              <div className="a-sidebar__avatar">
                {initials}
              </div>
              <p className="a-sidebar__profile-name">{userName}</p>
            </div>
            <div
              className="a-sidebar__profile-menu"
              role="menu"
              aria-label="Admin profile details"
            >
              <p className="a-sidebar__profile-menu-name">{userName}</p>
              {userEmail ? (
                <p className="a-sidebar__profile-menu-email">{userEmail}</p>
              ) : null}
            </div>
          </div>
          <button
            className="a-sidebar__logout"
            type="button"
            onClick={() => void logout()}
          >
            <HugeiconsIcon
              icon={Logout03Icon}
              strokeWidth={2}
              className="a-sidebar__icon"
            />
            <span className="sr-only">Logout</span>
          </button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}

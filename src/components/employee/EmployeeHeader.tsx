"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import type { ClientAuthUser } from "@/lib/client-auth";

type EmployeeHeaderProps = {
  user: ClientAuthUser | null;
  onLogout: () => void;
};

export function EmployeeHeader({ user, onLogout }: EmployeeHeaderProps) {
  const avatarLetter = (user?.name || user?.email || "U")
    .trim()
    .charAt(0)
    .toUpperCase();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    if (menuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [menuOpen]);

  return (
    <header className="employee-navbar">
      {/* Brand */}
      <div className="employee-navbar__brand">MROS</div>

      {/* Search */}
      <div className="employee-navbar__search-wrap">
        <svg
          className="employee-navbar__search-icon"
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden
        >
          <circle cx="11" cy="11" r="8" />
          <path d="M21 21l-4.35-4.35" />
        </svg>
        <input
          className="employee-navbar__search"
          type="text"
          placeholder="Search rooms, bookings..."
          aria-label="Search"
        />
      </div>

      {/* Avatar + dropdown */}
      <div
        className="employee-navbar__profile"
        ref={menuRef}
        onMouseEnter={() => setMenuOpen(true)}
        onMouseLeave={() => setMenuOpen(false)}
      >
        <button
          type="button"
          className="employee-navbar__avatar"
          aria-label="Profile menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((v) => !v)}
        >
          {avatarLetter}
        </button>

        {/* Only mounted when open — never blocks clicks when closed */}
        {menuOpen && (
          <div className="employee-profile-menu employee-profile-menu--open">
            <p className="employee-profile-menu__name">
              {user?.name || "User"}
            </p>
            <p className="employee-profile-menu__email">{user?.email || "—"}</p>
            <Button
              variant="outline"
              size="sm"
              className="w-full rounded-full"
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onLogout();
              }}
            >
              Sign out
            </Button>
          </div>
        )}
      </div>
    </header>
  );
}

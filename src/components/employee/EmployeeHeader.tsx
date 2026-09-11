"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import type { ClientAuthUser } from "@/lib/client-auth";
import Logo from "@/components/ui/Logo.png";

type EmployeeHeaderProps = {
  user: ClientAuthUser | null;
  onLogout: () => void;
  showSearch?: boolean;
};

export function EmployeeHeader({ user, onLogout, showSearch = true }: EmployeeHeaderProps) {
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
      <div className="employee-navbar__brand">
        <Image
          src={Logo}
          alt="GradRight"
          className="employee-navbar__brand-logo"
          priority
        />
      </div>

      {showSearch && (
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
      )}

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
              Logout
            </Button>
          </div>
        )}
      </div>
    </header>
  );
}

"use client";

import { useMemo, useState } from "react";

import { AdminSection } from "@/components/admin/AdminSection";
import { SectionHeader } from "@/components/admin/SectionHeader";
import { LogCardList } from "@/components/admin/audit-log/LogCardList";
import { useAdminDashboard } from "@/hooks/use-admin-dashboard";

export function AdminAuditLogSection() {
  const { logs, users, dataLoading } = useAdminDashboard();
  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] = useState("ALL");

  const actionOptions = useMemo(
    () => ["ALL", ...new Set(logs.map((log) => log.action_type).filter(Boolean))],
    [logs],
  );

  const filteredLogs = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return logs.filter((log) => {
      const actorName =
        users.find((user) => user.id === log.actor_user_id)?.name ||
        log.actor_user_id ||
        "";

      const matchesFilter =
        actionFilter === "ALL" || log.action_type === actionFilter;

      if (!matchesFilter) {
        return false;
      }

      if (!normalizedSearch) {
        return true;
      }

      const haystack = [
        log.message,
        actorName,
        log.entity_type,
        log.entity_id,
        log.source,
        log.action_type,
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(normalizedSearch);
    });
  }, [actionFilter, logs, search, users]);

  return (
    <AdminSection id="audit-log" className="admin-audit-page">
      <SectionHeader
        title="Recent activity"
        sticky
        search={
          <input
            className="admin-section-control admin-section-control--search"
            type="search"
            placeholder="Search activity"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Search audit activity"
          />
        }
        filter={
          <select
            className="admin-section-control admin-section-control--filter"
            value={actionFilter}
            onChange={(event) => setActionFilter(event.target.value)}
            aria-label="Filter audit activity by action"
          >
            {actionOptions.map((option) => (
              <option key={option} value={option}>
                {option === "ALL" ? "All actions" : option}
              </option>
            ))}
          </select>
        }
      />
      <div className="admin-audit-page__body">
        <LogCardList
          logs={filteredLogs}
          users={users}
          dataLoading={dataLoading}
          emptyMessage="No matching audit logs."
        />
      </div>
    </AdminSection>
  );
}

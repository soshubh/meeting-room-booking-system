"use client";

import { useMemo, useState } from "react";

import {
  ChartContainer,
  type ChartConfig,
} from "@/components/ui/chart";
import { AdminOverviewTooltip } from "@/components/admin/overview/AdminOverviewTooltip";
import type { EnrichedBooking } from "@/lib/utils/admin-overview";

type AdminBookingTimelineProps = {
  bookings: EnrichedBooking[];
};

const DAY_MINUTES = 24 * 60;
const ROW_GAP = 6;
const MIN_BAR_HEIGHT = 12;
const chartConfig = {
  bookings: {
    label: "Bookings",
    color: "var(--admin-color-primary)",
  },
} satisfies ChartConfig;

type TimelineRow = {
  id: string;
  roomName: string;
  status: EnrichedBooking["status"];
  startLabel: string;
  endLabel: string;
  startMinute: number;
  endMinute: number;
  left: number;
  width: number;
  top: string;
  height: string;
};

function toMinuteOfDay(date: Date) {
  return date.getHours() * 60 + date.getMinutes();
}

function formatTime(date: Date) {
  return date.toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

export function AdminBookingTimeline({ bookings }: AdminBookingTimelineProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const rows = useMemo<TimelineRow[]>(() => {
    const visibleBookings = [...bookings].sort(
      (a, b) => a.startTime.getTime() - b.startTime.getTime(),
    );

    const totalRows = visibleBookings.length;
    const gapPercent =
      totalRows > 1 ? ((totalRows - 1) * ROW_GAP) / totalRows : 0;
    const rowHeightPercent = Math.max(
      (100 - gapPercent) / Math.max(totalRows, 1),
      MIN_BAR_HEIGHT,
    );

    return visibleBookings.map((b, i) => {
        const startMinute = toMinuteOfDay(b.startTime);
        const endMinute = Math.max(startMinute + 5, toMinuteOfDay(b.endTime));
        const topPercent =
          totalRows <= 1
            ? 0
            : i * rowHeightPercent + (i * ROW_GAP * 100) / 250;

        return {
          id: b.id,
          roomName: b.roomName,
          status: b.status,
          startLabel: formatTime(b.startTime),
          endLabel: formatTime(b.endTime),
          startMinute,
          endMinute,
          left: (startMinute / DAY_MINUTES) * 100,
          width: ((endMinute - startMinute) / DAY_MINUTES) * 100,
          top: `${topPercent}%`,
          height:
            totalRows === 1
              ? "100%"
              : `calc((100% - ${(totalRows - 1) * ROW_GAP}px) / ${totalRows})`,
        };
      });
  }, [bookings]);

  const hovered = rows.find((r) => r.id === hoveredId) ?? null;

  if (rows.length === 0) {
    return (
      <div className="admin-overview-media admin-overview-media--fill admin-booking-timeline--empty">
        No bookings on this day.
      </div>
    );
  }

  return (
    <div className="admin-overview-media admin-overview-media--fill">
      {hovered && (
        <div
          className="admin-booking-timeline__tooltip"
          style={{
            left: `clamp(0px, calc(${hovered.left + hovered.width / 2}% - 80px), calc(100% - 160px))`,
            top: `calc(${hovered.top} - 48px)`,
          }}
        >
          <AdminOverviewTooltip
            variant="timeline"
            title={hovered.roomName}
            description={`${hovered.startLabel} – ${hovered.endLabel}`}
          />
        </div>
      )}

      <ChartContainer
        config={chartConfig}
        responsive={false}
        className="admin-overview-media__body w-full"
      >
        <div className="admin-booking-timeline__body">
          {rows.map((row) => (
            <button
              key={row.id}
              type="button"
              className={`admin-booking-timeline__bar${
                row.status === "CANCELLED"
                  ? " admin-booking-timeline__bar--cancelled"
                  : ""
              }${hoveredId === row.id ? " admin-booking-timeline__bar--hovered" : ""}`}
              style={{
                left: `${row.left}%`,
                width: `${row.width}%`,
                top: row.top,
                height: row.height,
              }}
              onMouseEnter={() => setHoveredId(row.id)}
              onMouseLeave={() => setHoveredId(null)}
              onFocus={() => setHoveredId(row.id)}
              onBlur={() => setHoveredId(null)}
              aria-label={`${row.roomName}: ${row.startLabel} to ${row.endLabel}`}
            />
          ))}
        </div>
      </ChartContainer>

      <div className="admin-overview-media__axis" aria-hidden="true">
        <span className="admin-overview-media__axis-label">12:00am</span>
        <span className="admin-overview-media__axis-label">11:59pm</span>
      </div>
    </div>
  );
}

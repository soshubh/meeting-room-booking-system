"use client";

import { useMemo } from "react";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";

import {
  ChartContainer,
  ChartTooltip,
  type ChartConfig,
} from "@/components/ui/chart";
import { AdminOverviewChartTooltip } from "@/components/admin/overview/AdminOverviewTooltip";
import type { MinuteBookingPoint } from "@/lib/utils/admin-overview";

type AdminOverviewChartProps = {
  data: MinuteBookingPoint[];
};

const chartConfig = {
  bookings: {
    label: "Bookings",
    color: "var(--admin-chart-stroke)",
  },
} satisfies ChartConfig;

function smoothData(
  data: { minute: number; label: string; bookings: number }[],
  sigma = 20,
) {
  const raw = data.map((d) => d.bookings);
  const smoothed = new Array(raw.length).fill(0);
  const radius = Math.ceil(sigma * 3);

  for (let i = 0; i < raw.length; i++) {
    if (raw[i] === 0) continue;
    for (let j = -radius; j <= radius; j++) {
      const idx = i + j;
      if (idx < 0 || idx >= raw.length) continue;
      smoothed[idx] += raw[i] * Math.exp(-(j * j) / (2 * sigma * sigma));
    }
  }

  const rawMax = Math.max(...raw, 1);
  const smoothMax = Math.max(...smoothed, 1);
  const scale = rawMax / smoothMax;

  const STEP = 5;
  const downsampled: {
    minute: number;
    label: string;
    bookings: number;
    rawBookings: number;
    isPeak: boolean;
  }[] = [];

  // Collect minutes that had actual raw bookings
  const rawBookingMinutes = new Set(
    raw.map((v, i) => (v > 0 ? i : -1)).filter((i) => i >= 0),
  );

  for (let i = 0; i < raw.length; i += STEP) {
    const bucketSmoothed =
      smoothed.slice(i, i + STEP).reduce((s, v) => s + v, 0) / STEP;
    const bucketRaw = raw.slice(i, i + STEP).reduce((s, v) => s + v, 0);

    // Mark as dot if any minute in this bucket had a real booking
    const hasDot = Array.from({ length: STEP }, (_, k) =>
      rawBookingMinutes.has(i + k),
    ).some(Boolean);

    downsampled.push({
      ...data[i],
      bookings: bucketSmoothed * scale,
      rawBookings: bucketRaw,
      isPeak: hasDot,
    });
  }

  return downsampled;
}

function BookingDot(props: {
  cx?: number;
  cy?: number;
  payload?: { isPeak?: boolean };
}) {
  const { cx, cy, payload } = props;
  if (!payload?.isPeak || cx === undefined || cy === undefined) return null;
  return (
    <circle
      cx={cx}
      cy={cy}
      r={3}
      fill="var(--admin-chart-stroke)"
      stroke="var(--admin-chart-dot-stroke)"
      strokeWidth={1}
    />
  );
}

export function AdminOverviewChart({ data }: AdminOverviewChartProps) {
  const rawData = useMemo(
    () =>
      data.map((p) => ({
        minute: p.minute,
        label: p.label,
        bookings: p.count,
      })),
    [data],
  );

  const chartData = useMemo(() => smoothData(rawData), [rawData]);

  const upperDomain = useMemo(() => {
    const max = Math.max(...rawData.map((p) => p.bookings), 0);
    return max === 0 ? 1 : max + 1;
  }, [rawData]);

  const hasBookings = useMemo(
    () => rawData.some((point) => point.bookings > 0),
    [rawData],
  );

  if (!hasBookings) {
    return (
      <div className="admin-overview-media admin-overview-media--fill admin-booking-timeline--empty">
        No bookings on this day.
      </div>
    );
  }

  return (
    <div className="admin-overview-media admin-overview-media--fill">
      <div style={{ overflow: "visible", width: "100%" }}>
        <ChartContainer
          config={chartConfig}
          className="admin-overview-media__body w-full"
          style={{ height: "var(--admin-chart-height)", overflow: "visible" }}
        >
          <AreaChart
            data={chartData}
            margin={{ top: 16, left: 14, right: 14, bottom: 4 }}
          >
            <defs>
              <linearGradient id="fillBookings" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor="var(--admin-chart-fill-strong)"
                  stopOpacity={1}
                />
                <stop
                  offset="95%"
                  stopColor="var(--admin-chart-fill-soft)"
                  stopOpacity={1}
                />
              </linearGradient>
            </defs>

            <CartesianGrid vertical={false} />
            <YAxis hide allowDecimals={false} domain={[0, upperDomain]} />

            <XAxis
              type="number"
              dataKey="minute"
              domain={[0, 1439]}
              height={0}
              tick={false}
              tickLine={false}
              axisLine={false}
            />

            <ChartTooltip
              cursor={false}
              content={<AdminOverviewChartTooltip />}
            />

            <Area
              dataKey="bookings"
              type="monotone"
              fill="url(#fillBookings)"
              fillOpacity={1}
              stroke="var(--admin-chart-stroke)"
              strokeWidth={2}
              dot={<BookingDot />}
              activeDot={{
                r: 4,
                fill: "var(--admin-chart-stroke)",
                stroke: "var(--admin-chart-dot-stroke)",
                strokeWidth: 1,
              }}
              isAnimationActive={false}
            />
          </AreaChart>
        </ChartContainer>
      </div>

      <div className="admin-overview-media__axis" aria-hidden="true">
        <span className="admin-overview-media__axis-label">12:00am</span>
        <span className="admin-overview-media__axis-label">11:59pm</span>
      </div>
    </div>
  );
}

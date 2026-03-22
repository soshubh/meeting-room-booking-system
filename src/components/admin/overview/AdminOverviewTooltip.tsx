"use client";

import { useChart } from "@/components/ui/chart";

type BaseTooltipProps = {
  title: string;
};

type ActivityTooltipProps = BaseTooltipProps & {
  variant: "activity";
  label: string;
  value: number | string;
  color?: string;
};

type TimelineTooltipProps = BaseTooltipProps & {
  variant: "timeline";
  description: string;
};

type AdminOverviewTooltipProps = ActivityTooltipProps | TimelineTooltipProps;

export function AdminOverviewTooltip(props: AdminOverviewTooltipProps) {
  return (
    <div className="admin-overview-tooltip">
      <div className="admin-overview-tooltip__title">{props.title}</div>
      {props.variant === "activity" ? (
        <div className="admin-overview-tooltip__row">
          <div className="admin-overview-tooltip__meta">
            <span
              className="admin-overview-tooltip__dot"
              style={{ backgroundColor: props.color ?? "currentColor" }}
            />
            <span className="admin-overview-tooltip__label">{props.label}</span>
          </div>
          <span className="admin-overview-tooltip__value">{props.value}</span>
        </div>
      ) : (
        <div className="admin-overview-tooltip__description">
          {props.description}
        </div>
      )}
    </div>
  );
}

type RechartsTooltipPayloadItem = {
  color?: string;
  dataKey?: string | number;
  name?: string | number;
  payload?: {
    label?: string;
    rawBookings?: number;
  };
  value?: number | string;
};

type AdminOverviewChartTooltipProps = {
  active?: boolean;
  payload?: RechartsTooltipPayloadItem[];
};

export function AdminOverviewChartTooltip({
  active,
  payload,
}: AdminOverviewChartTooltipProps) {
  const { config } = useChart();

  if (!active || !payload?.length) {
    return null;
  }

  const item = payload[0];
  const key = String(item.dataKey ?? "");
  const itemConfig = config[key];

  return (
    <AdminOverviewTooltip
      variant="activity"
      title={item.payload?.label ?? ""}
      label={String(itemConfig?.label ?? item.name ?? key)}
      value={item.payload?.rawBookings ?? item.value ?? 0}
      color={item.color ?? itemConfig?.color}
    />
  );
}

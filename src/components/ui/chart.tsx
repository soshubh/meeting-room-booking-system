"use client";

import * as React from "react";
import * as RechartsPrimitive from "recharts";

import { cn } from "@/lib/utils";

export type ChartConfig = Record<
  string,
  {
    label?: React.ReactNode;
    color?: string;
  }
>;

const ChartContext = React.createContext<{ config: ChartConfig } | null>(null);

export function useChart() {
  const context = React.useContext(ChartContext);

  if (!context) {
    throw new Error("Chart components must be used within ChartContainer.");
  }

  return context;
}

type ChartContainerProps = React.ComponentProps<"div"> & {
  config: ChartConfig;
  responsive?: boolean;
};

export function ChartContainer({
  config,
  className,
  children,
  style,
  responsive = true,
  ...props
}: ChartContainerProps) {
  const chartStyle = React.useMemo(
    () =>
      Object.fromEntries(
        Object.entries(config)
          .filter(([, item]) => Boolean(item.color))
          .map(([key, item]) => [`--color-${key}`, item.color]),
      ) as React.CSSProperties,
    [config],
  );

  return (
    <ChartContext.Provider value={{ config }}>
      <div
        data-slot="chart"
        className={cn(
          "flex justify-center text-xs outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-0 [&_.recharts-cartesian-axis-tick_text]:fill-muted-foreground [&_.recharts-cartesian-grid_line]:stroke-border/60 [&_.recharts-curve.recharts-tooltip-cursor]:stroke-border [&_.recharts-dot[stroke='#fff']]:stroke-transparent [&_.recharts-layer]:outline-none [&_svg]:outline-none [&_svg:focus]:outline-none [&_svg:focus-visible]:outline-none [&_svg_*:focus]:outline-none [&_svg_*:focus-visible]:outline-none",
          className,
        )}
        style={{ ...chartStyle, ...style }}
        {...props}
      >
        {responsive ? (
          <RechartsPrimitive.ResponsiveContainer width="100%" height="100%">
            {children}
          </RechartsPrimitive.ResponsiveContainer>
        ) : (
          children
        )}
      </div>
    </ChartContext.Provider>
  );
}

export const ChartTooltip = RechartsPrimitive.Tooltip;

type ChartTooltipContentProps = RechartsPrimitive.TooltipContentProps<
  RechartsPrimitive.TooltipValueType,
  string | number
> & {
  hideLabel?: boolean;
};

export function ChartTooltipContent({
  active,
  payload,
  label,
  hideLabel = false,
  formatter,
  labelFormatter,
}: ChartTooltipContentProps) {
  const { config } = useChart();

  if (!active || !payload?.length) {
    return null;
  }

  return (
    <div className="grid min-w-[8rem] gap-2 rounded-xl border border-border bg-background px-3 py-2 text-xs shadow-sm">
      {!hideLabel && label ? (
        <div className="font-medium text-foreground">
          {labelFormatter ? labelFormatter(label, payload) : label}
        </div>
      ) : null}
      <div className="grid gap-1">
        {payload.map((item: RechartsPrimitive.TooltipPayloadEntry) => {
          const key = String(item.dataKey ?? "");
          const itemConfig = config[key];
          const formattedValue = formatter
            ? formatter(item.value, item.name, item, item.payload, payload)
            : item.value;
          const displayValue = Array.isArray(formattedValue)
            ? formattedValue[0]
            : formattedValue;
          const displayName = Array.isArray(formattedValue)
            ? formattedValue[1]
            : itemConfig?.label ?? item.name ?? key;

          return (
            <div
              key={`${item.dataKey}-${item.name}`}
              className="flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-2 text-muted-foreground">
                <span
                  className="size-2 rounded-full"
                  style={{
                    backgroundColor:
                      item.color ?? itemConfig?.color ?? "currentColor",
                  }}
                />
                <span>{displayName}</span>
              </div>
              <span className="font-medium tabular-nums text-foreground">
                {displayValue}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

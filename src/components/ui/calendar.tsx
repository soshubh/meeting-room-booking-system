"use client";

import * as React from "react";
import { DayPicker } from "react-day-picker";
import type { ComponentProps } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  ArrowDown01Icon,
} from "@hugeicons/core-free-icons";

import { cn } from "@/lib/utils";

export type CalendarProps = ComponentProps<typeof DayPicker>;

export function Calendar({
  className,
  classNames,
  captionLayout = "label",
  showOutsideDays = true,
  ...props
}: CalendarProps) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      captionLayout={captionLayout}
      className={cn("p-3", className)}
      classNames={{
        months: "flex flex-col gap-3",
        month: "space-y-3",
        caption:
          "relative flex items-center justify-center gap-2 pt-1 text-sm font-semibold",
        caption_label: "text-sm font-semibold",
        nav: "flex items-center gap-1",
        button_previous:
          "absolute left-1 inline-flex h-7 w-7 items-center justify-center rounded-md text-foreground transition-colors hover:bg-muted",
        button_next:
          "absolute right-1 inline-flex h-7 w-7 items-center justify-center rounded-md text-foreground transition-colors hover:bg-muted",
        month_caption: "flex items-center justify-center gap-2",
        dropdowns: "flex items-center gap-2",
        dropdown:
          "h-8 rounded-md border border-border bg-background px-2 text-sm outline-none",
        months_dropdown: "h-8",
        years_dropdown: "h-8",
        table: "w-full border-collapse",
        weekdays: "flex",
        weekday:
          "flex h-9 w-9 items-center justify-center text-sm font-medium text-muted-foreground",
        week: "mt-1 flex w-full",
        day: "h-9 w-9 p-0 text-sm",
        day_button:
          "flex h-9 w-9 items-center justify-center rounded-lg border border-transparent text-sm font-normal text-foreground transition-colors hover:bg-primary/10",
        selected:
          "[&>button]:border-primary [&>button]:bg-primary [&>button]:text-primary-foreground hover:[&>button]:bg-primary/90",
        today:
          "[&>button]:border-primary [&>button]:bg-background [&>button]:text-primary [&>button]:font-medium hover:[&>button]:bg-primary/5",
        outside: "[&>button]:text-muted-foreground",
        disabled: "[&>button]:text-muted-foreground [&>button]:opacity-50",
        hidden: "invisible",
        ...classNames,
      }}
      components={{
        Chevron: ({ orientation, className: iconClassName }) => {
          const icon =
            orientation === "left"
              ? ArrowLeft01Icon
              : orientation === "right"
                ? ArrowRight01Icon
                : ArrowDown01Icon;

          return (
            <HugeiconsIcon
              icon={icon}
              strokeWidth={2}
              className={cn("size-4", iconClassName)}
            />
          );
        },
      }}
      {...props}
    />
  );
}

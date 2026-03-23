"use client";

import { useMemo, useState } from "react";
import { format } from "date-fns";
import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

type EmployeeDateTimeFieldProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
};

export const splitDateTime = (value: string) => {
  if (!value) {
    return { date: "", time: "" };
  }

  const [datePart, timePart = ""] = value.split("T");
  return {
    date: datePart || "",
    time: timePart.slice(0, 5),
  };
};

export const mergeDateTime = (date: string, time: string) => {
  if (!date || !time) {
    return "";
  }
  return `${date}T${time}`;
};

export const parseLocalDate = (datePart?: string) => {
  if (!datePart) {
    return undefined;
  }
  const [y, m, d] = datePart.split("-").map(Number);
  if (!y || !m || !d) {
    return undefined;
  }
  return new Date(y, m - 1, d);
};

export const formatDatePart = (date: Date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

type EmployeeDatePickerInputProps = {
  id: string;
  date: string;
  onDateChange: (date: string) => void;
  onClear?: () => void;
};

export function EmployeeDatePickerInput({
  id,
  date,
  onDateChange,
  onClear,
}: EmployeeDatePickerInputProps) {
  const [open, setOpen] = useState(false);
  const selectedDate = useMemo(() => parseLocalDate(date), [date]);

  return (
    <div className="relative">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            id={id}
            type="button"
            variant="outline"
            className="w-full justify-start pr-20 font-normal data-[empty=true]:text-muted-foreground aria-expanded:bg-background aria-expanded:text-foreground"
            data-empty={!selectedDate}
          >
            {selectedDate ? format(selectedDate, "PPP") : "Select date"}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto overflow-hidden p-0" align="start">
          <Calendar
            mode="single"
            selected={selectedDate}
            captionLayout="label"
            onSelect={(nextDate) => {
              if (!nextDate) {
                return;
              }
              onDateChange(formatDatePart(nextDate));
              setOpen(false);
            }}
          />
        </PopoverContent>
      </Popover>

      <span
        aria-hidden
        className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-muted-foreground"
      >
        ▾
      </span>

      {selectedDate && onClear ? (
        <button
          type="button"
          className="absolute top-1/2 right-10 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          onClick={onClear}
          aria-label="Clear date"
        >
          <HugeiconsIcon icon={Cancel01Icon} strokeWidth={2} className="size-3.5" />
        </button>
      ) : null}
    </div>
  );
}

type EmployeeTimeInputProps = {
  id: string;
  value: string;
  onChange: (time: string) => void;
  required?: boolean;
  onClear?: () => void;
};

export function EmployeeTimeInput({
  id,
  value,
  onChange,
  required = false,
  onClear,
}: EmployeeTimeInputProps) {
  return (
    <div className="relative">
      <Input
        type="time"
        id={id}
        step="60"
        value={value}
        onChange={(event) => onChange(event.target.value.slice(0, 5))}
        required={required}
        className="appearance-none bg-background pr-10 [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none"
      />

      {value && onClear ? (
        <button
          type="button"
          className="absolute top-1/2 right-3 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          onClick={onClear}
          aria-label="Clear time"
        >
          <HugeiconsIcon icon={Cancel01Icon} strokeWidth={2} className="size-3.5" />
        </button>
      ) : null}
    </div>
  );
}

export function EmployeeDateTimeField({
  id,
  label,
  value,
  onChange,
  required = false,
}: EmployeeDateTimeFieldProps) {
  const { date, time } = splitDateTime(value);
  const selectedTime = time || "09:00";

  return (
    <FieldGroup>
      <FieldLabel
        htmlFor={`${id}-date`}
        className="text-xs font-semibold uppercase tracking-wider"
        style={{ color: "var(--muted)" }}
      >
        {label}
      </FieldLabel>

      <FieldGroup className="flex-row items-end gap-2">
        <Field className="flex-1">
          <FieldLabel htmlFor={`${id}-date`}>Date</FieldLabel>
          <EmployeeDatePickerInput
            id={`${id}-date`}
            date={date}
            onDateChange={(nextDate) => onChange(mergeDateTime(nextDate, selectedTime))}
          />
        </Field>

        <Field className="w-36">
          <FieldLabel htmlFor={`${id}-time`}>Time</FieldLabel>
          <EmployeeTimeInput
            id={`${id}-time`}
            value={selectedTime}
            onChange={(nextTime) => onChange(mergeDateTime(date, nextTime))}
            required={required}
          />
        </Field>
      </FieldGroup>
    </FieldGroup>
  );
}

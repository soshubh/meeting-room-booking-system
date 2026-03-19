"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  EmployeeDatePickerInput,
  EmployeeTimeInput,
  splitDateTime,
  mergeDateTime,
  formatDatePart,
} from "@/components/employee/EmployeeDateTimeField";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type EmployeeAvailabilityPanelProps = {
  start: string;
  end: string;
  loading: boolean;
  onStartChange: (value: string) => void;
  onEndChange: (value: string) => void;
  onSubmit: () => Promise<void>;
  onClear: () => void;
};

export function EmployeeAvailabilityPanel({
  start,
  end,
  loading,
  onStartChange,
  onEndChange,
  onSubmit,
  onClear,
}: EmployeeAvailabilityPanelProps) {
  const [mode, setMode] = useState<"SINGLE" | "MULTI">("SINGLE");
  const singleDateAutoFillEnabledRef = useRef(true);

  const startParts = splitDateTime(start);
  const endParts = splitDateTime(end);
  const singleDate = startParts.date || endParts.date || "";
  const singleStartTime = startParts.time || "09:00";
  const singleEndTime = endParts.time || "10:00";
  const multiStartDate = startParts.date || "";
  const multiStartTime = startParts.time || "09:00";
  const multiEndDate = endParts.date || "";
  const multiEndTime = endParts.time || "10:00";

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await onSubmit();
  };

  const handleSingleDateChange = (date: string) => {
    if (!date) {
      return;
    }
    singleDateAutoFillEnabledRef.current = false;
    onStartChange(mergeDateTime(date, singleStartTime));
    onEndChange(mergeDateTime(date, singleEndTime));
  };

  const handleSingleStartTimeChange = (time: string) => {
    const date = singleDate || formatDatePart(new Date());
    onStartChange(mergeDateTime(date, time));
    if (!singleDate) {
      onEndChange(mergeDateTime(date, singleEndTime));
    }
  };

  const handleSingleEndTimeChange = (time: string) => {
    const date = singleDate || formatDatePart(new Date());
    onEndChange(mergeDateTime(date, time));
    if (!singleDate) {
      onStartChange(mergeDateTime(date, singleStartTime));
    }
  };

  const handleMultiStartDateChange = (date: string) => {
    onStartChange(mergeDateTime(date, multiStartTime));
  };

  const handleMultiStartTimeChange = (time: string) => {
    const date = multiStartDate || formatDatePart(new Date());
    onStartChange(mergeDateTime(date, time));
  };

  const handleMultiEndDateChange = (date: string) => {
    onEndChange(mergeDateTime(date, multiEndTime));
  };

  const handleMultiEndTimeChange = (time: string) => {
    const date = multiEndDate || formatDatePart(new Date());
    onEndChange(mergeDateTime(date, time));
  };

  const handleClear = () => {
    setMode("SINGLE");
    singleDateAutoFillEnabledRef.current = false;
    onClear();
  };

  useEffect(() => {
    if (mode !== "SINGLE" || !singleDateAutoFillEnabledRef.current || singleDate) {
      return;
    }

    const today = formatDatePart(new Date());
    onStartChange(mergeDateTime(today, singleStartTime));
    onEndChange(mergeDateTime(today, singleEndTime));
    singleDateAutoFillEnabledRef.current = false;
  }, [
    mode,
    singleDate,
    singleStartTime,
    singleEndTime,
    onStartChange,
    onEndChange,
  ]);

  useEffect(() => {
    if (mode !== "SINGLE" || !singleDate) {
      return;
    }

    const normalizedStart = mergeDateTime(singleDate, singleStartTime);
    const normalizedEnd = mergeDateTime(singleDate, singleEndTime);

    if (start !== normalizedStart) {
      onStartChange(normalizedStart);
    }

    if (end !== normalizedEnd) {
      onEndChange(normalizedEnd);
    }
  }, [mode, singleDate, start, end, singleStartTime, singleEndTime, onStartChange, onEndChange]);

  return (
    <Card className="minimal-card employee-availability-panel">
      <CardHeader className="booking-panel__header">
        <CardTitle className="text-lg">Find a room</CardTitle>
        <Select
          value={mode}
          onValueChange={(value) => {
            const nextMode = value as "SINGLE" | "MULTI";
            setMode(nextMode);
            if (nextMode === "SINGLE") {
              singleDateAutoFillEnabledRef.current = true;
            }
          }}
        >
          <SelectTrigger className="booking-filter-trigger" aria-label="Booking mode">
            <SelectValue />
          </SelectTrigger>
          <SelectContent align="end" position="popper">
            <SelectItem value="SINGLE">Single day</SelectItem>
            <SelectItem value="MULTI">Multiple day</SelectItem>
          </SelectContent>
        </Select>
      </CardHeader>

      <CardContent>
        <form className="form-grid" onSubmit={handleSubmit}>
          {mode === "SINGLE" ? (
            <div className="form-grid two">
              <label htmlFor="availability-single-date">
                Date
                <EmployeeDatePickerInput
                  id="availability-single-date"
                  date={singleDate}
                  onDateChange={handleSingleDateChange}
                />
              </label>

              <div className="form-grid two">
                <label htmlFor="availability-single-start-time">
                  Start time
                  <EmployeeTimeInput
                    id="availability-single-start-time"
                    value={singleStartTime}
                    onChange={handleSingleStartTimeChange}
                    required
                  />
                </label>
                <label htmlFor="availability-single-end-time">
                  End time
                  <EmployeeTimeInput
                    id="availability-single-end-time"
                    value={singleEndTime}
                    onChange={handleSingleEndTimeChange}
                    required
                  />
                </label>
              </div>
            </div>
          ) : (
            <div className="form-grid two">
              <label htmlFor="availability-multi-start-date">
                Start date
                <EmployeeDatePickerInput
                  id="availability-multi-start-date"
                  date={multiStartDate}
                  onDateChange={handleMultiStartDateChange}
                />
              </label>
              <label htmlFor="availability-multi-start-time">
                Start time
                <EmployeeTimeInput
                  id="availability-multi-start-time"
                  value={multiStartTime}
                  onChange={handleMultiStartTimeChange}
                  required
                />
              </label>
              <label htmlFor="availability-multi-end-date">
                End date
                <EmployeeDatePickerInput
                  id="availability-multi-end-date"
                  date={multiEndDate}
                  onDateChange={handleMultiEndDateChange}
                />
              </label>
              <label htmlFor="availability-multi-end-time">
                End time
                <EmployeeTimeInput
                  id="availability-multi-end-time"
                  value={multiEndTime}
                  onChange={handleMultiEndTimeChange}
                  required
                />
              </label>
            </div>
          )}

          <div className="action-row mt-1">
            <Button
              type="submit"
              disabled={loading}
              className="rounded-full px-6 font-semibold"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <svg
                    className="animate-spin"
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                  >
                    <path
                      d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      opacity=".25"
                    />
                    <path d="M21 12a9 9 0 00-9-9" />
                  </svg>
                  Checking…
                </span>
              ) : (
                "Check availability"
              )}
            </Button>
            <Button
              variant="outline"
              type="button"
              onClick={handleClear}
              className="rounded-full px-5"
            >
              Clear
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

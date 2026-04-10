"use client";

import { useEffect, useMemo, useRef, useState } from "react";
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
  onStartChange: (value: string) => void;
  onEndChange: (value: string) => void;
  onClear: () => void;
};

const DEFAULT_BOOKING_DURATION_MINUTES = 60;

const padTimePart = (value: number) => String(value).padStart(2, "0");

const getDefaultTimeRange = () => {
  const start = new Date();
  start.setSeconds(0, 0);

  const end = new Date(start.getTime() + DEFAULT_BOOKING_DURATION_MINUTES * 60 * 1000);

  return {
    date: formatDatePart(start),
    startTime: `${padTimePart(start.getHours())}:${padTimePart(start.getMinutes())}`,
    endTime: `${padTimePart(end.getHours())}:${padTimePart(end.getMinutes())}`,
  };
};

export function EmployeeAvailabilityPanel({
  start,
  end,
  onStartChange,
  onEndChange,
  onClear,
}: EmployeeAvailabilityPanelProps) {
  const [mode, setMode] = useState<"SINGLE" | "MULTI">("SINGLE");
  const singleDateAutoFillEnabledRef = useRef(true);
  const defaultTimeRange = useMemo(() => getDefaultTimeRange(), []);

  const startParts = splitDateTime(start);
  const endParts = splitDateTime(end);
  const singleDate = startParts.date || endParts.date || "";
  const singleStartTime = startParts.time || defaultTimeRange.startTime;
  const singleEndTime = endParts.time || defaultTimeRange.endTime;
  const multiStartDate = startParts.date || "";
  const multiStartTime = startParts.time || defaultTimeRange.startTime;
  const multiEndDate = endParts.date || "";
  const multiEndTime = endParts.time || defaultTimeRange.endTime;

  const handleSingleDateChange = (date: string) => {
    if (!date) {
      return;
    }
    singleDateAutoFillEnabledRef.current = false;
    onStartChange(mergeDateTime(date, singleStartTime));
    onEndChange(mergeDateTime(date, singleEndTime));
  };

  const handleSingleStartTimeChange = (time: string) => {
    if (!time) {
      onStartChange("");
      return;
    }

    const date = singleDate || defaultTimeRange.date;
    onStartChange(mergeDateTime(date, time));
    if (!singleDate) {
      onEndChange(mergeDateTime(date, singleEndTime));
    }
  };

  const handleSingleEndTimeChange = (time: string) => {
    if (!time) {
      onEndChange("");
      return;
    }

    const date = singleDate || defaultTimeRange.date;
    onEndChange(mergeDateTime(date, time));
    if (!singleDate) {
      onStartChange(mergeDateTime(date, singleStartTime));
    }
  };

  const handleMultiStartDateChange = (date: string) => {
    onStartChange(mergeDateTime(date, multiStartTime));
  };

  const handleMultiStartTimeChange = (time: string) => {
    if (!time) {
      onStartChange("");
      return;
    }

    const date = multiStartDate || defaultTimeRange.date;
    onStartChange(mergeDateTime(date, time));
  };

  const handleMultiEndDateChange = (date: string) => {
    onEndChange(mergeDateTime(date, multiEndTime));
  };

  const handleMultiEndTimeChange = (time: string) => {
    if (!time) {
      onEndChange("");
      return;
    }

    const date = multiEndDate || defaultTimeRange.date;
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

    onStartChange(mergeDateTime(defaultTimeRange.date, singleStartTime));
    onEndChange(mergeDateTime(defaultTimeRange.date, singleEndTime));
    singleDateAutoFillEnabledRef.current = false;
  }, [
    defaultTimeRange.date,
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
        <div className="form-grid">
          {mode === "SINGLE" ? (
            <div className="form-grid two">
              <label htmlFor="availability-single-date">
                Date
                <EmployeeDatePickerInput
                  id="availability-single-date"
                  date={singleDate}
                  onDateChange={handleSingleDateChange}
                  onClear={handleClear}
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
                  onClear={() => onStartChange("")}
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
                  onClear={() => onEndChange("")}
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
        </div>
      </CardContent>
    </Card>
  );
}

"use client";

import { type Dispatch, type FormEvent, type SetStateAction } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { BookingEditForm, Room } from "@/lib/types/employee";

type EmployeeEditBookingDialogProps = {
  open: boolean;
  rooms: Room[];
  saving: boolean;
  form: BookingEditForm | null;
  onOpenChange: (value: boolean) => void;
  onFormChange: Dispatch<SetStateAction<BookingEditForm | null>>;
  onSave: () => Promise<void>;
};

export function EmployeeEditBookingDialog({
  open,
  rooms,
  saving,
  form,
  onOpenChange,
  onFormChange,
  onSave,
}: EmployeeEditBookingDialogProps) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void onSave();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="sm:max-w-lg"
        style={{ borderRadius: 20, padding: 0, overflow: "hidden" }}
      >
        {/* Dialog top accent */}
        <div style={{ height: 3, background: "var(--brand)", width: "100%" }} />

        <div style={{ padding: "24px 24px 20px" }}>
          <DialogHeader>
            <div className="flex items-center gap-3 mb-1">
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 9,
                  background: "var(--brand-soft)",
                  border:
                    "1px solid color-mix(in srgb, var(--brand) 15%, transparent)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="var(--brand)"
                  strokeWidth="2"
                  strokeLinecap="round"
                >
                  <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
                  <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
                </svg>
              </div>
              <DialogTitle
                className="text-base font-bold"
                style={{ letterSpacing: "-0.02em" }}
              >
                Edit booking
              </DialogTitle>
            </div>
          </DialogHeader>

          {form && (
            <form className="form-grid mt-4" onSubmit={handleSubmit}>
              {/* Room select */}
              <div className="grid gap-2">
                <Label
                  htmlFor="edit-room"
                  className="text-xs font-semibold uppercase tracking-wider"
                  style={{ color: "var(--muted)" }}
                >
                  Room
                </Label>
                <select
                  id="edit-room"
                  className="native-select"
                  value={form.room_id}
                  onChange={(e) =>
                    onFormChange((prev) =>
                      prev ? { ...prev, room_id: e.target.value } : prev,
                    )
                  }
                >
                  {rooms.map((room) => (
                    <option key={room.id} value={room.id}>
                      {room.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Time pickers */}
              <div className="form-grid two">
                <div className="grid gap-2">
                  <Label
                    htmlFor="edit-start"
                    className="text-xs font-semibold uppercase tracking-wider"
                    style={{ color: "var(--muted)" }}
                  >
                    Start
                  </Label>
                  <Input
                    id="edit-start"
                    type="datetime-local"
                    required
                    value={form.start_time}
                    onChange={(e) =>
                      onFormChange((prev) =>
                        prev ? { ...prev, start_time: e.target.value } : prev,
                      )
                    }
                  />
                </div>
                <div className="grid gap-2">
                  <Label
                    htmlFor="edit-end"
                    className="text-xs font-semibold uppercase tracking-wider"
                    style={{ color: "var(--muted)" }}
                  >
                    End
                  </Label>
                  <Input
                    id="edit-end"
                    type="datetime-local"
                    required
                    value={form.end_time}
                    onChange={(e) =>
                      onFormChange((prev) =>
                        prev ? { ...prev, end_time: e.target.value } : prev,
                      )
                    }
                  />
                </div>
              </div>

              <DialogFooter className="flex gap-2 pt-2 sm:justify-start">
                <Button
                  type="submit"
                  disabled={saving}
                  className="flex-1 rounded-full font-semibold"
                >
                  {saving ? (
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
                      Saving…
                    </span>
                  ) : (
                    "Save changes"
                  )}
                </Button>
                <Button
                  variant="outline"
                  type="button"
                  onClick={() => onOpenChange(false)}
                  className="flex-1 rounded-full"
                >
                  Cancel
                </Button>
              </DialogFooter>
            </form>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

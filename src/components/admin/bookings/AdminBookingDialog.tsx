"use client";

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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { AdminRoom, AdminUser, BookingFormValue } from "@/lib/types/admin";

type AdminBookingDialogProps = {
  open: boolean;
  form: BookingFormValue;
  errorMessage?: string;
  users: AdminUser[];
  rooms: AdminRoom[];
  saving: boolean;
  onOpenChange: (open: boolean) => void;
  onFormChange: (updater: (current: BookingFormValue) => BookingFormValue) => void;
  onSubmit: () => Promise<void>;
  onReset: () => void;
};

export function AdminBookingDialog({
  open,
  form,
  errorMessage,
  users,
  rooms,
  saving,
  onOpenChange,
  onFormChange,
  onSubmit,
  onReset,
}: AdminBookingDialogProps) {
  const isEditing = Boolean(form.id);

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      onReset();
    }
    onOpenChange(nextOpen);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await onSubmit();
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit booking" : "Create booking"}</DialogTitle>
        </DialogHeader>

        <form className="form-grid" onSubmit={handleSubmit}>
          {errorMessage ? (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {errorMessage}
            </div>
          ) : null}

          <div className="grid gap-2">
            <Label htmlFor="booking-user-id">User</Label>
            <Select
              value={form.userId}
              onValueChange={(value) =>
                onFormChange((current) => ({ ...current, userId: value }))
              }
              disabled={isEditing}
            >
              <SelectTrigger
                id="booking-user-id"
                className="h-11 w-full rounded-xl px-3 text-sm"
                aria-required="true"
              >
                <SelectValue placeholder="Select user" />
              </SelectTrigger>
              <SelectContent>
                {users.map((user) => (
                  <SelectItem key={user.id} value={user.id}>
                    {user.name} ({user.email})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="booking-room-id">Room</Label>
            <Select
              value={form.roomId}
              onValueChange={(value) =>
                onFormChange((current) => ({ ...current, roomId: value }))
              }
            >
              <SelectTrigger
                id="booking-room-id"
                className="h-11 w-full rounded-xl px-3 text-sm"
                aria-required="true"
              >
                <SelectValue placeholder="Select room" />
              </SelectTrigger>
              <SelectContent>
                {rooms.map((room) => (
                  <SelectItem key={room.id} value={room.id}>
                    {room.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="form-grid two">
            <div className="grid gap-2">
              <Label htmlFor="booking-start-time">Start</Label>
              <Input
                id="booking-start-time"
                type="datetime-local"
                value={form.startTime}
                onChange={(event) =>
                  onFormChange((current) => ({ ...current, startTime: event.target.value }))
                }
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="booking-end-time">End</Label>
              <Input
                id="booking-end-time"
                type="datetime-local"
                value={form.endTime}
                onChange={(event) =>
                  onFormChange((current) => ({ ...current, endTime: event.target.value }))
                }
                required
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              className="rounded-full px-5"
              type="button"
              onClick={onReset}
            >
              Reset
            </Button>
            <Button className="rounded-full px-5" type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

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
import type { AdminAmenity, RoomFormValue } from "@/lib/types/admin";

type AdminRoomDialogProps = {
  open: boolean;
  form: RoomFormValue;
  amenities: AdminAmenity[];
  saving: boolean;
  onOpenChange: (open: boolean) => void;
  onFormChange: (updater: (current: RoomFormValue) => RoomFormValue) => void;
  onSubmit: () => Promise<void>;
  onReset: () => void;
};

export function AdminRoomDialog({
  open,
  form,
  amenities,
  saving,
  onOpenChange,
  onFormChange,
  onSubmit,
  onReset,
}: AdminRoomDialogProps) {
  const isEditing = Boolean(form.id);

  const toggleAmenity = (amenityId: string) => {
    onFormChange((current) => ({
      ...current,
      amenityIds: current.amenityIds.includes(amenityId)
        ? current.amenityIds.filter((item) => item !== amenityId)
        : [...current.amenityIds, amenityId],
    }));
  };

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
          <DialogTitle>{isEditing ? "Edit room" : "Create room"}</DialogTitle>
        </DialogHeader>

        <form className="form-grid" onSubmit={handleSubmit}>
          <div className="grid gap-2">
            <Label htmlFor="room-name">Name</Label>
            <Input
              id="room-name"
              value={form.name}
              onChange={(event) =>
                onFormChange((current) => ({ ...current, name: event.target.value }))
              }
              required
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="room-location">Location</Label>
            <Input
              id="room-location"
              value={form.location}
              onChange={(event) =>
                onFormChange((current) => ({ ...current, location: event.target.value }))
              }
              required
            />
          </div>

          <div className="form-grid two">
            <div className="grid gap-2">
              <Label htmlFor="room-capacity">Capacity</Label>
              <Input
                id="room-capacity"
                type="number"
                min="1"
                value={form.capacity}
                onChange={(event) =>
                  onFormChange((current) => ({
                    ...current,
                    capacity: event.target.value,
                  }))
                }
                required
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="room-status">Status</Label>
              <Select
                value={form.status}
                onValueChange={(value) =>
                  onFormChange((current) => ({
                    ...current,
                    status: value as RoomFormValue["status"],
                  }))
                }
              >
                <SelectTrigger id="room-status" className="h-11 w-full rounded-xl px-3 text-sm">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ACTIVE">Active</SelectItem>
                  <SelectItem value="INACTIVE">Inactive</SelectItem>
                  <SelectItem value="MAINTENANCE">Maintenance</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-2">
            <Label>Amenities</Label>
            <div className="checkbox-grid">
              {amenities.map((amenity) => (
                <label key={amenity.id} className="checkbox-chip">
                  <input
                    type="checkbox"
                    checked={form.amenityIds.includes(amenity.id)}
                    onChange={() => toggleAmenity(amenity.id)}
                  />
                  <span>{amenity.name}</span>
                </label>
              ))}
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

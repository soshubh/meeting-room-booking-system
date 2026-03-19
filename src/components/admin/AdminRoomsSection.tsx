"use client";

import { useMemo, useState } from "react";

import { AdminRoomCard } from "@/components/admin/AdminRoomCard";
import { AdminSection } from "@/components/admin/AdminSection";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAdminDashboard } from "@/hooks/use-admin-dashboard";
import type { AdminRoom, RoomFormValue } from "@/lib/types/admin";

const defaultForm: RoomFormValue = {
  name: "",
  location: "",
  capacity: "",
  status: "ACTIVE",
  amenityIds: [],
};

export function AdminRoomsSection() {
  const { amenities, rooms, dataLoading, createRoom, updateRoom, deleteRoom } = useAdminDashboard();
  const [form, setForm] = useState<RoomFormValue>(defaultForm);
  const [saving, setSaving] = useState(false);

  const isEditing = Boolean(form.id);
  const sortedRooms = useMemo(() => [...rooms].sort((a, b) => a.name.localeCompare(b.name)), [rooms]);

  const resetForm = () => setForm(defaultForm);

  const handleEdit = (room: AdminRoom) => {
    setForm({
      id: room.id,
      name: room.name,
      location: room.location,
      capacity: String(room.capacity),
      status: room.status,
      amenityIds: room.amenities.map((item) => item.id),
    });
  };

  const handleDelete = async (roomId: string) => {
    if (!window.confirm("Delete this room?")) {
      return;
    }
    await deleteRoom(roomId);
    if (form.id === roomId) {
      resetForm();
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        location: form.location.trim(),
        capacity: Number(form.capacity),
        status: form.status,
        amenity_ids: form.amenityIds,
      };

      if (form.id) {
        await updateRoom(form.id, payload);
      } else {
        await createRoom(payload);
      }
      resetForm();
    } finally {
      setSaving(false);
    }
  };

  const toggleAmenity = (amenityId: string) => {
    setForm((current) => ({
      ...current,
      amenityIds: current.amenityIds.includes(amenityId)
        ? current.amenityIds.filter((item) => item !== amenityId)
        : [...current.amenityIds, amenityId],
    }));
  };

  return (
    <AdminSection id="rooms" eyebrow="Inventory" title="Rooms">
      <div className="admin-room-layout">
        <Card className="minimal-card admin-fill-card">
          <CardHeader>
            <CardTitle>{isEditing ? "Edit room" : "Create room"}</CardTitle>
          </CardHeader>
          <CardContent className="admin-scroll-card__content">
            <form className="form-grid" onSubmit={handleSubmit}>
              <div className="grid gap-2">
                <Label htmlFor="room-name">Name</Label>
                <Input
                  id="room-name"
                  value={form.name}
                  onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="room-location">Location</Label>
                <Input
                  id="room-location"
                  value={form.location}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, location: event.target.value }))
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
                      setForm((current) => ({ ...current, capacity: event.target.value }))
                    }
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="room-status">Status</Label>
                  <Select
                    value={form.status}
                    onValueChange={(value) =>
                      setForm((current) => ({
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

              <div className="action-row">
                <Button className="rounded-full px-5" type="submit" disabled={saving}>
                  {saving ? "Saving..." : "Save"}
                </Button>
                <Button
                  variant="outline"
                  className="rounded-full px-5"
                  type="button"
                  onClick={resetForm}
                >
                  Reset
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card className="minimal-card admin-fill-card">
          <CardHeader>
            <CardTitle>All rooms</CardTitle>
          </CardHeader>
          <CardContent className="admin-scroll-card__content">
            {dataLoading ? (
              <div className="empty-state">Loading rooms...</div>
            ) : sortedRooms.length ? (
              <div className="cards-grid">
                {sortedRooms.map((room) => (
                  <AdminRoomCard
                    key={room.id}
                    room={room}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                  />
                ))}
              </div>
            ) : (
              <div className="empty-state">No rooms available yet.</div>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminSection>
  );
}

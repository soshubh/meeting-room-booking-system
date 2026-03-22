"use client";

import { useMemo, useState } from "react";

import { AdminSection } from "@/components/admin/AdminSection";
import { SectionHeader } from "@/components/admin/SectionHeader";
import { AdminRoomDialog } from "@/components/admin/rooms/AdminRoomDialog";
import { RoomCardList } from "@/components/admin/rooms/RoomCardList";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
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
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteRoomId, setDeleteRoomId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const sortedRooms = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return [...rooms]
      .filter((room) => {
        const matchesFilter =
          statusFilter === "ALL" || room.status === statusFilter;

        if (!matchesFilter) {
          return false;
        }

        if (!normalizedSearch) {
          return true;
        }

        const haystack = [
          room.name,
          room.location,
          room.status,
          room.amenities.map((item) => item.name).join(" "),
        ]
          .join(" ")
          .toLowerCase();

        return haystack.includes(normalizedSearch);
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [rooms, search, statusFilter]);

  const resetForm = () => {
    setForm(defaultForm);
    setDialogOpen(false);
  };

  const handleCreate = () => {
    setForm(defaultForm);
    setDialogOpen(true);
  };

  const handleEdit = (room: AdminRoom) => {
    setForm({
      id: room.id,
      name: room.name,
      location: room.location,
      capacity: String(room.capacity),
      status: room.status,
      amenityIds: room.amenities.map((item) => item.id),
    });
    setDialogOpen(true);
  };

  const handleDelete = (roomId: string) => {
    setDeleteRoomId(roomId);
  };

  const confirmDelete = async () => {
    if (!deleteRoomId) {
      return;
    }
    await deleteRoom(deleteRoomId);
    if (form.id === deleteRoomId) {
      resetForm();
    }
    setDeleteRoomId(null);
  };

  const handleSubmit = async () => {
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

  return (
    <AdminSection id="rooms" className="admin-rooms-page">
      <SectionHeader
        title="All rooms"
        sticky
        search={
          <input
            className="admin-section-control admin-section-control--search"
            type="search"
            placeholder="Search rooms"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Search rooms"
          />
        }
        filter={
          <select
            className="admin-section-control admin-section-control--filter"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="Filter rooms by status"
          >
            <option value="ALL">All statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
            <option value="MAINTENANCE">Maintenance</option>
          </select>
        }
        action={
          <Button
            type="button"
            size="icon"
            onClick={handleCreate}
            aria-label="Add room"
          >
            <span aria-hidden="true">+</span>
          </Button>
        }
      />
      <div className="admin-rooms-page__body">
        <RoomCardList
          rooms={sortedRooms}
          loading={dataLoading}
          onEdit={handleEdit}
          onDelete={handleDelete}
          emptyMessage="No matching rooms."
        />
      </div>

      <AdminRoomDialog
        open={dialogOpen}
        form={form}
        amenities={amenities}
        saving={saving}
        onOpenChange={setDialogOpen}
        onFormChange={(updater) => setForm((current) => updater(current))}
        onSubmit={handleSubmit}
        onReset={resetForm}
      />

      <AlertDialog
        open={Boolean(deleteRoomId)}
        onOpenChange={(open) => {
          if (!open) {
            setDeleteRoomId(null);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete room</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove the selected room from the admin dashboard.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeleteRoomId(null)}>
              Keep room
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => void confirmDelete()}
            >
              Delete room
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminSection>
  );
}

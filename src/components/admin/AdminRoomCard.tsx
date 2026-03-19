"use client";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { AdminRoom } from "@/lib/types/admin";

const statusLabel = {
  ACTIVE: "Active",
  INACTIVE: "Inactive",
  MAINTENANCE: "Maintenance",
} as const;

export function AdminRoomCard({
  room,
  onEdit,
  onDelete,
}: {
  room: AdminRoom;
  onEdit: (room: AdminRoom) => void;
  onDelete: (roomId: string) => void;
}) {
  return (
    <article className="admin-room-card">
      <div className="admin-room-card__header">
        <div>
          <h3 className="admin-room-card__title">{room.name}</h3>
          <p className="admin-room-card__meta">{room.location}</p>
        </div>
        <Badge variant="secondary">{statusLabel[room.status]}</Badge>
      </div>

      <div className="admin-room-card__stats">
        <div className="admin-room-card__stat">
          <span className="admin-room-card__stat-label">Capacity</span>
          <span className="admin-room-card__stat-value">{room.capacity}</span>
        </div>
        <div className="admin-room-card__stat">
          <span className="admin-room-card__stat-label">Amenities</span>
          <span className="admin-room-card__stat-value">
            {room.amenities.length ? room.amenities.map((item) => item.name).join(", ") : "None"}
          </span>
        </div>
      </div>

      <div className="admin-room-card__actions">
        <Button type="button" variant="outline" onClick={() => onEdit(room)}>
          Edit
        </Button>
        <Button type="button" variant="outline" onClick={() => onDelete(room.id)}>
          Delete
        </Button>
      </div>
    </article>
  );
}

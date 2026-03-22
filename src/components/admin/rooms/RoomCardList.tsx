"use client";

import { AdminRoomCard } from "@/components/admin/rooms/AdminRoomCard";
import type { AdminRoom } from "@/lib/types/admin";

type RoomCardListProps = {
  rooms: AdminRoom[];
  loading?: boolean;
  onEdit: (room: AdminRoom) => void;
  onDelete: (roomId: string) => void;
  emptyMessage?: string;
};

function RoomCardSkeleton() {
  return (
    <div className="a-card a-card--stack">
      <div className="a-card__header">
        <div className="a-room-card-list__skeleton-copy">
          <div className="a-card__skeleton-line a-room-card-list__skeleton-line--title" />
          <div className="a-card__skeleton-line a-room-card-list__skeleton-line--subtitle" />
        </div>
        <div className="a-card__skeleton-badge a-room-card-list__skeleton-badge" />
      </div>
      <div className="a-room-card__meta">
        <div className="a-card__skeleton-line a-room-card-list__skeleton-line--meta" />
      </div>
      <div className="a-room-card-list__skeleton-amenities">
        <div className="a-card__skeleton-badge a-room-card-list__skeleton-amenity--sm" />
        <div className="a-card__skeleton-badge a-room-card-list__skeleton-amenity--xs" />
        <div className="a-card__skeleton-badge a-room-card-list__skeleton-amenity--md" />
      </div>
      <div className="a-room-card-list__skeleton-footer">
        <div className="a-card__skeleton-line a-room-card-list__skeleton-line--action-sm" />
        <div className="a-card__skeleton-line a-room-card-list__skeleton-line--action-md" />
      </div>
    </div>
  );
}

export function RoomCardList({
  rooms,
  loading,
  onEdit,
  onDelete,
  emptyMessage = "No rooms available yet.",
}: RoomCardListProps) {
  if (loading) {
    return (
      <div className="a-list">
        {Array.from({ length: 6 }).map((_, i) => (
          <RoomCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (rooms.length === 0) {
    return (
      <div className="a-list__empty">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="a-list">
      {rooms.map((room) => (
        <AdminRoomCard
          key={room.id}
          room={room}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}

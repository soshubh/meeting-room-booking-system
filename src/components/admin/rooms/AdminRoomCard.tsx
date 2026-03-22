"use client";

import type { AdminRoom } from "@/lib/types/admin";

const statusConfig = {
  ACTIVE: { label: "Active", class: "a-room-card__badge--active" },
  INACTIVE: { label: "Inactive", class: "a-room-card__badge--inactive" },
  MAINTENANCE: {
    label: "Maintenance",
    class: "a-room-card__badge--maintenance",
  },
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
  const status = statusConfig[room.status];

  return (
    <article className="a-card a-card--stack a-card--interactive">
      <div className="a-card__header">
        <div className="a-card__copy">
          <h3 className="a-card__title">{room.name}</h3>
          {room.location && <p className="a-card__subtitle">{room.location}</p>}
        </div>
        <span className={`a-room-card__badge ${status.class}`}>
          {status.label}
        </span>
      </div>

      <div className="a-card__meta a-room-card__meta">
        <span className="a-room-card__capacity">
          <svg
            className="a-room-card__capacity-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
          </svg>
          <span className="a-room-card__capacity-value">{room.capacity}</span>
          <span>capacity</span>
        </span>
        {room.amenities.length > 0 && (
          <>
            <span className="a-card__separator">·</span>
            <span>
              {room.amenities.length} amenit
              {room.amenities.length === 1 ? "y" : "ies"}
            </span>
          </>
        )}
      </div>

      {room.amenities.length > 0 && (
        <div className="a-room-card__amenities">
          {room.amenities.map((a) => (
            <span key={a.id} className="a-room-card__amenity">
              {a.icon ? `${a.icon} ` : ""}
              {a.name}
            </span>
          ))}
        </div>
      )}

      <div className="a-card__footer a-card__footer--split">
        <button
          type="button"
          onClick={() => onEdit(room)}
          className="a-card__action a-card__action--quiet"
        >
          Edit
        </button>
        <button
          type="button"
          onClick={() => onDelete(room.id)}
          className="a-card__action a-card__action--danger"
        >
          Delete
        </button>
      </div>
    </article>
  );
}

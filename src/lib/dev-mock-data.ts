import { DEV_MOCK_ADMIN_USER, DEV_MOCK_EMPLOYEE_USER } from "@/lib/dev-auth";
import type { AdminDashboardData } from "@/lib/types/admin";
import type { AvailabilityRoom, Booking, Room } from "@/lib/types/employee";

const now = new Date();
const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

const atTime = (hours: number, minutes = 0) =>
  new Date(today.getFullYear(), today.getMonth(), today.getDate(), hours, minutes).toISOString();

const amenities = [
  { id: "amenity-tv", name: "TV", icon: "tv" },
  { id: "amenity-whiteboard", name: "Whiteboard", icon: "whiteboard" },
  { id: "amenity-video", name: "Video conferencing", icon: "video" },
];

export const DEV_MOCK_ROOMS: Room[] = [
  {
    id: "room-orion",
    name: "Orion",
    capacity: 8,
    status: "ACTIVE",
    amenities: [amenities[0], amenities[1]],
  },
  {
    id: "room-nova",
    name: "Nova",
    capacity: 4,
    status: "ACTIVE",
    amenities: [amenities[2]],
  },
  {
    id: "room-atlas",
    name: "Atlas",
    capacity: 12,
    status: "MAINTENANCE",
    amenities: amenities,
  },
];

export const DEV_MOCK_BOOKINGS: Booking[] = [
  {
    id: "booking-1",
    room_id: "room-orion",
    room_name_snapshot: "Orion",
    room_capacity_snapshot: 8,
    start_time: atTime(10, 0),
    end_time: atTime(11, 0),
    status: "ACTIVE",
    source: "WEB",
    rooms: { id: "room-orion", name: "Orion", capacity: 8, status: "ACTIVE" },
  },
  {
    id: "booking-2",
    room_id: "room-nova",
    room_name_snapshot: "Nova",
    room_capacity_snapshot: 4,
    start_time: atTime(14, 30),
    end_time: atTime(15, 30),
    status: "ACTIVE",
    source: "SLACK",
    rooms: { id: "room-nova", name: "Nova", capacity: 4, status: "ACTIVE" },
  },
];

export const DEV_MOCK_AVAILABILITY: AvailabilityRoom[] = DEV_MOCK_ROOMS.map((room) => ({
  ...room,
  is_available: room.status === "ACTIVE" && room.id !== "room-orion",
  availability_status:
    room.status === "MAINTENANCE"
      ? "Under maintenance"
      : room.id === "room-orion"
        ? "Booked for selected time"
        : "Available",
}));

export const DEV_MOCK_ADMIN_DASHBOARD: AdminDashboardData = {
  user: DEV_MOCK_ADMIN_USER,
  users: [
    DEV_MOCK_ADMIN_USER,
    {
      ...DEV_MOCK_EMPLOYEE_USER,
      slack_user_id: "U123",
      created_at: today.toISOString(),
    },
  ],
  amenities,
  rooms: DEV_MOCK_ROOMS.map((room) => ({
    ...room,
    created_at: today.toISOString(),
    updated_at: today.toISOString(),
  })),
  bookings: DEV_MOCK_BOOKINGS.map((booking) => ({
    ...booking,
    user_id: DEV_MOCK_EMPLOYEE_USER.id,
    created_at: today.toISOString(),
    updated_at: today.toISOString(),
  })),
  logs: [
    {
      id: "log-1",
      actor_user_id: DEV_MOCK_ADMIN_USER.id,
      action_type: "ROOM_UPDATED",
      entity_type: "room",
      entity_id: "room-atlas",
      source: "ADMIN",
      message: "Atlas marked as maintenance",
      created_at: atTime(9, 15),
    },
    {
      id: "log-2",
      actor_user_id: DEV_MOCK_EMPLOYEE_USER.id,
      action_type: "BOOKING_CREATED",
      entity_type: "booking",
      entity_id: "booking-1",
      source: "WEB",
      message: "Orion booked for 10:00–11:00",
      created_at: atTime(9, 0),
    },
  ],
  notifications: [
    {
      id: "notification-1",
      title: "All-hands reminder",
      channel: "#general",
      message: "Town hall starts at 3 PM in Orion.",
      description: "Sent to the whole company",
      status: "SENT",
      sent_at: atTime(8, 30),
      created_by: DEV_MOCK_ADMIN_USER.id,
      created_by_name: DEV_MOCK_ADMIN_USER.name,
      created_at: atTime(8, 0),
      updated_at: atTime(8, 30),
    },
  ],
};

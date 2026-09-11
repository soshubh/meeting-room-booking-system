"use client";

import type { ClientAuthUser } from "@/lib/client-auth";
import type {
  AvailabilityRoom,
  Booking,
  BookingEditForm,
  Room,
} from "@/lib/types/employee";
import { toLocalInputValue } from "@/lib/utils/employee";

const addMinutes = (date: Date, minutes: number) =>
  new Date(date.getTime() + minutes * 60 * 1000);

const addHours = (date: Date, hours: number) => addMinutes(date, hours * 60);
const addDays = (date: Date, days: number) =>
  new Date(date.getTime() + days * 24 * 60 * 60 * 1000);

const now = new Date();
const previewBaseDate = new Date(now);
previewBaseDate.setDate(previewBaseDate.getDate() + 1);
previewBaseDate.setHours(10, 0, 0, 0);

const roomA: Room = {
  id: "room-a",
  name: "Atlas Focus Room",
  capacity: 4,
  status: "ACTIVE",
  amenities: [
    { id: "tv", name: "Display" },
    { id: "whiteboard", name: "Whiteboard" },
  ],
};

const roomB: Room = {
  id: "room-b",
  name: "Nova Collaboration Room",
  capacity: 8,
  status: "ACTIVE",
  amenities: [
    { id: "video", name: "Video" },
    { id: "speaker", name: "Speaker" },
    { id: "dock", name: "Power Dock" },
  ],
};

const roomC: Room = {
  id: "room-c",
  name: "Orbit Board Room",
  capacity: 12,
  status: "MAINTENANCE",
  amenities: [{ id: "projector", name: "Projector" }],
};

const roomD: Room = {
  id: "room-d",
  name: "Pulse Huddle Room",
  capacity: 6,
  status: "INACTIVE",
  amenities: [{ id: "acoustic", name: "Acoustic Panels" }],
};

export const previewUser: ClientAuthUser = {
  id: "preview-user",
  role: "USER",
  email: "employee.preview@gradright.com",
  name: "Design Preview",
  authUserId: "preview-auth-user",
};

export const previewRooms: Room[] = [roomA, roomB, roomC, roomD];

export const previewAvailability: AvailabilityRoom[] = [
  {
    ...roomA,
    is_available: true,
    availability_status: "AVAILABLE",
  },
  {
    ...roomB,
    is_available: false,
    availability_status: "BOOKED",
  },
  {
    ...roomC,
    is_available: false,
    availability_status: "MAINTENANCE",
  },
  {
    ...roomD,
    is_available: false,
    availability_status: "INACTIVE",
  },
];

export const previewBookings: Booking[] = [
  {
    id: "booking-ongoing",
    room_id: roomA.id,
    start_time: addMinutes(now, -20).toISOString(),
    end_time: addMinutes(now, 40).toISOString(),
    created_at: addHours(now, -2).toISOString(),
    updated_at: addMinutes(now, -10).toISOString(),
    status: "ACTIVE",
    source: "WEB",
    rooms: { id: roomA.id, name: roomA.name, capacity: roomA.capacity, status: roomA.status },
  },
  {
    id: "booking-upcoming",
    room_id: roomB.id,
    start_time: addHours(now, 3).toISOString(),
    end_time: addHours(now, 4).toISOString(),
    created_at: addHours(now, -5).toISOString(),
    updated_at: addHours(now, -1).toISOString(),
    status: "ACTIVE",
    source: "SLACK",
    rooms: { id: roomB.id, name: roomB.name, capacity: roomB.capacity, status: roomB.status },
  },
  {
    id: "booking-cancelled",
    room_id: roomC.id,
    start_time: addDays(now, 1).toISOString(),
    end_time: addDays(addHours(now, 1), 1).toISOString(),
    created_at: addHours(now, -10).toISOString(),
    updated_at: addHours(now, -4).toISOString(),
    status: "CANCELLED",
    source: "ADMIN",
    rooms: { id: roomC.id, name: roomC.name, capacity: roomC.capacity, status: roomC.status },
  },
  {
    id: "booking-completed",
    room_id: roomD.id,
    start_time: addDays(addHours(now, -4), -1).toISOString(),
    end_time: addDays(addHours(now, -3), -1).toISOString(),
    created_at: addDays(addHours(now, -6), -1).toISOString(),
    updated_at: addDays(addHours(now, -2), -1).toISOString(),
    status: "COMPLETED",
    source: "WEB",
    rooms: { id: roomD.id, name: roomD.name, capacity: roomD.capacity, status: roomD.status },
  },
];

export const previewEditForm: BookingEditForm = {
  id: previewBookings[1].id,
  room_id: previewRooms[1].id,
  start_time: toLocalInputValue(previewBookings[1].start_time),
  end_time: toLocalInputValue(previewBookings[1].end_time),
};

export const previewAvailabilityStart = toLocalInputValue(previewBaseDate.toISOString());
export const previewAvailabilityEnd = toLocalInputValue(
  addHours(previewBaseDate, 1).toISOString(),
);

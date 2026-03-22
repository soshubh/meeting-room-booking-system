import type { ClientAuthUser } from "@/lib/client-auth";

export type AdminUser = ClientAuthUser & {
  slack_user_id?: string | null;
  created_at?: string;
  updated_at?: string;
};

export type AdminAmenity = {
  id: string;
  name: string;
  icon?: string | null;
  created_at?: string;
};

export type AdminRoom = {
  id: string;
  name: string;
  location: string;
  capacity: number;
  status: "ACTIVE" | "INACTIVE" | "MAINTENANCE";
  amenities: AdminAmenity[];
  created_at?: string;
  updated_at?: string;
};

export type AdminBooking = {
  id: string;
  room_id: string;
  user_id: string;
  start_time: string;
  end_time: string;
  status: "ACTIVE" | "CANCELLED" | "COMPLETED";
  source: "WEB" | "SLACK" | "ADMIN";
  created_at?: string;
  updated_at?: string;
};

export type AuditLog = {
  id: string;
  actor_user_id: string | null;
  action_type: string;
  entity_type: string;
  entity_id: string;
  source: "WEB" | "SLACK" | "ADMIN";
  message: string;
  metadata_json?: Record<string, unknown>;
  created_at: string;
};

export type AdminDashboardData = {
  user: ClientAuthUser;
  users: AdminUser[];
  amenities: AdminAmenity[];
  rooms: AdminRoom[];
  bookings: AdminBooking[];
  logs: AuditLog[];
};

export type RoomFormValue = {
  id?: string;
  name: string;
  location: string;
  capacity: string;
  status: "ACTIVE" | "INACTIVE" | "MAINTENANCE";
  amenityIds: string[];
};

export type BookingFormValue = {
  id?: string;
  userId: string;
  roomId: string;
  startTime: string;
  endTime: string;
};

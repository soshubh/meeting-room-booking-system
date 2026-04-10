import type { ClientAuthUser } from "@/lib/client-auth";

export type AdminUser = ClientAuthUser & {
  slack_user_id?: string | null;
  slack_team_id?: string | null;
  slack_linked_at?: string | null;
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
  capacity: number;
  status: "ACTIVE" | "INACTIVE" | "MAINTENANCE";
  amenities: AdminAmenity[];
  created_at?: string;
  updated_at?: string;
};

export type AdminBooking = {
  id: string;
  room_id: string | null;
  room_name_snapshot?: string | null;
  room_capacity_snapshot?: number | null;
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

export type AdminNotificationStatus = "DRAFT" | "SCHEDULED" | "SENT" | "FAILED";

export type AdminNotification = {
  id: string;
  title: string;
  channel: string;
  message: string;
  description?: string | null;
  start_time?: string | null;
  end_time?: string | null;
  send_time?: string | null;
  status: AdminNotificationStatus;
  sent_at?: string | null;
  slack_channel_id?: string | null;
  slack_message_ts?: string | null;
  failure_reason?: string | null;
  created_by?: string | null;
  created_by_name?: string | null;
  updated_by?: string | null;
  updated_by_name?: string | null;
  created_at?: string;
  updated_at?: string;
};

export type AdminDashboardData = {
  user: ClientAuthUser;
  users: AdminUser[];
  amenities: AdminAmenity[];
  rooms: AdminRoom[];
  bookings: AdminBooking[];
  logs: AuditLog[];
  notifications: AdminNotification[];
};

export type SlackUserSyncResult = {
  teamId: string;
  syncedCount: number;
  createdCount: number;
  updatedCount: number;
  skippedCount: number;
};

export type RoomFormValue = {
  id?: string;
  name: string;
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

export type NotificationFormValue = {
  id?: string;
  title: string;
  channel: string;
  status: AdminNotificationStatus;
  startTime: string;
  endTime: string;
  sendTime: string;
  message: string;
  description: string;
};

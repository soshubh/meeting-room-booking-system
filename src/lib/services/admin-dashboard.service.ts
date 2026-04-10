import { fetchAuthed } from "@/lib/client-auth";
import type {
  AdminAmenity,
  AdminBooking,
  AdminDashboardData,
  AdminNotification,
  AdminRoom,
  SlackUserSyncResult,
  AdminUser,
  AuditLog,
} from "@/lib/types/admin";

type RoomPayload = {
  name: string;
  capacity: number;
  status: "ACTIVE" | "INACTIVE" | "MAINTENANCE";
  amenity_ids: string[];
};

type BookingPayload = {
  user_id: string;
  room_id: string;
  start_time: string;
  end_time: string;
  source: "ADMIN";
};

type NotificationPayload = {
  title: string;
  channel: string;
  message: string;
  description?: string;
  start_time?: string | null;
  end_time?: string | null;
  send_time?: string | null;
  status: "DRAFT" | "SCHEDULED" | "SENT" | "FAILED";
};

export const adminDashboardService = {
  getDashboard: () => fetchAuthed<AdminDashboardData>("/api/admin/dashboard"),

  getUsers: () => fetchAuthed<AdminUser[]>("/api/users"),

  syncSlackUsers: () =>
    fetchAuthed<SlackUserSyncResult>("/api/admin/users/sync-slack", {
      method: "POST",
    }),

  getAmenities: () => fetchAuthed<AdminAmenity[]>("/api/amenities"),

  getRooms: () => fetchAuthed<AdminRoom[]>("/api/rooms"),

  createRoom: (payload: RoomPayload) =>
    fetchAuthed<AdminRoom>("/api/rooms", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  updateRoom: (roomId: string, payload: RoomPayload) =>
    fetchAuthed<AdminRoom>(`/api/rooms/${roomId}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),

  deleteRoom: (roomId: string) =>
    fetchAuthed(`/api/rooms/${roomId}`, { method: "DELETE" }),

  getBookings: () => fetchAuthed<AdminBooking[]>("/api/admin/bookings"),

  createBooking: (payload: BookingPayload) =>
    fetchAuthed<AdminBooking>("/api/admin/bookings", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  updateBooking: (bookingId: string, payload: Omit<BookingPayload, "user_id">) =>
    fetchAuthed<AdminBooking>(`/api/bookings/${bookingId}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),

  cancelBooking: (bookingId: string) =>
    fetchAuthed<AdminBooking>(`/api/bookings/${bookingId}?source=ADMIN`, {
      method: "DELETE",
    }),

  getLogs: () => fetchAuthed<AuditLog[]>("/api/admin/logs"),

  getNotifications: () => fetchAuthed<AdminNotification[]>("/api/admin/notifications"),

  createNotification: (payload: NotificationPayload) =>
    fetchAuthed<AdminNotification>("/api/admin/notifications", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  updateNotification: (notificationId: string, payload: NotificationPayload) =>
    fetchAuthed<AdminNotification>(`/api/admin/notifications/${notificationId}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
};

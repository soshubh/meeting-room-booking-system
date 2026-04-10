"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { signOut, type ClientAuthUser } from "@/lib/client-auth";
import { adminDashboardService } from "@/lib/services/admin-dashboard.service";
import type {
  AdminAmenity,
  AdminBooking,
  AdminNotification,
  AdminRoom,
  SlackUserSyncResult,
  AdminUser,
  AuditLog,
} from "@/lib/types/admin";

type AdminDashboardContextValue = {
  user: ClientAuthUser | null;
  authLoading: boolean;
  dataLoading: boolean;
  refreshing: boolean;
  users: AdminUser[];
  amenities: AdminAmenity[];
  rooms: AdminRoom[];
  bookings: AdminBooking[];
  logs: AuditLog[];
  notifications: AdminNotification[];
  refreshDashboard: (options?: { silent?: boolean }) => Promise<void>;
  syncSlackUsers: () => Promise<SlackUserSyncResult>;
  createRoom: (payload: {
    name: string;
    capacity: number;
    status: "ACTIVE" | "INACTIVE" | "MAINTENANCE";
    amenity_ids: string[];
  }) => Promise<void>;
  updateRoom: (
    roomId: string,
    payload: {
      name: string;
      capacity: number;
      status: "ACTIVE" | "INACTIVE" | "MAINTENANCE";
      amenity_ids: string[];
    },
  ) => Promise<void>;
  deleteRoom: (roomId: string) => Promise<void>;
  createBooking: (payload: {
    user_id: string;
    room_id: string;
    start_time: string;
    end_time: string;
    source: "ADMIN";
  }) => Promise<void>;
  updateBooking: (
    bookingId: string,
    payload: {
      room_id: string;
      start_time: string;
      end_time: string;
      source: "ADMIN";
    },
  ) => Promise<void>;
  cancelBooking: (bookingId: string) => Promise<void>;
  createNotification: (payload: {
    title: string;
    channel: string;
    message: string;
    description?: string;
    start_time?: string | null;
    end_time?: string | null;
    send_time?: string | null;
    status: "DRAFT" | "SCHEDULED" | "SENT" | "FAILED";
  }) => Promise<void>;
  updateNotification: (
    notificationId: string,
    payload: {
      title: string;
      channel: string;
      message: string;
      description?: string;
      start_time?: string | null;
      end_time?: string | null;
      send_time?: string | null;
      status: "DRAFT" | "SCHEDULED" | "SENT" | "FAILED";
    },
  ) => Promise<void>;
  logout: () => Promise<void>;
};

const AdminDashboardContext = createContext<AdminDashboardContextValue | null>(null);

export function AdminDashboardProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<ClientAuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [dataLoading, setDataLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [amenities, setAmenities] = useState<AdminAmenity[]>([]);
  const [rooms, setRooms] = useState<AdminRoom[]>([]);
  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);

  const loadDashboardData = useCallback(async ({ silent = false }: { silent?: boolean } = {}) => {
    if (!silent) {
      setDataLoading(true);
    }
    setRefreshing(true);

    try {
      const dashboardData = await adminDashboardService.getDashboard();
      setUser(dashboardData.user);
      setUsers(dashboardData.users);
      setAmenities(dashboardData.amenities);
      setRooms(dashboardData.rooms);
      setBookings(dashboardData.bookings);
      setLogs(dashboardData.logs);
      setNotifications(dashboardData.notifications);
    } finally {
      setDataLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let mounted = true;

    const bootstrap = async () => {
      try {
        if (!mounted) {
          return;
        }

        await loadDashboardData({ silent: false });
        if (!mounted) {
          return;
        }

        setAuthLoading(false);
      } catch (error) {
        const message = error instanceof Error ? error.message : "Failed to load admin";
        toast.error(message);

        if (message === "You must sign in first.") {
          router.replace("/");
          return;
        }

        if (message === "Admin access required") {
          router.replace("/employee");
          return;
        }

        router.replace("/");
      }
    };

    void bootstrap();

    return () => {
      mounted = false;
    };
  }, [loadDashboardData, router]);

  const refreshDashboard = useCallback(async (options?: { silent?: boolean }) => {
    try {
      await loadDashboardData(options);
      if (!options?.silent) {
        toast.success("Dashboard refreshed");
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Refresh failed");
      throw error;
    }
  }, [loadDashboardData]);

  const syncSlackUsers = useCallback(async () => {
    try {
      const result = await adminDashboardService.syncSlackUsers();
      await loadDashboardData({ silent: true });
      toast.success(
        `Slack users synced: ${result.createdCount} added, ${result.updatedCount} updated`,
      );
      return result;
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Slack sync failed");
      throw error;
    }
  }, [loadDashboardData]);

  const createRoom = useCallback(async (payload: {
    name: string;
    capacity: number;
    status: "ACTIVE" | "INACTIVE" | "MAINTENANCE";
    amenity_ids: string[];
  }) => {
    try {
      await adminDashboardService.createRoom(payload);
      await loadDashboardData({ silent: true });
      toast.success("Room created");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Room create failed");
      throw error;
    }
  }, [loadDashboardData]);

  const updateRoom = useCallback(async (
    roomId: string,
    payload: {
      name: string;
      capacity: number;
      status: "ACTIVE" | "INACTIVE" | "MAINTENANCE";
      amenity_ids: string[];
    },
  ) => {
    try {
      await adminDashboardService.updateRoom(roomId, payload);
      await loadDashboardData({ silent: true });
      toast.success("Room updated");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Room update failed");
      throw error;
    }
  }, [loadDashboardData]);

  const deleteRoom = useCallback(async (roomId: string) => {
    try {
      await adminDashboardService.deleteRoom(roomId);
      await loadDashboardData({ silent: true });
      toast.success("Room deleted");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Room delete failed");
      throw error;
    }
  }, [loadDashboardData]);

  const createBooking = useCallback(async (payload: {
    user_id: string;
    room_id: string;
    start_time: string;
    end_time: string;
    source: "ADMIN";
  }) => {
    try {
      await adminDashboardService.createBooking(payload);
      await loadDashboardData({ silent: true });
      toast.success("Booking created");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Booking create failed");
      throw error;
    }
  }, [loadDashboardData]);

  const updateBooking = useCallback(async (
    bookingId: string,
    payload: {
      room_id: string;
      start_time: string;
      end_time: string;
      source: "ADMIN";
    },
  ) => {
    try {
      await adminDashboardService.updateBooking(bookingId, payload);
      await loadDashboardData({ silent: true });
      toast.success("Booking updated");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Booking update failed");
      throw error;
    }
  }, [loadDashboardData]);

  const cancelBooking = useCallback(async (bookingId: string) => {
    try {
      await adminDashboardService.cancelBooking(bookingId);
      await loadDashboardData({ silent: true });
      toast.success("Booking cancelled");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Booking cancel failed");
      throw error;
    }
  }, [loadDashboardData]);

  const createNotification = useCallback(async (payload: {
    title: string;
    channel: string;
    message: string;
    description?: string;
    start_time?: string | null;
    end_time?: string | null;
    send_time?: string | null;
    status: "DRAFT" | "SCHEDULED" | "SENT" | "FAILED";
  }) => {
    try {
      await adminDashboardService.createNotification(payload);
      await loadDashboardData({ silent: true });
      toast.success(payload.status === "SENT" ? "Notification sent" : "Notification saved");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Notification create failed");
      throw error;
    }
  }, [loadDashboardData]);

  const updateNotification = useCallback(async (
    notificationId: string,
    payload: {
      title: string;
      channel: string;
      message: string;
      description?: string;
      start_time?: string | null;
      end_time?: string | null;
      send_time?: string | null;
      status: "DRAFT" | "SCHEDULED" | "SENT" | "FAILED";
    },
  ) => {
    try {
      await adminDashboardService.updateNotification(notificationId, payload);
      await loadDashboardData({ silent: true });
      toast.success(payload.status === "SENT" ? "Notification sent" : "Notification updated");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Notification update failed");
      throw error;
    }
  }, [loadDashboardData]);

  const logout = useCallback(async () => {
    try {
      await signOut();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Logout failed");
    } finally {
      window.location.assign("/");
    }
  }, []);

  const value = useMemo<AdminDashboardContextValue>(
    () => ({
      user,
      authLoading,
      dataLoading,
      refreshing,
      users,
      amenities,
      rooms,
      bookings,
      logs,
      notifications,
      refreshDashboard,
      syncSlackUsers,
      createRoom,
      updateRoom,
      deleteRoom,
      createBooking,
      updateBooking,
      cancelBooking,
      createNotification,
      updateNotification,
      logout,
    }),
    [
      user,
      authLoading,
      dataLoading,
      refreshing,
      users,
      amenities,
      rooms,
      bookings,
      logs,
      notifications,
      refreshDashboard,
      syncSlackUsers,
      createRoom,
      updateRoom,
      deleteRoom,
      createBooking,
      updateBooking,
      cancelBooking,
      createNotification,
      updateNotification,
      logout,
    ],
  );

  return (
    <AdminDashboardContext.Provider value={value}>
      {children}
    </AdminDashboardContext.Provider>
  );
}

export function useAdminDashboard() {
  const context = useContext(AdminDashboardContext);
  if (!context) {
    throw new Error("useAdminDashboard must be used within AdminDashboardProvider");
  }
  return context;
}

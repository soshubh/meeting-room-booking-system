"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { getCurrentUser, getSession, signOut, type ClientAuthUser } from "@/lib/client-auth";
import { adminDashboardService } from "@/lib/services/admin-dashboard.service";
import type {
  AdminAmenity,
  AdminBooking,
  AdminRoom,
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
  refreshDashboard: (options?: { silent?: boolean }) => Promise<void>;
  createRoom: (payload: {
    name: string;
    location: string;
    capacity: number;
    status: "ACTIVE" | "INACTIVE" | "MAINTENANCE";
    amenity_ids: string[];
  }) => Promise<void>;
  updateRoom: (
    roomId: string,
    payload: {
      name: string;
      location: string;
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
  const loadDashboardDataRef = useRef<(
    options?: { silent?: boolean },
  ) => Promise<void>>(async () => {});

  const loadDashboardData = useCallback(async ({ silent = false }: { silent?: boolean } = {}) => {
    if (!silent) {
      setDataLoading(true);
    }
    setRefreshing(true);

    try {
      const [usersData, amenitiesData, roomsData, bookingsData, logsData] =
        await Promise.all([
          adminDashboardService.getUsers(),
          adminDashboardService.getAmenities(),
          adminDashboardService.getRooms(),
          adminDashboardService.getBookings(),
          adminDashboardService.getLogs(),
        ]);

      setUsers(usersData);
      setAmenities(amenitiesData);
      setRooms(roomsData);
      setBookings(bookingsData);
      setLogs(logsData);
    } finally {
      setDataLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadDashboardDataRef.current = loadDashboardData;
  }, [loadDashboardData]);

  useEffect(() => {
    let mounted = true;

    const bootstrap = async () => {
      try {
        const session = await getSession();
        if (!session) {
          router.replace("/");
          return;
        }

        const currentUser = await getCurrentUser();
        if (currentUser.role !== "ADMIN") {
          router.replace("/employee");
          return;
        }

        if (!mounted) {
          return;
        }

        setUser(currentUser);
        setAuthLoading(false);
        await loadDashboardDataRef.current();
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Failed to load admin");
        router.replace("/");
      }
    };

    void bootstrap();

    return () => {
      mounted = false;
    };
  }, [router]);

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

  const createRoom = useCallback(async (payload: {
    name: string;
    location: string;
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
      location: string;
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
      refreshDashboard,
      createRoom,
      updateRoom,
      deleteRoom,
      createBooking,
      updateBooking,
      cancelBooking,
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
      refreshDashboard,
      createRoom,
      updateRoom,
      deleteRoom,
      createBooking,
      updateBooking,
      cancelBooking,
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

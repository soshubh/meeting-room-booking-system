"use client";

import {
  useEffect,
  useMemo,
  useEffectEvent,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";
import { toast } from "sonner";

import { employeeDashboardService } from "@/lib/services/employee-dashboard.service";
import type { AvailabilityRoom, Booking, BookingEditForm, Room } from "@/lib/types/employee";
import { toIso, toLocalInputValue } from "@/lib/utils/employee";

type UseEmployeeDashboardResult = {
  rooms: Room[];
  bookings: Booking[];
  availability: AvailabilityRoom[];
  availabilityStart: string;
  availabilityEnd: string;
  availabilityValidationMessage: string;
  availabilityLockedMessage: string;
  availabilitySelectionHasBookingConflict: boolean;
  bookingRequestInFlight: boolean;
  pendingCancelBookingId: string | null;
  loadingAvailability: boolean;
  savingBooking: boolean;
  isEditOpen: boolean;
  editForm: BookingEditForm | null;
  setAvailabilityStart: (value: string) => void;
  setAvailabilityEnd: (value: string) => void;
  openEdit: (booking: Booking) => void;
  closeEdit: () => void;
  setEditForm: Dispatch<SetStateAction<BookingEditForm | null>>;
  clearAvailability: () => void;
  checkAvailability: () => Promise<void>;
  bookRoom: (roomId: string) => Promise<void>;
  cancelBooking: (bookingId: string) => Promise<void>;
  saveEdit: () => Promise<void>;
};

export const useEmployeeDashboard = (enabled: boolean): UseEmployeeDashboardResult => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [availability, setAvailability] = useState<AvailabilityRoom[]>([]);
  const [loadingAvailability, setLoadingAvailability] = useState(false);
  const [bookingRequestInFlight, setBookingRequestInFlight] = useState(false);
  const [pendingCancelBookingId, setPendingCancelBookingId] = useState<string | null>(null);
  const [savingBooking, setSavingBooking] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editForm, setEditForm] = useState<BookingEditForm | null>(null);
  const [availabilityStart, setAvailabilityStart] = useState("");
  const [availabilityEnd, setAvailabilityEnd] = useState("");
  const availabilityRequestRef = useRef(0);
  const minimumAllowedEndGapMs = 5 * 60 * 1000;

  const getAvailabilityValidationMessage = () => {
    if (!availabilityStart || !availabilityEnd) {
      return "";
    }

    const start = new Date(availabilityStart);
    const end = new Date(availabilityEnd);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      return "";
    }

    if (end.getTime() - start.getTime() < minimumAllowedEndGapMs) {
      return "Start time and end time can not be the same. Keep at least a 5-minute gap.";
    }

    const now = new Date();
    const startDate = new Date(start.getFullYear(), start.getMonth(), start.getDate());
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    if (startDate < today) {
      return "You can not book on the past date.";
    }

    if (startDate.getTime() === today.getTime()) {
      const earliestAllowedStart = new Date(now.getTime() - 5 * 60 * 1000);
      if (start < earliestAllowedStart) {
        return "Start time must be current time or within the last 5 minutes.";
      }
    }

    return "";
  };

  const availabilityValidationMessage = getAvailabilityValidationMessage();
  const availabilitySelectionHasBookingConflict = useMemo(() => {
    if (!availabilityStart || !availabilityEnd || availabilityValidationMessage) {
      return false;
    }

    const selectionStart = new Date(availabilityStart).getTime();
    const selectionEnd = new Date(availabilityEnd).getTime();

    if (Number.isNaN(selectionStart) || Number.isNaN(selectionEnd)) {
      return false;
    }

    return bookings.some((booking) => {
      if (booking.status !== "ACTIVE") {
        return false;
      }

      const bookingStart = new Date(booking.start_time).getTime();
      const bookingEnd = new Date(booking.end_time).getTime();

      if (Number.isNaN(bookingStart) || Number.isNaN(bookingEnd)) {
        return false;
      }

      return bookingStart < selectionEnd && bookingEnd > selectionStart;
    });
  }, [availabilityStart, availabilityEnd, availabilityValidationMessage, bookings]);

  const availabilityLockedMessage = availabilitySelectionHasBookingConflict
    ? "You already have a booking for this time. Look for another time."
    : "";

  const refreshBookings = async () => {
    const data = await employeeDashboardService.getMyBookings();
    setBookings(data);
  };

  const loadAvailability = async ({
    showSuccessToast = false,
    showErrorToast = false,
  }: {
    showSuccessToast?: boolean;
    showErrorToast?: boolean;
  } = {}) => {
    if (!availabilityStart || !availabilityEnd) {
      availabilityRequestRef.current += 1;
      setLoadingAvailability(false);
      setAvailability([]);
      return;
    }

    if (availabilityValidationMessage) {
      availabilityRequestRef.current += 1;
      setLoadingAvailability(false);
      setAvailability([]);
      return;
    }

    const requestId = availabilityRequestRef.current + 1;
    availabilityRequestRef.current = requestId;
    setAvailability([]);
    setLoadingAvailability(true);

    try {
      const data = await employeeDashboardService.getAvailability(
      toIso(availabilityStart),
      toIso(availabilityEnd),
    );
      if (requestId !== availabilityRequestRef.current) {
        return;
      }

      setAvailability(data);
      if (showSuccessToast) {
        toast.success("Availability loaded");
      }
    } catch (error) {
      if (requestId !== availabilityRequestRef.current) {
        return;
      }

      if (showErrorToast) {
        toast.error(error instanceof Error ? error.message : "Availability failed");
      }
    } finally {
      if (requestId === availabilityRequestRef.current) {
        setLoadingAvailability(false);
      }
    }
  };

  const triggerAvailabilityLoad = useEffectEvent(() => {
    void loadAvailability();
  });

  useEffect(() => {
    if (!enabled) {
      return;
    }

    let mounted = true;
    const bootstrap = async () => {
      try {
        const [roomsData, bookingsData] = await Promise.all([
          employeeDashboardService.getRooms(),
          employeeDashboardService.getMyBookings(),
        ]);

        if (!mounted) {
          return;
        }

        setRooms(roomsData);
        setBookings(bookingsData);
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Failed to load dashboard");
      }
    };

    void bootstrap();

    return () => {
      mounted = false;
    };
  }, [enabled]);

  const checkAvailability = async () => {
    await loadAvailability({ showSuccessToast: true, showErrorToast: true });
  };

  const clearAvailability = () => {
    availabilityRequestRef.current += 1;
    setLoadingAvailability(false);
    setAvailabilityStart("");
    setAvailabilityEnd("");
    setAvailability([]);
  };

  const bookRoom = async (roomId: string) => {
    if (bookingRequestInFlight) {
      return;
    }

    if (!availabilityStart || !availabilityEnd) {
      toast.error("Select start and end time first");
      return;
    }

    if (availabilityValidationMessage) {
      toast.error(availabilityValidationMessage);
      return;
    }

    setBookingRequestInFlight(true);
    try {
      await employeeDashboardService.createBooking({
        room_id: roomId,
        start_time: toIso(availabilityStart),
        end_time: toIso(availabilityEnd),
        source: "WEB",
      });
      await Promise.all([refreshBookings(), loadAvailability()]);
      toast.success("Room booked");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Booking failed");
    } finally {
      setBookingRequestInFlight(false);
    }
  };

  const cancelBooking = async (bookingId: string) => {
    if (pendingCancelBookingId) {
      return;
    }

    setPendingCancelBookingId(bookingId);
    try {
      await employeeDashboardService.cancelBooking(bookingId);
      await Promise.all([refreshBookings(), loadAvailability()]);
      toast.success("Booking cancelled");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Cancel failed");
    } finally {
      setPendingCancelBookingId(null);
    }
  };

  const openEdit = (booking: Booking) => {
    setEditForm({
      id: booking.id,
      room_id: booking.room_id ?? "",
      start_time: toLocalInputValue(booking.start_time),
      end_time: toLocalInputValue(booking.end_time),
    });
    setIsEditOpen(true);
  };

  const closeEdit = () => {
    setIsEditOpen(false);
    setEditForm(null);
  };

  const saveEdit = async () => {
    if (!editForm) {
      return;
    }

    setSavingBooking(true);
    try {
      await employeeDashboardService.updateBooking(editForm.id, {
        room_id: editForm.room_id,
        start_time: toIso(editForm.start_time),
        end_time: toIso(editForm.end_time),
        source: "WEB",
      });
      closeEdit();
      await Promise.all([refreshBookings(), loadAvailability()]);
      toast.success("Booking updated");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Update failed");
    } finally {
      setSavingBooking(false);
    }
  };

  useEffect(() => {
    if (!enabled) {
      return;
    }

    if (!availabilityStart || !availabilityEnd || availabilityValidationMessage) {
      availabilityRequestRef.current += 1;
      setLoadingAvailability(false);
      setAvailability([]);
      return;
    }

    const timeout = window.setTimeout(() => {
      triggerAvailabilityLoad();
    }, 400);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [enabled, availabilityStart, availabilityEnd, availabilityValidationMessage]);

  return {
    rooms,
    bookings,
    availability,
    availabilityStart,
    availabilityEnd,
    availabilityValidationMessage,
    availabilityLockedMessage,
    availabilitySelectionHasBookingConflict,
    bookingRequestInFlight,
    pendingCancelBookingId,
    loadingAvailability,
    savingBooking,
    isEditOpen,
    editForm,
    setAvailabilityStart,
    setAvailabilityEnd,
    openEdit,
    closeEdit,
    setEditForm,
    clearAvailability,
    checkAvailability,
    bookRoom,
    cancelBooking,
    saveEdit,
  };
};

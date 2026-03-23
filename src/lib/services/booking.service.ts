import { supabase } from "../config/supabase";
import { createAuditLog } from "./audit.service";
import { AppError } from "../utils/app-error";

type BookingSource = "WEB" | "SLACK" | "ADMIN";
type BookingStatus = "ACTIVE" | "CANCELLED" | "COMPLETED";
type AppRole = "USER" | "ADMIN";

type CreateBookingInput = {
  room_id: string;
  user_id: string;
  start_time: string;
  end_time: string;
  source: BookingSource;
};

type UpdateBookingInput = {
  booking_id: string;
  actor_user_id: string;
  actor_role: AppRole;
  start_time?: string;
  end_time?: string;
  room_id?: string;
  source: BookingSource;
};

type CancelBookingInput = {
  booking_id: string;
  actor_user_id: string;
  source: BookingSource;
};

const BOOKING_PAST_GRACE_MINUTES = 5;
const BOOKING_MIN_DURATION_MINUTES = 5;

const parseFutureTimeRange = (start_time: string, end_time: string) => {
  const start = new Date(start_time);
  const end = new Date(end_time);
  const now = new Date();
  const startDate = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const earliestAllowedStart = new Date(
    now.getTime() - BOOKING_PAST_GRACE_MINUTES * 60 * 1000,
  );
  const minimumAllowedEnd = new Date(
    start.getTime() + BOOKING_MIN_DURATION_MINUTES * 60 * 1000,
  );

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    throw new AppError("Invalid date format");
  }

  if (end < minimumAllowedEnd) {
    throw new AppError(
      `Start time and end time can not be the same. Keep at least a ${BOOKING_MIN_DURATION_MINUTES}-minute gap.`,
    );
  }

  if (startDate < today) {
    throw new AppError("You can not book on the past date.");
  }

  if (start < earliestAllowedStart) {
    throw new AppError(
      `Start time must be current time or within the last ${BOOKING_PAST_GRACE_MINUTES} minutes.`,
    );
  }

  return { start, end };
};

const getRoomById = async (roomId: string) => {
  const { data: room, error } = await supabase
    .from("rooms")
    .select("*")
    .eq("id", roomId)
    .single();

  if (error || !room) {
    throw new AppError("Room not found", 404);
  }

  return room;
};

const getUserById = async (userId: string) => {
  const { data: user, error } = await supabase
    .from("users")
    .select("*")
    .eq("id", userId)
    .single();

  if (error || !user) {
    throw new AppError("User not found", 404);
  }

  return user;
};

const getEffectiveActorRole = async (
  actorUserId: string,
  requestedRole: AppRole,
) => {
  const actor = await getUserById(actorUserId);
  const actorRole: AppRole = actor.role === "ADMIN" ? "ADMIN" : "USER";

  if (requestedRole === "ADMIN" && actorRole !== "ADMIN") {
    throw new AppError("Admin access required", 403);
  }

  return {
    actor,
    actorRole,
  };
};

const getBookingById = async (bookingId: string) => {
  const { data: booking, error } = await supabase
    .from("bookings")
    .select("*")
    .eq("id", bookingId)
    .single();

  if (error || !booking) {
    throw new AppError("Booking not found", 404);
  }

  return booking;
};

const assertRoomIsBookable = (room: { status: string }) => {
  if (room.status !== "ACTIVE") {
    throw new AppError("Room is not active");
  }
};

const assertBookingIsEditable = (booking: { status: BookingStatus }) => {
  if (booking.status !== "ACTIVE") {
    throw new AppError("Only active bookings can be modified");
  }
};

const assertBookingPermission = (
  booking: { user_id: string },
  actor_user_id: string,
  actor_role: AppRole,
) => {
  if (actor_role === "ADMIN") {
    return;
  }

  if (booking.user_id !== actor_user_id) {
    throw new AppError("You can only manage your own bookings", 403);
  }
};

const assertNoOverlappingBookings = async ({
  room_id,
  start_time,
  end_time,
  ignore_booking_id,
}: {
  room_id: string;
  start_time: string;
  end_time: string;
  ignore_booking_id?: string;
}) => {
  let query = supabase
    .from("bookings")
    .select("id")
    .eq("room_id", room_id)
    .eq("status", "ACTIVE")
    .lt("start_time", end_time)
    .gt("end_time", start_time);

  if (ignore_booking_id) {
    query = query.neq("id", ignore_booking_id);
  }

  const { data, error } = await query;

  if (error) {
    throw new AppError(error.message, 500);
  }

  if (data && data.length > 0) {
    throw new AppError("Room is already booked for the selected time", 409);
  }
};

const assertUserHasNoOverlappingBookings = async ({
  user_id,
  start_time,
  end_time,
  ignore_booking_id,
}: {
  user_id: string;
  start_time: string;
  end_time: string;
  ignore_booking_id?: string;
}) => {
  let query = supabase
    .from("bookings")
    .select("id")
    .eq("user_id", user_id)
    .eq("status", "ACTIVE")
    .lt("start_time", end_time)
    .gt("end_time", start_time);

  if (ignore_booking_id) {
    query = query.neq("id", ignore_booking_id);
  }

  const { data, error } = await query;

  if (error) {
    throw new AppError(error.message, 500);
  }

  if (data && data.length > 0) {
    throw new AppError(
      "You already have a booking in this time range. Please choose another time or cancel/update your existing booking.",
      409,
    );
  }
};

export const createBooking = async ({
  room_id,
  user_id,
  start_time,
  end_time,
  source,
}: CreateBookingInput) => {
  if (!room_id || !user_id || !start_time || !end_time || !source) {
    throw new AppError(
      "room_id, user_id, start_time, end_time, and source are required",
    );
  }

  parseFutureTimeRange(start_time, end_time);

  const [room, user] = await Promise.all([getRoomById(room_id), getUserById(user_id)]);

  assertRoomIsBookable(room);

  await assertNoOverlappingBookings({
    room_id,
    start_time,
    end_time,
  });
  await assertUserHasNoOverlappingBookings({
    user_id,
    start_time,
    end_time,
  });

  const { data: booking, error } = await supabase
    .from("bookings")
    .insert({
      room_id,
      user_id,
      start_time,
      end_time,
      status: "ACTIVE",
      source,
    })
    .select("*")
    .single();

  if (error || !booking) {
    throw new AppError(error?.message || "Failed to create booking", 500);
  }

  await createAuditLog({
    actor_user_id: user_id,
    action_type: "BOOK",
    entity_type: "BOOKING",
    entity_id: booking.id,
    source,
    message: `${room.name} booked by ${user.name} from ${source}`,
    metadata_json: {
      room_id,
      room_name: room.name,
      user_id,
      user_name: user.name,
      start_time,
      end_time,
      source,
    },
  });

  return booking;
};

export const getMyBookings = async (userId: string) => {
  if (!userId) {
    throw new AppError("user_id is required");
  }

  await getUserById(userId);

  const { data, error } = await supabase
    .from("bookings")
    .select("*, rooms(id, name, location, capacity, status)")
    .eq("user_id", userId)
    .order("start_time", { ascending: true });

  if (error) {
    throw new AppError(error.message, 500);
  }

  return data ?? [];
};

export const updateBooking = async ({
  booking_id,
  actor_user_id,
  actor_role,
  start_time,
  end_time,
  room_id,
  source,
}: UpdateBookingInput) => {
  if (!booking_id) {
    throw new AppError("booking_id is required");
  }

  const [booking, actor] = await Promise.all([
    getBookingById(booking_id),
    getEffectiveActorRole(actor_user_id, actor_role),
  ]);

  assertBookingIsEditable(booking);
  assertBookingPermission(booking, actor_user_id, actor.actorRole);

  const nextRoomId = room_id ?? booking.room_id;
  const nextStartTime = start_time ?? booking.start_time;
  const nextEndTime = end_time ?? booking.end_time;

  parseFutureTimeRange(nextStartTime, nextEndTime);

  const room = await getRoomById(nextRoomId);
  assertRoomIsBookable(room);

  await assertNoOverlappingBookings({
    room_id: nextRoomId,
    start_time: nextStartTime,
    end_time: nextEndTime,
    ignore_booking_id: booking_id,
  });
  await assertUserHasNoOverlappingBookings({
    user_id: booking.user_id,
    start_time: nextStartTime,
    end_time: nextEndTime,
    ignore_booking_id: booking_id,
  });

  const { data: updatedBooking, error } = await supabase
    .from("bookings")
    .update({
      room_id: nextRoomId,
      start_time: nextStartTime,
      end_time: nextEndTime,
      source,
      updated_at: new Date().toISOString(),
    })
    .eq("id", booking_id)
    .select("*")
    .single();

  if (error || !updatedBooking) {
    throw new AppError(error?.message || "Failed to update booking", 500);
  }

  await createAuditLog({
    actor_user_id,
    action_type: actor.actorRole === "ADMIN" ? "OVERRIDE" : "UPDATE",
    entity_type: "BOOKING",
    entity_id: booking_id,
    source,
    message: `Booking for ${room.name} updated by ${actor.actor.name} from ${source}`,
    metadata_json: {
      previous_booking: {
        room_id: booking.room_id,
        start_time: booking.start_time,
        end_time: booking.end_time,
      },
      updated_booking: {
        room_id: nextRoomId,
        start_time: nextStartTime,
        end_time: nextEndTime,
      },
      actor_role: actor.actorRole,
    },
  });

  return updatedBooking;
};

export const cancelBooking = async ({
  booking_id,
  actor_user_id,
  source,
}: CancelBookingInput) => {
  if (!booking_id) {
    throw new AppError("booking_id is required");
  }

  const [booking, actor] = await Promise.all([
    getBookingById(booking_id),
    getEffectiveActorRole(actor_user_id, "USER"),
  ]);

  assertBookingIsEditable(booking);
  assertBookingPermission(booking, actor_user_id, actor.actorRole);

  const room = await getRoomById(booking.room_id);

  const { data: cancelledBooking, error } = await supabase
    .from("bookings")
    .update({
      status: "CANCELLED",
      updated_at: new Date().toISOString(),
    })
    .eq("id", booking_id)
    .select("*")
    .single();

  if (error || !cancelledBooking) {
    throw new AppError(error?.message || "Failed to cancel booking", 500);
  }

  await createAuditLog({
    actor_user_id,
    action_type: "CANCEL",
    entity_type: "BOOKING",
    entity_id: booking_id,
    source,
    message: `Booking for ${room.name} cancelled by ${actor.actor.name} from ${source}`,
    metadata_json: {
      room_id: booking.room_id,
      room_name: room.name,
      booking_user_id: booking.user_id,
      start_time: booking.start_time,
      end_time: booking.end_time,
      actor_role: actor.actorRole,
    },
  });

  return cancelledBooking;
};

export const getAllBookings = async (actorUserId: string) => {
  const { actorRole } = await getEffectiveActorRole(actorUserId, "ADMIN");

  if (actorRole !== "ADMIN") {
    throw new AppError("Admin access required", 403);
  }

  const { data, error } = await supabase
    .from("bookings")
    .select("*")
    .order("start_time", { ascending: false });

  if (error) {
    throw new AppError(error.message, 500);
  }

  return data ?? [];
};

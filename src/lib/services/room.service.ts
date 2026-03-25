import { supabase } from "../config/supabase";
import { createAuditLog } from "./audit.service";
import { AppError } from "../utils/app-error";

type RoomStatus = "ACTIVE" | "INACTIVE" | "MAINTENANCE";

type AvailabilityInput = {
  start: string;
  end: string;
  includeAmenities?: boolean;
};

type UpsertRoomInput = {
  name: string;
  capacity: number;
  status: RoomStatus;
  amenity_ids?: string[];
};

type AmenityRecord = {
  id: string;
  name: string;
  icon: string | null;
};

const ensureUserIsAdmin = async (userId: string) => {
  const { data: user, error } = await supabase
    .from("users")
    .select("id, name, role")
    .eq("id", userId)
    .single();

  if (error || !user) {
    throw new AppError("User not found", 404);
  }

  if (user.role !== "ADMIN") {
    throw new AppError("Admin access required", 403);
  }

  return user;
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

const validateAmenityIds = async (amenityIds: string[]) => {
  if (amenityIds.length === 0) {
    return [];
  }

  const uniqueAmenityIds = [...new Set(amenityIds)];

  const { data, error } = await supabase
    .from("amenities")
    .select("id")
    .in("id", uniqueAmenityIds);

  if (error) {
    throw new AppError(error.message, 500);
  }

  if ((data ?? []).length !== uniqueAmenityIds.length) {
    throw new AppError("One or more amenities do not exist", 400);
  }

  return uniqueAmenityIds;
};

const loadRoomAmenitiesMap = async (roomIds?: string[]) => {
  let query = supabase
    .from("room_amenities")
    .select("room_id, amenity:amenities(id, name, icon)");

  if (roomIds && roomIds.length > 0) {
    query = query.in("room_id", roomIds);
  }

  const { data, error } = await query;

  if (error) {
    throw new AppError(error.message, 500);
  }

  const amenitiesByRoom = new Map<string, AmenityRecord[]>();

  for (const roomAmenity of data ?? []) {
    const roomId = roomAmenity.room_id as string;
    const amenityRelation = roomAmenity.amenity as unknown;
    const amenity = Array.isArray(amenityRelation)
      ? (amenityRelation[0] as AmenityRecord | undefined)
      : ((amenityRelation as AmenityRecord | null) ?? null);

    if (!amenity) {
      continue;
    }

    const existingAmenities = amenitiesByRoom.get(roomId) ?? [];
    existingAmenities.push(amenity);
    amenitiesByRoom.set(roomId, existingAmenities);
  }

  return amenitiesByRoom;
};

const syncRoomAmenities = async (roomId: string, amenityIds: string[]) => {
  const { error: deleteError } = await supabase
    .from("room_amenities")
    .delete()
    .eq("room_id", roomId);

  if (deleteError) {
    throw new AppError(deleteError.message, 500);
  }

  if (amenityIds.length === 0) {
    return;
  }

  const { error: insertError } = await supabase.from("room_amenities").insert(
    amenityIds.map((amenityId) => ({
      room_id: roomId,
      amenity_id: amenityId,
    })),
  );

  if (insertError) {
    throw new AppError(insertError.message, 500);
  }
};

export const getAllRooms = async () => {
  const { data: rooms, error } = await supabase
    .from("rooms")
    .select("*")
    .order("name", { ascending: true });

  if (error) {
    throw new AppError(error.message, 500);
  }

  const roomIds = (rooms ?? []).map((room) => room.id);
  const amenitiesByRoom = await loadRoomAmenitiesMap(roomIds);

  return (rooms ?? []).map((room) => ({
    ...room,
    amenities: amenitiesByRoom.get(room.id) ?? [],
  }));
};

export const getRoomAvailability = async ({
  start,
  end,
  includeAmenities = true,
}: AvailabilityInput) => {
  if (!start || !end) {
    throw new AppError("start and end query params are required");
  }

  const startDate = new Date(start);
  const endDate = new Date(end);

  if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
    throw new AppError("Invalid date format");
  }

  if (startDate >= endDate) {
    throw new AppError("start must be before end");
  }

  const overlappingBookings = await supabase
    .from("bookings")
    .select("id, room_id")
    .eq("status", "ACTIVE")
    .lt("start_time", end)
    .gt("end_time", start);

  let normalizedRooms: Array<{
    id: string;
    name: string;
    capacity: number;
    status: "ACTIVE" | "INACTIVE" | "MAINTENANCE";
    amenities: AmenityRecord[];
    created_at?: string;
    updated_at?: string;
  }> = [];

  if (includeAmenities) {
    normalizedRooms = await getAllRooms();
  } else {
    const roomsResult = await supabase
      .from("rooms")
      .select("*")
      .order("name", { ascending: true });

    if (roomsResult.error) {
      throw new AppError(roomsResult.error.message, 500);
    }

    normalizedRooms = (roomsResult.data ?? []).map(
      (room: {
        id: string;
        name: string;
        capacity: number;
        status: "ACTIVE" | "INACTIVE" | "MAINTENANCE";
        created_at?: string;
        updated_at?: string;
      }) => ({
        ...room,
        amenities: [],
      }),
    );
  }

  if (overlappingBookings.error) {
    throw new AppError(overlappingBookings.error.message, 500);
  }

  const bookedRoomIds = new Set(
    (overlappingBookings.data ?? []).map((booking: { room_id: string | null }) => booking.room_id),
  );

  return normalizedRooms.map((room) => ({
    ...room,
    availability_status:
      room.status === "ACTIVE" && !bookedRoomIds.has(room.id)
        ? "AVAILABLE"
        : "BOOKED",
    is_available: room.status === "ACTIVE" && !bookedRoomIds.has(room.id),
  }));
};

export const createRoom = async (
  actorUserId: string,
  input: UpsertRoomInput,
) => {
  const admin = await ensureUserIsAdmin(actorUserId);
  const amenityIds = await validateAmenityIds(input.amenity_ids ?? []);

  const { data: room, error } = await supabase
    .from("rooms")
    .insert({
      name: input.name,
      capacity: input.capacity,
      status: input.status,
      created_by: actorUserId,
      updated_by: actorUserId,
    })
    .select("*")
    .single();

  if (error || !room) {
    throw new AppError(error?.message || "Failed to create room", 500);
  }

  await syncRoomAmenities(room.id, amenityIds);

  await createAuditLog({
    actor_user_id: actorUserId,
    action_type: "CREATE",
    entity_type: "ROOM",
    entity_id: room.id,
    source: "ADMIN",
    message: `Room ${room.name} created by ${admin.name}`,
    metadata_json: {
      room_id: room.id,
      room_name: room.name,
      capacity: room.capacity,
      status: room.status,
      amenity_ids: amenityIds,
    },
  });

  const [roomWithAmenities] = await Promise.all([
    getAllRooms().then((rooms) => rooms.filter((item) => item.id === room.id)),
  ]);

  return roomWithAmenities[0] ?? room;
};

export const updateRoom = async (
  roomId: string,
  actorUserId: string,
  input: Partial<UpsertRoomInput>,
) => {
  const admin = await ensureUserIsAdmin(actorUserId);
  const existingRoom = await getRoomById(roomId);
  const amenityIds =
    input.amenity_ids !== undefined
      ? await validateAmenityIds(input.amenity_ids)
      : undefined;

  const updatePayload = {
    name: input.name ?? existingRoom.name,
    capacity: input.capacity ?? existingRoom.capacity,
    status: input.status ?? existingRoom.status,
    updated_by: actorUserId,
    updated_at: new Date().toISOString(),
  };

  const { data: room, error } = await supabase
    .from("rooms")
    .update(updatePayload)
    .eq("id", roomId)
    .select("*")
    .single();

  if (error || !room) {
    throw new AppError(error?.message || "Failed to update room", 500);
  }

  if (amenityIds !== undefined) {
    await syncRoomAmenities(roomId, amenityIds);
  }

  await createAuditLog({
    actor_user_id: actorUserId,
    action_type: "UPDATE",
    entity_type: "ROOM",
    entity_id: roomId,
    source: "ADMIN",
    message: `Room ${room.name} updated by ${admin.name}`,
    metadata_json: {
      previous_room: {
        name: existingRoom.name,
        capacity: existingRoom.capacity,
        status: existingRoom.status,
      },
      updated_room: updatePayload,
      amenity_ids: amenityIds,
    },
  });

  const rooms = await getAllRooms();
  return rooms.find((item) => item.id === roomId) ?? room;
};

export const deleteRoom = async (roomId: string, actorUserId: string) => {
  const admin = await ensureUserIsAdmin(actorUserId);
  const room = await getRoomById(roomId);

  const { data: roomBookings, error: bookingsError } = await supabase
    .from("bookings")
    .select("id, status")
    .eq("room_id", roomId);

  if (bookingsError) {
    throw new AppError(bookingsError.message, 500);
  }

  const preservedBookingIds = (roomBookings ?? []).map((booking) => booking.id);
  const cancelledBookingIds = (roomBookings ?? [])
    .filter((booking) => booking.status === "ACTIVE")
    .map((booking) => booking.id);
  const cancelledUpcomingBookingCount = (roomBookings ?? []).filter(
    (booking) => booking.status === "ACTIVE",
  ).length;

  if (preservedBookingIds.length > 0) {
    const preservedHistoryBookingIds = preservedBookingIds.filter(
      (bookingId) => !cancelledBookingIds.includes(bookingId),
    );

    if (cancelledBookingIds.length > 0) {
      const { error: cancelBookingsError } = await supabase
        .from("bookings")
        .update({
          room_id: null,
          room_name_snapshot: room.name,
          room_capacity_snapshot: room.capacity,
          status: "CANCELLED",
          updated_at: new Date().toISOString(),
        })
        .in("id", cancelledBookingIds);

      if (cancelBookingsError) {
        throw new AppError(cancelBookingsError.message, 500);
      }
    }

    if (preservedHistoryBookingIds.length > 0) {
      const { error: moveHistoryBookingsError } = await supabase
        .from("bookings")
        .update({
          room_id: null,
          room_name_snapshot: room.name,
          room_capacity_snapshot: room.capacity,
          updated_at: new Date().toISOString(),
        })
        .in("id", preservedHistoryBookingIds);

      if (moveHistoryBookingsError) {
        throw new AppError(moveHistoryBookingsError.message, 500);
      }
    }
  }

  const { error: roomAmenitiesError } = await supabase
    .from("room_amenities")
    .delete()
    .eq("room_id", roomId);

  if (roomAmenitiesError) {
    throw new AppError(roomAmenitiesError.message, 500);
  }

  const { error } = await supabase.from("rooms").delete().eq("id", roomId);

  if (error) {
    throw new AppError(error.message, 500);
  }

  await createAuditLog({
    actor_user_id: actorUserId,
    action_type: "DELETE",
    entity_type: "ROOM",
    entity_id: roomId,
    source: "ADMIN",
    message: `Room ${room.name} deleted by ${admin.name}`,
    metadata_json: {
      room_id: roomId,
      room_name: room.name,
      preserved_booking_count: preservedBookingIds.length,
      cancelled_upcoming_booking_count: cancelledUpcomingBookingCount,
    },
  });

  return { id: roomId };
};

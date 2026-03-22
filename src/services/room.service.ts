import { supabase } from "../config/supabase";

export const getRoomAvailability = async (start: string, end: string) => {
  // 1. Get all rooms
  const { data: rooms, error: roomsError } = await supabase
    .from("rooms")
    .select("*");

  if (roomsError) throw new Error(roomsError.message);

  // 2. Get overlapping bookings
  const { data: bookings, error: bookingError } = await supabase
    .from("bookings")
    .select("*")
    .lt("start_time", end)
    .gt("end_time", start);

  if (bookingError) throw new Error(bookingError.message);

  // 3. Mark rooms as available or booked
  const bookedRoomIds = new Set(bookings?.map(b => b.room_id));

  return rooms.map(room => ({
    ...room,
    availability: bookedRoomIds.has(room.id) ? "BOOKED" : "AVAILABLE",
  }));
};
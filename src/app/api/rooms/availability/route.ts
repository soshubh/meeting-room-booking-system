import { errorResponse, ok } from "@/lib/http";
import { getRoomAvailability } from "@/lib/services/room.service";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const rooms = await getRoomAvailability({
      start: searchParams.get("start") ?? "",
      end: searchParams.get("end") ?? "",
    });
    return ok(rooms, "Room availability fetched successfully");
  } catch (error) {
    return errorResponse(error);
  }
}

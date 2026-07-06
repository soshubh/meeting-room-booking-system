import { isUiDevMode } from "@/lib/dev-auth";
import { DEV_MOCK_AVAILABILITY } from "@/lib/dev-mock-data";
import { errorResponse, ok } from "@/lib/http";
import { getRoomAvailability } from "@/lib/services/room.service";

export async function GET(request: Request) {
  try {
    if (isUiDevMode()) {
      return ok(DEV_MOCK_AVAILABILITY, "Room availability fetched successfully");
    }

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

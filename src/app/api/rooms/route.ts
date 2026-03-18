import { requireAuth } from "@/lib/auth";
import { errorResponse, ok, parseJson } from "@/lib/http";
import { createRoom, getAllRooms } from "@/lib/services/room.service";

export async function GET() {
  try {
    const rooms = await getAllRooms();
    return ok(rooms, "Rooms fetched successfully");
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireAuth();
    const payload = await parseJson(request);
    const room = await createRoom(user.id, payload as never);
    return ok(room, "Room created successfully", 201);
  } catch (error) {
    return errorResponse(error);
  }
}

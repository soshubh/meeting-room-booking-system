import { requireAuth } from "@/lib/auth";
import { errorResponse, ok, parseJson } from "@/lib/http";
import { deleteRoom, updateRoom } from "@/lib/services/room.service";

type Params = {
  params: Promise<{ id: string }>;
};

export async function PUT(request: Request, { params }: Params) {
  try {
    const user = await requireAuth();
    const { id } = await params;
    const payload = await parseJson(request);
    const room = await updateRoom(id, user.id, payload as never);
    return ok(room, "Room updated successfully");
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  try {
    const user = await requireAuth();
    const { id } = await params;
    const result = await deleteRoom(id, user.id);
    return ok(result, "Room deleted successfully");
  } catch (error) {
    return errorResponse(error);
  }
}

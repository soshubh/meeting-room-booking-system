import { requireAdmin } from "@/lib/auth";
import { errorResponse, ok } from "@/lib/http";
import { getAllBookings } from "@/lib/services/booking.service";

export async function GET() {
  try {
    const user = await requireAdmin();
    const bookings = await getAllBookings(user.id);
    return ok(bookings, "Admin bookings fetched successfully");
  } catch (error) {
    return errorResponse(error);
  }
}

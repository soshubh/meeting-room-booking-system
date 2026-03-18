import { requireAuth } from "@/lib/auth";
import { errorResponse, ok } from "@/lib/http";
import { getMyBookings } from "@/lib/services/booking.service";

export async function GET() {
  try {
    const user = await requireAuth();
    const bookings = await getMyBookings(user.id);
    return ok(bookings, "Bookings fetched successfully");
  } catch (error) {
    return errorResponse(error);
  }
}

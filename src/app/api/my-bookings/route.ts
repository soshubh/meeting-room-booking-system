import { requireAuth } from "@/lib/auth";
import { isUiDevMode } from "@/lib/dev-auth";
import { DEV_MOCK_BOOKINGS } from "@/lib/dev-mock-data";
import { errorResponse, ok } from "@/lib/http";
import { getMyBookings } from "@/lib/services/booking.service";

export async function GET() {
  try {
    if (isUiDevMode()) {
      return ok(DEV_MOCK_BOOKINGS, "Bookings fetched successfully");
    }

    const user = await requireAuth();
    const bookings = await getMyBookings(user.id);
    return ok(bookings, "Bookings fetched successfully");
  } catch (error) {
    return errorResponse(error);
  }
}

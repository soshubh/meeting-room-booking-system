import { requireAdmin } from "@/lib/auth";
import { errorResponse, ok, parseJson } from "@/lib/http";
import { createBooking, getAllBookings } from "@/lib/services/booking.service";

export async function GET() {
  try {
    const user = await requireAdmin();
    const bookings = await getAllBookings(user.id);
    return ok(bookings, "Admin bookings fetched successfully");
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const payload = (await parseJson(request)) as {
      room_id: string;
      user_id: string;
      start_time: string;
      end_time: string;
      source: "ADMIN";
    };

    const booking = await createBooking(payload);
    return ok(booking, "Admin booking created successfully", 201);
  } catch (error) {
    return errorResponse(error);
  }
}

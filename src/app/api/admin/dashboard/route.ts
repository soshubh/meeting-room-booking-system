import { requireAdmin } from "@/lib/auth";
import { errorResponse, ok } from "@/lib/http";
import { getUsers, getAmenities, getAuditLogs } from "@/lib/services/admin.service";
import { getAllBookings } from "@/lib/services/booking.service";
import { getAllNotifications } from "@/lib/services/notification.service";
import { getAllRooms } from "@/lib/services/room.service";

export async function GET() {
  try {
    const user = await requireAdmin();

    const [users, amenities, rooms, bookings, logs, notifications] = await Promise.all([
      getUsers(),
      getAmenities(),
      getAllRooms(),
      getAllBookings(user.id),
      getAuditLogs(user.id),
      getAllNotifications(user.id),
    ]);

    return ok(
      {
        user,
        users,
        amenities,
        rooms,
        bookings,
        logs,
        notifications,
      },
      "Admin dashboard fetched successfully",
    );
  } catch (error) {
    return errorResponse(error);
  }
}

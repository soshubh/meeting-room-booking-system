import { after } from "next/server";
import { requireAuth } from "@/lib/auth";
import { errorResponse, ok, parseJson } from "@/lib/http";
import { sendBookingAnnouncement } from "@/lib/services/booking-announcement.service";
import { cancelBooking, updateBooking } from "@/lib/services/booking.service";

type Params = {
  params: Promise<{ id: string }>;
};

export async function PUT(request: Request, { params }: Params) {
  try {
    const user = await requireAuth();
    const { id } = await params;
    const payload = (await parseJson(request)) as {
      room_id?: string;
      start_time?: string;
      end_time?: string;
      source: "WEB" | "SLACK" | "ADMIN";
    };

    const booking = await updateBooking({
      booking_id: id,
      actor_user_id: user.id,
      actor_role: user.role,
      ...payload,
    });

    return ok(booking, "Booking updated successfully");
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(request: Request, { params }: Params) {
  try {
    const user = await requireAuth();
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const source = (searchParams.get("source") ?? "WEB") as "WEB" | "SLACK" | "ADMIN";
    const booking = await cancelBooking({
      booking_id: id,
      actor_user_id: user.id,
      source,
    });

    after(async () => {
      try {
        await sendBookingAnnouncement({
          bookingId: booking.id,
          action: "cancelled",
          source,
        });
      } catch {
        // Keep website cancel responses fast even if Slack announcement fails.
      }
    });

    return ok(booking, "Booking cancelled successfully");
  } catch (error) {
    return errorResponse(error);
  }
}

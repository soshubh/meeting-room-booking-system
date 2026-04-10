import { after } from "next/server";
import { requireAuth } from "@/lib/auth";
import { errorResponse, ok, parseJson } from "@/lib/http";
import { sendBookingAnnouncement } from "@/lib/services/booking-announcement.service";
import { createBooking } from "@/lib/services/booking.service";

export async function POST(request: Request) {
  try {
    const user = await requireAuth();
    const payload = (await parseJson(request)) as {
      room_id: string;
      start_time: string;
      end_time: string;
      source: "WEB" | "SLACK" | "ADMIN";
    };

    const booking = await createBooking({
      ...payload,
      user_id: user.id,
    });

    after(async () => {
      try {
        await sendBookingAnnouncement({
          bookingId: booking.id,
          action: "booked",
        });
      } catch {
        // Keep website booking responses fast even if Slack announcement fails.
      }
    });

    return ok(booking, "Booking created successfully", 201);
  } catch (error) {
    return errorResponse(error);
  }
}

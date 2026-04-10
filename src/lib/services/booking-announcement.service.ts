import { supabase } from "../config/supabase";
import { postSlackChannelMessage } from "./slack-user.service";

type BookingSource = "WEB" | "SLACK" | "ADMIN";
type BookingAnnouncementAction = "booked" | "cancelled";

const SLACK_DISPLAY_TIME_ZONE = "Asia/Kolkata";

const getSlackAnnouncementChannelId = () =>
  process.env.SLACK_ANNOUNCEMENT_CHANNEL_ID?.trim() || "";

const formatSlackDisplayDate = (isoString: string) =>
  new Intl.DateTimeFormat("en-IN", {
    timeZone: SLACK_DISPLAY_TIME_ZONE,
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(isoString));

const formatSlackDisplayTime = (isoString: string) =>
  new Intl.DateTimeFormat("en-IN", {
    timeZone: SLACK_DISPLAY_TIME_ZONE,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(isoString));

const sourceLabel: Record<BookingSource, string> = {
  WEB: "Website",
  SLACK: "Slack",
  ADMIN: "Admin",
};

const buildUserReference = (user?: {
  name?: string | null;
  email?: string | null;
  slack_user_id?: string | null;
}) => {
  if (user?.slack_user_id) {
    return `<@${user.slack_user_id}>`;
  }

  return user?.name || user?.email || "A user";
};

const getBookingAnnouncementContext = async (bookingId: string) => {
  const { data: booking } = await supabase
    .from("bookings")
    .select("*")
    .eq("id", bookingId)
    .maybeSingle();

  if (!booking) {
    return null;
  }

  const [{ data: user }, { data: room }] = await Promise.all([
    supabase
      .from("users")
      .select("name, email, slack_user_id")
      .eq("id", booking.user_id)
      .maybeSingle(),
    supabase
      .from("rooms")
      .select("name, capacity")
      .eq("id", booking.room_id)
      .maybeSingle(),
  ]);

  return {
    booking,
    user,
    room,
  };
};

const buildBookingAnnouncementText = ({
  action,
  source,
  startTime,
  endTime,
  roomName,
  capacity,
  user,
}: {
  action: BookingAnnouncementAction;
  source: BookingSource;
  startTime: string;
  endTime: string;
  roomName: string;
  capacity?: number | null;
  user?: {
    name?: string | null;
    email?: string | null;
    slack_user_id?: string | null;
  } | null;
}) => {
  const userReference = buildUserReference(user ?? undefined);
  const emoji = action === "booked" ? ":calendar:" : ":warning:";

  return `${emoji} ${userReference} ${action} | *${roomName}*${capacity ? ` • Capacity ${capacity}` : ""} | ${formatSlackDisplayDate(startTime)} | ${formatSlackDisplayTime(startTime)} to ${formatSlackDisplayTime(endTime)} • Via ${sourceLabel[source]}`;
};

export const sendBookingAnnouncement = async ({
  bookingId,
  action,
  source,
}: {
  bookingId: string;
  action: BookingAnnouncementAction;
  source?: BookingSource;
}) => {
  const channelId = getSlackAnnouncementChannelId();

  if (!channelId) {
    return;
  }

  const context = await getBookingAnnouncementContext(bookingId);

  if (!context) {
    return;
  }

  const { booking, room, user } = context;
  const roomName = room?.name || booking.room_name_snapshot || "Deleted room";
  const capacity =
    typeof room?.capacity === "number"
      ? room.capacity
      : booking.room_capacity_snapshot;
  const text = buildBookingAnnouncementText({
    action,
    source: source ?? booking.source,
    startTime: booking.start_time,
    endTime: booking.end_time,
    roomName,
    capacity,
    user,
  });

  await postSlackChannelMessage({
    channelId,
    text,
    blocks: [
      {
        type: "section",
        text: {
          type: "mrkdwn",
          text,
        },
      },
    ],
  });
};

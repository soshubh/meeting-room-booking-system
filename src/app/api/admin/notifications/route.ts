import { requireAdmin } from "@/lib/auth";
import { errorResponse, ok, parseJson } from "@/lib/http";
import {
  createNotification,
  getAllNotifications,
} from "@/lib/services/notification.service";

type NotificationPayload = {
  title: string;
  channel: string;
  message: string;
  description?: string;
  start_time?: string | null;
  end_time?: string | null;
  send_time?: string | null;
  status: "DRAFT" | "SCHEDULED" | "SENT" | "FAILED";
};

export async function GET() {
  try {
    const user = await requireAdmin();
    const notifications = await getAllNotifications(user.id);
    return ok(notifications, "Notifications fetched successfully");
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireAdmin();
    const payload = await parseJson<NotificationPayload>(request);
    const notification = await createNotification(user.id, payload);
    return ok(notification, "Notification created successfully", 201);
  } catch (error) {
    return errorResponse(error);
  }
}

import { requireAdmin } from "@/lib/auth";
import { errorResponse, ok, parseJson } from "@/lib/http";
import { updateNotification } from "@/lib/services/notification.service";

type Params = {
  params: Promise<{ id: string }>;
};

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

export async function PUT(request: Request, { params }: Params) {
  try {
    const user = await requireAdmin();
    const { id } = await params;
    const payload = await parseJson<NotificationPayload>(request);
    const notification = await updateNotification(id, user.id, payload);
    return ok(notification, "Notification updated successfully");
  } catch (error) {
    return errorResponse(error);
  }
}

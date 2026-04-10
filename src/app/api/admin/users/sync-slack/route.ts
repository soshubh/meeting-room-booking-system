import { requireAdmin } from "@/lib/auth";
import { errorResponse, ok } from "@/lib/http";
import { syncSlackWorkspaceUsers } from "@/lib/services/slack-user.service";

export async function POST() {
  try {
    await requireAdmin();
    const result = await syncSlackWorkspaceUsers();
    return ok(result, "Slack users synced successfully");
  } catch (error) {
    return errorResponse(error);
  }
}

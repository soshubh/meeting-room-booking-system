import { requireAdmin } from "@/lib/auth";
import { errorResponse, ok } from "@/lib/http";
import { getAuditLogs } from "@/lib/services/admin.service";

export async function GET() {
  try {
    const user = await requireAdmin();
    const logs = await getAuditLogs(user.id);
    return ok(logs, "Audit logs fetched successfully");
  } catch (error) {
    return errorResponse(error);
  }
}

import { requireAdmin } from "@/lib/auth";
import { errorResponse, ok } from "@/lib/http";
import { getUsers } from "@/lib/services/admin.service";

export async function GET(request: Request) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(request.url);
    const role = searchParams.get("role") as "USER" | "ADMIN" | null;
    const users = await getUsers(role ?? undefined);
    return ok(users, "Users fetched successfully");
  } catch (error) {
    return errorResponse(error);
  }
}

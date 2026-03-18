import { requireAuth } from "@/lib/auth";
import { errorResponse, ok } from "@/lib/http";

export async function GET() {
  try {
    const user = await requireAuth();
    return ok(user);
  } catch (error) {
    return errorResponse(error);
  }
}

import { requireAuth } from "@/lib/auth";
import { DEV_MOCK_ADMIN_USER, isUiDevMode } from "@/lib/dev-auth";
import { errorResponse, ok } from "@/lib/http";

export async function GET() {
  try {
    if (isUiDevMode()) {
      return ok(DEV_MOCK_ADMIN_USER);
    }

    const user = await requireAuth();
    return ok(user);
  } catch (error) {
    return errorResponse(error);
  }
}

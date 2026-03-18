import { errorResponse, ok } from "@/lib/http";
import { getAmenities } from "@/lib/services/admin.service";

export async function GET() {
  try {
    const amenities = await getAmenities();
    return ok(amenities, "Amenities fetched successfully");
  } catch (error) {
    return errorResponse(error);
  }
}

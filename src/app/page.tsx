import { redirect } from "next/navigation";

import { getUiDevLandingPath, isUiDevMode } from "@/lib/dev-auth";

export default function HomePage() {
  redirect(isUiDevMode() ? getUiDevLandingPath() : "/login");
}

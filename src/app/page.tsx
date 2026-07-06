import { redirect } from "next/navigation";

import { isUiDevMode } from "@/lib/dev-auth";

export default function HomePage() {
  redirect(isUiDevMode() ? "/admin" : "/login");
}

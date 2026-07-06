import { redirect } from "next/navigation";

import { isUiDevMode } from "@/lib/dev-auth";

export default function CatchAllRedirectPage() {
  redirect(isUiDevMode() ? "/admin" : "/login");
}

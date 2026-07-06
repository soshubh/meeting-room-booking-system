import { redirect } from "next/navigation";

import { LoginPageClient } from "@/app/login/LoginPageClient";
import { getUiDevLandingPath, isUiDevMode } from "@/lib/dev-auth";

export default function LoginPage() {
  if (isUiDevMode()) {
    redirect(getUiDevLandingPath());
  }

  return <LoginPageClient />;
}

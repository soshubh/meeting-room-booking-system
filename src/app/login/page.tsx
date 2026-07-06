import { redirect } from "next/navigation";

import { LoginPageClient } from "@/app/login/LoginPageClient";
import { isUiDevMode } from "@/lib/dev-auth";

export default function LoginPage() {
  if (isUiDevMode()) {
    redirect("/admin");
  }

  return <LoginPageClient />;
}

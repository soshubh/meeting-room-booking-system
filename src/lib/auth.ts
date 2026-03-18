import { headers } from "next/headers";
import { supabase } from "@/lib/config/supabase";
import { resolveOrCreateUserFromAuth } from "@/lib/services/identity.service";
import { AppError } from "@/lib/utils/app-error";

export type AuthenticatedUser = {
  id: string;
  role: "USER" | "ADMIN";
  email: string;
  name: string;
  authUserId: string;
};

const getAuthProfileName = (user: {
  user_metadata?: Record<string, unknown> | null;
  email?: string;
}) => {
  const metadata = user.user_metadata ?? {};
  const fullName =
    typeof metadata.full_name === "string"
      ? metadata.full_name
      : typeof metadata.name === "string"
        ? metadata.name
        : undefined;

  return fullName || user.email || "User";
};

export const getBearerTokenFromHeaders = async () => {
  const requestHeaders = await headers();
  const authHeader = requestHeaders.get("authorization");

  if (!authHeader?.startsWith("Bearer ")) {
    throw new AppError("Authorization token is required", 401);
  }

  return authHeader.slice("Bearer ".length).trim();
};

export const requireAuth = async (): Promise<AuthenticatedUser> => {
  const token = await getBearerTokenFromHeaders();
  const {
    data: { user: authUser },
    error,
  } = await supabase.auth.getUser(token);

  if (error || !authUser || !authUser.email) {
    throw new AppError(error?.message || "Invalid auth token", 401);
  }

  const internalUser = await resolveOrCreateUserFromAuth({
    authUserId: authUser.id,
    email: authUser.email,
    name: getAuthProfileName(authUser),
  });

  return {
    id: internalUser.id,
    role: internalUser.role === "ADMIN" ? "ADMIN" : "USER",
    email: internalUser.email,
    name: internalUser.name,
    authUserId: authUser.id,
  };
};

export const requireAdmin = async () => {
  const user = await requireAuth();

  if (user.role !== "ADMIN") {
    throw new AppError("Admin access required", 403);
  }

  return user;
};

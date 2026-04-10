import { supabase } from "../config/supabase";
import { AppError } from "../utils/app-error";

const ensureAdmin = async (actorUserId: string) => {
  const { data: user, error } = await supabase
    .from("users")
    .select("id, role")
    .eq("id", actorUserId)
    .single();

  if (error || !user) {
    throw new AppError("User not found", 404);
  }

  if (user.role !== "ADMIN") {
    throw new AppError("Admin access required", 403);
  }
};

export const getAuditLogs = async (actorUserId: string) => {
  await ensureAdmin(actorUserId);

  const { data, error } = await supabase
    .from("audit_logs")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    throw new AppError(error.message, 500);
  }

  return data ?? [];
};

export const getUsers = async (role?: "USER" | "ADMIN") => {
  let query = supabase
    .from("users")
    .select(
      "id, name, email, slack_user_id, slack_team_id, slack_linked_at, role, created_at, updated_at",
    )
    .order("name", { ascending: true });

  if (role) {
    query = query.eq("role", role);
  }

  const { data, error } = await query;

  if (error) {
    throw new AppError(error.message, 500);
  }

  return data ?? [];
};

export const getAmenities = async () => {
  const { data, error } = await supabase
    .from("amenities")
    .select("*")
    .order("name", { ascending: true });

  if (error) {
    throw new AppError(error.message, 500);
  }

  return data ?? [];
};

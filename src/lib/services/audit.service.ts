import { supabase } from "../config/supabase";

type AuditPayload = {
  actor_user_id: string | null;
  action_type: "CREATE" | "UPDATE" | "DELETE" | "BOOK" | "CANCEL" | "OVERRIDE";
  entity_type: "ROOM" | "BOOKING" | "USER" | "AMENITY";
  entity_id: string;
  source: "WEB" | "SLACK" | "ADMIN";
  message: string;
  metadata_json?: Record<string, unknown>;
};

export const createAuditLog = async ({
  actor_user_id,
  action_type,
  entity_type,
  entity_id,
  source,
  message,
  metadata_json = {},
}: AuditPayload) => {
  const { error } = await supabase.from("audit_logs").insert({
    actor_user_id,
    action_type,
    entity_type,
    entity_id,
    source,
    message,
    metadata_json,
  });

  if (error) {
    throw new Error(error.message);
  }
};

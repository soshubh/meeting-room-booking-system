import { supabase } from "../config/supabase";
import { AppError } from "../utils/app-error";

type AuthIdentity = {
  authUserId: string;
  email: string;
  name: string;
};

const normalizeEmail = (email: string) => email.trim().toLowerCase();

export const resolveOrCreateUserFromAuth = async ({
  authUserId,
  email,
  name,
}: AuthIdentity) => {
  const normalizedEmail = normalizeEmail(email);

  const { data: existingByAuth, error: authLookupError } = await supabase
    .from("users")
    .select("*")
    .eq("auth_user_id", authUserId)
    .maybeSingle();

  if (authLookupError) {
    throw new AppError(authLookupError.message, 500);
  }

  if (existingByAuth) {
    const { data: updatedUser, error: updateError } = await supabase
      .from("users")
      .update({
        email: normalizedEmail,
        name,
        updated_at: new Date().toISOString(),
      })
      .eq("id", existingByAuth.id)
      .select("*")
      .single();

    if (updateError || !updatedUser) {
      throw new AppError(updateError?.message || "Failed to sync user", 500);
    }

    return updatedUser;
  }

  const { data: usersByEmail, error: emailLookupError } = await supabase
    .from("users")
    .select("*")
    .ilike("email", normalizedEmail);

  if (emailLookupError) {
    throw new AppError(emailLookupError.message, 500);
  }

  const existingByEmail = (usersByEmail ?? [])[0];

  if (existingByEmail) {
    const { data: linkedUser, error: linkError } = await supabase
      .from("users")
      .update({
        auth_user_id: authUserId,
        email: normalizedEmail,
        name,
        updated_at: new Date().toISOString(),
      })
      .eq("id", existingByEmail.id)
      .select("*")
      .single();

    if (linkError || !linkedUser) {
      throw new AppError(linkError?.message || "Failed to link auth user", 500);
    }

    return linkedUser;
  }

  const { data: createdUser, error: createError } = await supabase
    .from("users")
    .insert({
      auth_user_id: authUserId,
      email: normalizedEmail,
      name,
      role: "USER",
    })
    .select("*")
    .single();

  if (createError || !createdUser) {
    throw new AppError(createError?.message || "Failed to create user", 500);
  }

  return createdUser;
};

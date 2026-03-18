"use client";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export type ClientAuthUser = {
  id: string;
  role: "USER" | "ADMIN";
  email: string;
  name: string;
  authUserId: string;
};

type AuthConfig = {
  supabaseUrl: string;
  supabaseAnonKey: string;
  appUrl?: string;
  slackTeamId?: string | null;
};

let authConfigPromise: Promise<AuthConfig> | null = null;
let supabasePromise: Promise<SupabaseClient> | null = null;

const fetchJson = async <T>(url: string, options?: RequestInit): Promise<T> => {
  const response = await fetch(url, options);
  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(payload?.message || "Request failed");
  }

  return payload.data as T;
};

export const getAuthConfig = async () => {
  if (!authConfigPromise) {
    authConfigPromise = fetchJson<AuthConfig>("/api/auth/config");
  }
  return authConfigPromise;
};

export const getSupabaseClient = async () => {
  if (!supabasePromise) {
    supabasePromise = getAuthConfig().then((config) =>
      createClient(config.supabaseUrl, config.supabaseAnonKey),
    );
  }
  return supabasePromise;
};

export const getSession = async () => {
  const client = await getSupabaseClient();
  const {
    data: { session },
  } = await client.auth.getSession();
  return session;
};

export const signInWithSlack = async (redirectPath = "/") => {
  const client = await getSupabaseClient();
  const config = await getAuthConfig();
  const queryParams: Record<string, string> = {};

  if (config.slackTeamId) {
    queryParams.team = config.slackTeamId;
  }

  await client.auth.signInWithOAuth({
    provider: "slack_oidc",
    options: {
      redirectTo: `${window.location.origin}${redirectPath}`,
      queryParams,
    },
  });
};

export const signOut = async () => {
  const client = await getSupabaseClient();
  await client.auth.signOut();
};

export const fetchAuthed = async <T>(url: string, options: RequestInit = {}) => {
  const session = await getSession();
  const token = session?.access_token;

  if (!token) {
    throw new Error("You must sign in first.");
  }

  const headers = new Headers(options.headers || {});
  headers.set("Authorization", `Bearer ${token}`);

  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  return fetchJson<T>(url, { ...options, headers });
};

export const getCurrentUser = async () => fetchAuthed<ClientAuthUser>("/api/auth/me");

"use client";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import { DEV_AUTH_TOKEN, DEV_MOCK_ADMIN_USER, isUiDevMode } from "@/lib/dev-auth";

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
  if (isUiDevMode()) {
    return {
      access_token: DEV_AUTH_TOKEN,
    };
  }

  const client = await getSupabaseClient();
  const {
    data: { session },
  } = await client.auth.getSession();
  return session;
};

const signInWithOAuthPopup = async ({
  provider,
  redirectPath = "/",
  queryParams,
  popupName,
  startErrorMessage,
  genericErrorMessage,
}: {
  provider: "google" | "slack_oidc";
  redirectPath?: string;
  queryParams?: Record<string, string>;
  popupName: string;
  startErrorMessage: string;
  genericErrorMessage: string;
}) => {
  const client = await getSupabaseClient();

  const { data, error } = await client.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo: `${window.location.origin}${redirectPath}`,
      queryParams,
      skipBrowserRedirect: true,
    },
  });

  if (error) {
    throw error;
  }

  if (!data?.url) {
    throw new Error(startErrorMessage);
  }

  const width = 520;
  const height = 720;
  const left = window.screenX + Math.max(0, (window.outerWidth - width) / 2);
  const top = window.screenY + Math.max(0, (window.outerHeight - height) / 2);
  const popup = window.open(
    data.url,
    popupName,
    `popup=yes,width=${width},height=${height},left=${left},top=${top}`,
  );

  if (!popup) {
    throw new Error("Please allow popups to continue with Slack.");
  }

  popup.focus();

  await new Promise<void>((resolve, reject) => {
    let settled = false;

    const cleanup = () => {
      window.removeEventListener("message", handleMessage);
      window.clearInterval(closeCheck);
      window.clearTimeout(timeout);
    };

    const finish = (callback: () => void) => {
      if (settled) {
        return;
      }
      settled = true;
      cleanup();
      callback();
    };

    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) {
        return;
      }

      if (event.data?.type === "slack-auth-complete") {
        finish(resolve);
        return;
      }

      if (
        event.data?.type === "slack-auth-error" ||
        event.data?.type === "auth-error"
      ) {
        finish(() =>
          reject(new Error(event.data.message || genericErrorMessage)),
        );
      }

      if (event.data?.type === "auth-complete") {
        finish(resolve);
      }
    };

    const closeCheck = window.setInterval(() => {
      if (!popup.closed) {
        return;
      }

      finish(() =>
        reject(new Error(`${genericErrorMessage} The popup was closed early.`)),
      );
    }, 400);

    const timeout = window.setTimeout(() => {
      finish(() => reject(new Error(`${genericErrorMessage} The popup timed out.`)));
    }, 120000);

    window.addEventListener("message", handleMessage);
  });
};

export const signInWithSlack = async (redirectPath = "/") => {
  const config = await getAuthConfig();
  const queryParams: Record<string, string> = {};

  if (config.slackTeamId) {
    queryParams.team = config.slackTeamId;
  }

  return signInWithOAuthPopup({
    provider: "slack_oidc",
    redirectPath,
    queryParams,
    popupName: "slack-login",
    startErrorMessage: "Slack login could not be started.",
    genericErrorMessage: "Slack login failed.",
  });
};

export const signInWithGoogle = async (redirectPath = "/") =>
  signInWithOAuthPopup({
    provider: "google",
    redirectPath,
    popupName: "google-login",
    startErrorMessage: "Google login could not be started.",
    genericErrorMessage: "Google login failed.",
  });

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

export const getCurrentUser = async () => {
  if (isUiDevMode()) {
    return DEV_MOCK_ADMIN_USER;
  }

  return fetchAuthed<ClientAuthUser>("/api/auth/me");
};

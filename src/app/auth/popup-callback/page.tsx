"use client";

import { useEffect } from "react";

import { getSession } from "@/lib/client-auth";

const delay = (ms: number) =>
  new Promise((resolve) => window.setTimeout(resolve, ms));

export default function AuthPopupCallbackPage() {
  useEffect(() => {
    let cancelled = false;

    const completeLogin = async () => {
      try {
        for (let attempt = 0; attempt < 20; attempt += 1) {
          const session = await getSession();

          if (cancelled) {
            return;
          }

          if (session) {
            window.opener?.postMessage(
              { type: "slack-auth-complete" },
              window.location.origin,
            );
            window.close();
            return;
          }

          await delay(250);
        }

        window.opener?.postMessage(
          {
            type: "slack-auth-error",
            message: "Slack login could not be completed.",
          },
          window.location.origin,
        );
      } catch (error) {
        window.opener?.postMessage(
          {
            type: "slack-auth-error",
            message:
              error instanceof Error ? error.message : "Slack login failed.",
          },
          window.location.origin,
        );
      } finally {
        window.close();
      }
    };

    void completeLogin();

    return () => {
      cancelled = true;
    };
  }, []);

  return null;
}

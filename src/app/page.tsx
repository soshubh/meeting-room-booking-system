"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { getCurrentUser, getSession, signInWithSlack } from "@/lib/client-auth";

export default function HomePage() {
  const router = useRouter();
  const [checkingSession, setCheckingSession] = useState(true);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const init = async () => {
      try {
        const session = await getSession();
        if (!session) {
          setCheckingSession(false);
          return;
        }

        const user = await getCurrentUser();
        router.replace(user.role === "ADMIN" ? "/admin/overview" : "/employee");
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Login check failed",
        );
        setCheckingSession(false);
      }
    };

    void init();
  }, [router]);

  const handleContinue = async () => {
    setLoading(true);
    try {
      await signInWithSlack("/");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Slack login failed",
      );
      setLoading(false);
    }
  };

  if (checkingSession) {
    return (
      <main className="shell landing-shell">
        <Card className="login-card">
          <CardContent className="pt-8 pb-8">
            <div className="h-4 w-24 rounded-full bg-secondary animate-pulse mb-4" />
            <div className="h-8 w-48 rounded-lg bg-secondary animate-pulse mb-2" />
            <div className="h-4 w-64 rounded-full bg-secondary animate-pulse" />
          </CardContent>
        </Card>
      </main>
    );
  }

  return (
    <main className="shell landing-shell">
      <Card className="login-card overflow-hidden">
        {/* Brand accent line uses --primary (#ff4d00) from your CSS vars */}
        <div className="h-[3px] w-full bg-primary" />

        <CardHeader className="pt-8 pb-0 px-8">
          {/* Logo mark */}
          <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center mb-5">
            <span className="text-sm font-black text-accent-foreground tracking-tighter">
              MR
            </span>
          </div>

          {/* Heading */}
          <h1 className="login-title">Meeting Room</h1>

          {/* Subtext */}
          <p className="text-muted-foreground text-sm leading-relaxed mt-2">
            Book desks, rooms, and resources — all in one place.
          </p>
        </CardHeader>

        <CardContent className="px-8 pt-7 pb-8 flex flex-col gap-4">
          <Button
            size="lg"
            type="button"
            disabled={loading}
            onClick={handleContinue}
            className="w-full rounded-2xl font-semibold gap-2.5"
          >
            <SlackIcon />
            {loading ? "Redirecting…" : "Continue with Slack"}
          </Button>

          <p className="text-xs text-muted-foreground text-center leading-relaxed">
            By continuing, you agree to your organization's workspace policies.
          </p>
        </CardContent>
      </Card>
    </main>
  );
}

function SlackIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0"
    >
      <path
        d="M5.042 15.165a2.528 2.528 0 01-2.52 2.523A2.528 2.528 0 010 15.165a2.527 2.527 0 012.522-2.52h2.52v2.52z"
        fill="currentColor"
        opacity=".7"
      />
      <path
        d="M6.313 15.165a2.527 2.527 0 012.521-2.52 2.527 2.527 0 012.521 2.52v6.313A2.528 2.528 0 018.834 24a2.528 2.528 0 01-2.521-2.522v-6.313z"
        fill="currentColor"
        opacity=".7"
      />
      <path
        d="M8.834 5.042a2.528 2.528 0 01-2.521-2.52A2.528 2.528 0 018.834 0a2.528 2.528 0 012.521 2.522v2.52H8.834z"
        fill="currentColor"
        opacity=".9"
      />
      <path
        d="M8.834 6.313a2.528 2.528 0 012.521 2.521 2.528 2.528 0 01-2.521 2.521H2.522A2.528 2.528 0 010 8.834a2.528 2.528 0 012.522-2.521h6.312z"
        fill="currentColor"
        opacity=".9"
      />
      <path
        d="M18.956 8.834a2.528 2.528 0 012.522-2.521A2.528 2.528 0 0124 8.834a2.528 2.528 0 01-2.522 2.521h-2.522V8.834z"
        fill="currentColor"
      />
      <path
        d="M17.688 8.834a2.528 2.528 0 01-2.523 2.521 2.527 2.527 0 01-2.52-2.521V2.522A2.527 2.527 0 0115.165 0a2.528 2.528 0 012.523 2.522v6.312z"
        fill="currentColor"
      />
      <path
        d="M15.165 18.956a2.528 2.528 0 012.523 2.522A2.528 2.528 0 0115.165 24a2.527 2.527 0 01-2.52-2.522v-2.522h2.52z"
        fill="currentColor"
        opacity=".9"
      />
      <path
        d="M15.165 17.688a2.527 2.527 0 01-2.52-2.523 2.526 2.526 0 012.52-2.52h6.313A2.527 2.527 0 0124 15.165a2.528 2.528 0 01-2.522 2.523h-6.313z"
        fill="currentColor"
        opacity=".9"
      />
    </svg>
  );
}

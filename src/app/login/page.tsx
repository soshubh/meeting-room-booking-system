"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import Logo from "@/components/ui/Logo.svg";
import {
  getAuthConfig,
  getCurrentUser,
  getSession,
  getSupabaseClient,
  signInWithSlack,
} from "@/lib/client-auth";

export default function LoginPage() {
  const router = useRouter();
  const [checkingSession, setCheckingSession] = useState(true);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    void getAuthConfig();
    void getSupabaseClient();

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
      await signInWithSlack("/auth/popup-callback");
      const user = await getCurrentUser();
      router.replace(user.role === "ADMIN" ? "/admin/overview" : "/employee");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Slack login failed",
      );
      setLoading(false);
    }
  };

  if (checkingSession) {
    return <main className="shell landing-shell" aria-hidden="true" />;
  }

  return (
    <main className="shell landing-shell">
      <Dialog open>
        <DialogContent
          showCloseButton={false}
          overlayClassName="bg-black/15"
          className="sm:max-w-md"
        >
          <DialogHeader className="items-start px-4 pt-4 text-left">
            <Image
              src={Logo}
              alt="MROS"
              className="mb-3 h-6 w-auto"
              priority
            />

            <DialogTitle>Login</DialogTitle>

            <DialogDescription>
              Continue with Slack to access your workspace.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-4 px-4 pb-4">
            <Button
              size="lg"
              type="button"
              disabled={loading}
              onClick={handleContinue}
              className="w-full gap-2.5 rounded-2xl font-semibold"
            >
              <SlackIcon />
              {loading ? "Redirecting..." : "Continue with Slack"}
            </Button>

            <Button
              asChild
              variant="link"
              className="h-auto justify-start px-0 text-left text-xs"
            >
              <Link href="/about">About this platform</Link>
            </Button>

            <Button
              asChild
              variant="link"
              className="-mt-2 h-auto justify-start px-0 text-left text-xs"
            >
              <Link href="/how-it-works">How it works</Link>
            </Button>

            <p className="text-center text-xs leading-relaxed text-muted-foreground">
              By continuing, you agree to your organization&apos;s workspace
              policies.
            </p>
          </div>
        </DialogContent>
      </Dialog>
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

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
import Logo from "@/components/ui/Logo.png";
import {
  getAuthConfig,
  getCurrentUser,
  getSession,
  getSupabaseClient,
  signInWithGoogle,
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
      await signInWithGoogle("/auth/popup-callback");
      const user = await getCurrentUser();
      router.replace(user.role === "ADMIN" ? "/admin/overview" : "/employee");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Google login failed",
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
              alt="GradRight"
              className="mb-3 h-6 w-auto"
              priority
            />

            <DialogTitle>Login</DialogTitle>

            <DialogDescription>
              Continue with Google to access your workspace.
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
              <GoogleIcon />
              {loading ? "Redirecting..." : "Continue with Google"}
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

function GoogleIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0"
    >
      <path
        d="M44.5 20H24v8.5h11.8C34.6 34 30 38 24 38c-7.7 0-14-6.3-14-14s6.3-14 14-14c3.4 0 6.4 1.2 8.7 3.3l6.2-6.2C34.9 3.5 29.8 1.5 24 1.5 11.6 1.5 1.5 11.6 1.5 24S11.6 46.5 24 46.5 45 36.9 45 24.8c0-1.6-.2-3.2-.5-4.8Z"
        fill="#FFC107"
      />
      <path
        d="M4.1 14.7l7 5.1C13 15 18 11.5 24 11.5c3.4 0 6.4 1.2 8.7 3.3l6.2-6.2C34.9 3.5 29.8 1.5 24 1.5 15.2 1.5 7.6 6.6 4.1 14.7Z"
        fill="#FF3D00"
      />
      <path
        d="M24 46.5c5.7 0 10.7-1.9 14.3-5.2l-6.6-5.4c-2.2 1.5-5 2.4-7.7 2.4-5.9 0-10.9-3.9-12.7-9.2l-7 5.4c3.4 8.2 11.3 12 19.7 12Z"
        fill="#4CAF50"
      />
      <path
        d="M44.5 20H24v8.5h11.8c-1 3.1-3.1 5.7-6 7.3l6.6 5.4c3.9-3.6 8.1-10.3 8.1-20.4 0-1.6-.2-3.2-.5-4.8Z"
        fill="#1976D2"
      />
    </svg>
  );
}

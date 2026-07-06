"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { getCurrentUser, getSession, signOut, type ClientAuthUser } from "@/lib/client-auth";
import { DEV_MOCK_EMPLOYEE_USER, isUiDevMode } from "@/lib/dev-auth";

type UseEmployeeSessionResult = {
  user: ClientAuthUser | null;
  authLoading: boolean;
  logout: () => Promise<void>;
};

export const useEmployeeSession = (): UseEmployeeSessionResult => {
  const router = useRouter();
  const [user, setUser] = useState<ClientAuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const bootstrap = async () => {
      try {
        if (isUiDevMode()) {
          if (mounted) {
            setUser(DEV_MOCK_EMPLOYEE_USER);
            setAuthLoading(false);
          }
          return;
        }

        const session = await getSession();
        if (!session) {
          router.replace("/");
          return;
        }

        const currentUser = await getCurrentUser();
        if (currentUser.role === "ADMIN") {
          router.replace("/admin");
          return;
        }

        if (mounted) {
          setUser(currentUser);
          setAuthLoading(false);
        }
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Failed to load session");
        router.replace("/");
      }
    };

    void bootstrap();

    return () => {
      mounted = false;
    };
  }, [router]);

  const logout = async () => {
    try {
      await signOut();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Logout failed");
    } finally {
      window.location.assign("/");
    }
  };

  return { user, authLoading, logout };
};

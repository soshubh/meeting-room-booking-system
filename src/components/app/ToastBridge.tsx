"use client";

import { useEffect } from "react";
import { toast } from "sonner";

import { Toaster } from "@/components/ui/sonner";

declare global {
  interface Window {
    appToast?: (type: string, text: string) => void;
  }
}

export function ToastBridge() {
  useEffect(() => {
    window.appToast = (type: string, text: string) => {
      const message = String(text || "").trim();

      if (!message) {
        return;
      }

      switch (type) {
        case "success":
          toast.success(message);
          break;
        case "error":
          toast.error(message);
          break;
        case "warning":
          toast.warning(message);
          break;
        default:
          toast(message);
          break;
      }
    };

    return () => {
      delete window.appToast;
    };
  }, []);

  return <Toaster position="top-right" closeButton richColors />;
}

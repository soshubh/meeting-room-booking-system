import type { Metadata } from "next";
import "./globals.css";
import { ToastBridge } from "@/components/app/ToastBridge";

export const metadata: Metadata = {
  title: "Meeting Room Booking System",
  description: "Internal meeting room booking system",
  icons: {
    icon: "/Favicon.svg",
    shortcut: "/Favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {children}
        <ToastBridge />
      </body>
    </html>
  );
}

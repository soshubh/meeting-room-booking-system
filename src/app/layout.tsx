import type { Metadata } from "next";
import "./globals.css";
import { ToastBridge } from "@/components/app/ToastBridge";

export const metadata: Metadata = {
  title: "Meeting Room Booking",
  description: "Internal meeting room booking system",
  icons: {
    icon: "/Favicon.png?v=gradright-purple",
    shortcut: "/Favicon.png?v=gradright-purple",
    apple: "/Favicon.png?v=gradright-purple",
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

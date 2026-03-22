import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type AdminSectionProps = {
  id: string;
  children: ReactNode;
  className?: string;
};

export function AdminSection({ id, children, className }: AdminSectionProps) {
  return (
    <section
      id={id}
      className={cn("flex h-full w-full min-h-0 flex-1 flex-col items-stretch", className)}
    >
      {children}
    </section>
  );
}

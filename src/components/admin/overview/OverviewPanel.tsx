"use client";

import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type OverviewPanelProps = {
  title: string;
  badge?: ReactNode;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  contentClassName?: string;
};

export function OverviewPanel({
  title,
  badge,
  description,
  actions,
  children,
  className,
  contentClassName,
}: OverviewPanelProps) {
  return (
    <section className={cn("admin-overview-panel", className)}>
      <header className="admin-overview-panel__header">
        <div className="admin-overview-panel__header-copy">
          <div className="admin-overview-panel__title-row">
            <h3 className="admin-overview-panel__title">{title}</h3>
            {badge ? <div className="admin-overview-panel__badge">{badge}</div> : null}
          </div>
          {description ? (
            <p className="admin-overview-panel__description">{description}</p>
          ) : null}
        </div>
        {actions ? (
          <div className="admin-overview-panel__actions">{actions}</div>
        ) : null}
      </header>
      <div className={cn("admin-overview-panel__content", contentClassName)}>
        {children}
      </div>
    </section>
  );
}

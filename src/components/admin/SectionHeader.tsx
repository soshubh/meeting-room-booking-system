import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type SectionHeaderProps = {
  title: string;
  description?: string;
  search?: ReactNode;
  filter?: ReactNode;
  calendar?: ReactNode;
  action?: ReactNode;
  actions?: ReactNode;
  sticky?: boolean;
  className?: string;
};

export function SectionHeader({
  title,
  description,
  search,
  filter,
  calendar,
  action,
  actions,
  sticky = false,
  className,
}: SectionHeaderProps) {
  const controls = search || filter || calendar || action || actions;

  return (
    <header
      className={cn(
        "admin-section-header",
        sticky && "admin-section-header--sticky",
        className,
      )}
    >
      <div className="admin-section-header__copy">
        <h2 className="admin-section-header__title">{title}</h2>
        {description ? (
          <p className="admin-section-header__description">{description}</p>
        ) : null}
      </div>
      {controls ? (
        <div className="admin-section-header__actions">
          {search ? <div className="admin-section-header__search">{search}</div> : null}
          {filter ? <div className="admin-section-header__filter">{filter}</div> : null}
          {calendar ? <div className="admin-section-header__calendar">{calendar}</div> : null}
          {action ? <div className="admin-section-header__action">{action}</div> : null}
          {actions ? <div className="admin-section-header__action">{actions}</div> : null}
        </div>
      ) : null}
    </header>
  );
}

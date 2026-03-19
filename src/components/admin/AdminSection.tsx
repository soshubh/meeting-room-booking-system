"use client";

import type { ReactNode } from "react";

type AdminSectionProps = {
  id: string;
  eyebrow?: string;
  title: string;
  children: ReactNode;
};

export function AdminSection({
  id,
  eyebrow,
  title,
  children,
}: AdminSectionProps) {
  return (
    <section id={id} className="admin-section">
      <div className="admin-section__header">
        <div>
          {eyebrow ? <p className="admin-section__eyebrow">{eyebrow}</p> : null}
          <h2 className="admin-section__title">{title}</h2>
        </div>
      </div>
      {children}
    </section>
  );
}

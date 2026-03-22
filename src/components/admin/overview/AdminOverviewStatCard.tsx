"use client";

type AdminOverviewStatCardProps = {
  label: string;
  value: number | string;
  detail?: string;
};

export function AdminOverviewStatCard({
  label,
  value,
  detail,
}: AdminOverviewStatCardProps) {
  return (
    <article>
      <div className="admin-overview-stat__content">
        <span className="admin-overview-stat__label">{label}</span>
        <strong className="admin-overview-stat__value">{value}</strong>
      </div>
    </article>
  );
}

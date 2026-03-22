"use client";

import type { AuditLog } from "@/lib/types/admin";
import { formatDateTime } from "@/lib/utils/employee";

type LogCardProps = {
  log: AuditLog;
  actorName: string;
};

const ACTION_COLORS: Record<string, string> = {
  CREATE: "a-log-card__badge--create",
  UPDATE: "a-log-card__badge--update",
  DELETE: "a-log-card__badge--delete",
  BOOK: "a-log-card__badge--book",
  CANCEL: "a-log-card__badge--cancel",
  OVERRIDE: "a-log-card__badge--override",
};

/**
 * Builds a structured message from metadata_json fields directly.
 * Falls back to raw message string if metadata is missing.
 */
function FormattedMessage({
  log,
  actorName,
}: {
  log: AuditLog;
  actorName: string;
}) {
  const meta = log.metadata_json ?? {};

  const roomName = (meta.room_name as string) ?? null;
  const entityType = log.entity_type;
  const actionType = log.action_type;
  const source = log.source;

  if (roomName && actorName) {
    return (
      <p className="a-log-card__message">
        <span className="a-log-card__emphasis">{roomName}</span>
        <span> {actionType.toLowerCase()}ed by </span>
        <span className="a-log-card__emphasis">{actorName}</span>
        <span> via </span>
        <span className="a-log-card__emphasis">{source}</span>
      </p>
    );
  }

  if (actorName && entityType) {
    return (
      <p className="a-log-card__message">
        <span className="a-log-card__emphasis">{entityType}</span>
        <span> {actionType.toLowerCase()}d by </span>
        <span className="a-log-card__emphasis">{actorName}</span>
        <span> via </span>
        <span className="a-log-card__emphasis">{source}</span>
      </p>
    );
  }

  return <p className="a-log-card__message a-log-card__message--plain">{log.message}</p>;
}

export function LogCard({ log, actorName }: LogCardProps) {
  const badgeClass =
    ACTION_COLORS[log.action_type] ??
    "a-log-card__badge--default";

  return (
    <article className="a-card a-card--row a-card--interactive a-log-card">
      <div className="a-card__body">
        <FormattedMessage log={log} actorName={actorName} />
        <div className="a-card__meta a-log-card__meta">
          <span>{formatDateTime(log.created_at)}</span>
          <span className="a-card__separator">·</span>
          <span className="a-log-card__entity">
            {log.entity_type}/{log.entity_id}
          </span>
          <span className="a-card__separator">·</span>
          <span>{actorName}</span>
          <span className="a-card__separator">·</span>
          <span>{log.source}</span>
        </div>
      </div>

      <span className={`a-log-card__badge ${badgeClass}`}>
        {log.action_type}
      </span>
    </article>
  );
}

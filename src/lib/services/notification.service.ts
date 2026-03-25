import { supabase } from "../config/supabase";
import { AppError } from "../utils/app-error";
import { postSlackChannelMessage } from "./slack-user.service";

type NotificationStatus = "DRAFT" | "SCHEDULED" | "SENT" | "FAILED";

type NotificationPayload = {
  title: string;
  channel: string;
  message: string;
  description?: string | null;
  start_time?: string | null;
  end_time?: string | null;
  send_time?: string | null;
  status: NotificationStatus;
};

const ensureAdmin = async (actorUserId: string) => {
  const { data: user, error } = await supabase
    .from("users")
    .select("id, role")
    .eq("id", actorUserId)
    .single();

  if (error || !user) {
    throw new AppError("User not found", 404);
  }

  if (user.role !== "ADMIN") {
    throw new AppError("Admin access required", 403);
  }

  return user;
};

const normalizeChannelInput = (channel: string) => channel.trim();

const validateNotificationPayload = (payload: NotificationPayload) => {
  const title = payload.title.trim();
  const channel = normalizeChannelInput(payload.channel);
  const message = payload.message.trim();
  const description = payload.description?.trim() || null;

  if (!title) {
    throw new AppError("Title is required");
  }

  if (!channel) {
    throw new AppError("Channel is required");
  }

  if (!message) {
    throw new AppError("Message is required");
  }

  const startTime = payload.start_time || null;
  const endTime = payload.end_time || null;
  const sendTime = payload.send_time || null;

  if (startTime && Number.isNaN(new Date(startTime).getTime())) {
    throw new AppError("Invalid start time");
  }

  if (endTime && Number.isNaN(new Date(endTime).getTime())) {
    throw new AppError("Invalid end time");
  }

  if (sendTime && Number.isNaN(new Date(sendTime).getTime())) {
    throw new AppError("Invalid send time");
  }

  if (startTime && endTime && new Date(startTime) > new Date(endTime)) {
    throw new AppError("Start time must be before end time");
  }

  return {
    title,
    channel,
    message,
    description,
    start_time: startTime,
    end_time: endTime,
    send_time: sendTime,
    status: payload.status,
  };
};

const buildNotificationBlocks = ({
  title,
  message,
  description,
  start_time,
  end_time,
}: {
  title: string;
  message: string;
  description?: string | null;
  start_time?: string | null;
  end_time?: string | null;
}) => {
  const meta: string[] = [];

  if (start_time) {
    meta.push(`*Start:* ${new Date(start_time).toLocaleString("en-IN")}`);
  }

  if (end_time) {
    meta.push(`*End:* ${new Date(end_time).toLocaleString("en-IN")}`);
  }

  return [
    {
      type: "header",
      text: {
        type: "plain_text",
        text: title.slice(0, 150),
      },
    },
    {
      type: "section",
      text: {
        type: "mrkdwn",
        text: message,
      },
    },
    ...(description
      ? [
          {
            type: "context",
            elements: [
              {
                type: "mrkdwn",
                text: description,
              },
            ],
          },
        ]
      : []),
    ...(meta.length > 0
      ? [
          {
            type: "section",
            text: {
              type: "mrkdwn",
              text: meta.join("\n"),
            },
          },
        ]
      : []),
  ];
};

const resolveSlackChannelId = async (channel: string) => {
  const botToken = process.env.SLACK_BOT_TOKEN;

  if (!botToken || botToken === "xoxb-your-real-bot-token") {
    throw new AppError("SLACK_BOT_TOKEN is missing or still using the placeholder value", 500);
  }

  if (/^[CDG][A-Z0-9]+$/.test(channel)) {
    return channel;
  }

  const normalizedName = channel.replace(/^#/, "").trim().toLowerCase();

  let cursor: string | undefined;

  do {
    const response = await fetch(
      `https://slack.com/api/conversations.list?limit=200&types=public_channel,private_channel${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ""}`,
      {
        headers: {
          Authorization: `Bearer ${botToken}`,
        },
      },
    );

    const payload = (await response.json()) as {
      ok?: boolean;
      error?: string;
      channels?: Array<{ id: string; name?: string }>;
      response_metadata?: { next_cursor?: string };
    };

    if (!response.ok || !payload.ok) {
      if (payload.error === "missing_scope") {
        throw new AppError(
          "Slack channel lookup needs channels:read/groups:read scope, or use the Slack channel ID directly.",
          400,
        );
      }

      throw new AppError(payload.error || "Failed to load Slack channels", 500);
    }

    const matched = (payload.channels ?? []).find(
      (item) => item.name?.toLowerCase() === normalizedName,
    );

    if (matched) {
      return matched.id;
    }

    cursor = payload.response_metadata?.next_cursor || undefined;
  } while (cursor);

  throw new AppError(`Slack channel ${channel} was not found`, 404);
};

const sendNotificationToSlack = async (notification: {
  id: string;
  title: string;
  channel: string;
  message: string;
  description?: string | null;
  start_time?: string | null;
  end_time?: string | null;
}) => {
  const normalizedChannel = notification.channel.trim();
  const fallbackChannelName = normalizedChannel.replace(/^#/, "");

  try {
    const directResult = await postSlackChannelMessage({
      channelId: fallbackChannelName,
      text: `${notification.title}: ${notification.message}`,
      blocks: buildNotificationBlocks(notification),
    });

    return {
      slackChannelId: directResult.channel ?? fallbackChannelName,
      slackMessageTs: directResult.ts ?? null,
    };
  } catch (error) {
    const shouldResolveByLookup =
      error instanceof AppError &&
      (error.message === "channel_not_found" ||
        error.message === "not_in_channel" ||
        error.message === "missing_scope");

    if (!shouldResolveByLookup) {
      throw error;
    }
  }

  const slackChannelId = await resolveSlackChannelId(normalizedChannel);
  const result = await postSlackChannelMessage({
    channelId: slackChannelId,
    text: `${notification.title}: ${notification.message}`,
    blocks: buildNotificationBlocks(notification),
  });

  return {
    slackChannelId,
    slackMessageTs: result.ts ?? null,
  };
};

export const getAllNotifications = async (actorUserId: string) => {
  await ensureAdmin(actorUserId);

  const { data, error } = await supabase
    .from("notification_details")
    .select("*")
    .order("updated_at", { ascending: false });

  if (error) {
    throw new AppError(error.message, 500);
  }

  return data ?? [];
};

export const createNotification = async (
  actorUserId: string,
  payload: NotificationPayload,
) => {
  await ensureAdmin(actorUserId);
  const normalized = validateNotificationPayload(payload);

  const { data: created, error: createError } = await supabase
    .from("notifications")
    .insert({
      ...normalized,
      created_by: actorUserId,
      updated_by: actorUserId,
    })
    .select("*")
    .single();

  if (createError || !created) {
    throw new AppError(createError?.message || "Failed to create notification", 500);
  }

  if (normalized.status === "SENT") {
    try {
      const slackResult = await sendNotificationToSlack(created);

      const { data: sentRow, error: sentError } = await supabase
        .from("notifications")
        .update({
          status: "SENT",
          sent_at: new Date().toISOString(),
          slack_channel_id: slackResult.slackChannelId,
          slack_message_ts: slackResult.slackMessageTs,
          failure_reason: null,
          updated_by: actorUserId,
        })
        .eq("id", created.id)
        .select("*")
        .single();

      if (sentError || !sentRow) {
        throw new AppError(sentError?.message || "Notification send persisted but update failed", 500);
      }
    } catch (error) {
      await supabase
        .from("notifications")
        .update({
          status: "FAILED",
          failure_reason: error instanceof Error ? error.message : "Slack send failed",
          updated_by: actorUserId,
        })
        .eq("id", created.id);

      throw error;
    }
  }

  const { data: detail, error: detailError } = await supabase
    .from("notification_details")
    .select("*")
    .eq("id", created.id)
    .single();

  if (detailError || !detail) {
    throw new AppError(detailError?.message || "Notification created but fetch failed", 500);
  }

  return detail;
};

export const updateNotification = async (
  notificationId: string,
  actorUserId: string,
  payload: NotificationPayload,
) => {
  await ensureAdmin(actorUserId);
  const normalized = validateNotificationPayload(payload);

  const { data: existing, error: existingError } = await supabase
    .from("notifications")
    .select("*")
    .eq("id", notificationId)
    .single();

  if (existingError || !existing) {
    throw new AppError(existingError?.message || "Notification not found", 404);
  }

  const { data: updated, error: updateError } = await supabase
    .from("notifications")
    .update({
      ...normalized,
      updated_by: actorUserId,
      failure_reason: normalized.status === "FAILED" ? existing.failure_reason : null,
    })
    .eq("id", notificationId)
    .select("*")
    .single();

  if (updateError || !updated) {
    throw new AppError(updateError?.message || "Failed to update notification", 500);
  }

  if (normalized.status === "SENT" && !updated.sent_at) {
    try {
      const slackResult = await sendNotificationToSlack(updated);

      const { error: sentError } = await supabase
        .from("notifications")
        .update({
          status: "SENT",
          sent_at: new Date().toISOString(),
          slack_channel_id: slackResult.slackChannelId,
          slack_message_ts: slackResult.slackMessageTs,
          failure_reason: null,
          updated_by: actorUserId,
        })
        .eq("id", notificationId);

      if (sentError) {
        throw new AppError(sentError.message, 500);
      }
    } catch (error) {
      await supabase
        .from("notifications")
        .update({
          status: "FAILED",
          failure_reason: error instanceof Error ? error.message : "Slack send failed",
          updated_by: actorUserId,
        })
        .eq("id", notificationId);

      throw error;
    }
  }

  const { data: detail, error: detailError } = await supabase
    .from("notification_details")
    .select("*")
    .eq("id", notificationId)
    .single();

  if (detailError || !detail) {
    throw new AppError(detailError?.message || "Notification updated but fetch failed", 500);
  }

  return detail;
};

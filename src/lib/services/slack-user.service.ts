import { supabase } from "../config/supabase";
import { AppError } from "../utils/app-error";
import {
  renderSlackMessageTemplate,
  type SlackMessageTemplateName,
  type SlackMessageTemplateParams,
} from "../slack/message-templates";
import { SlackUserInfoResponse, SlackUsersListResponse } from "../types/slack";
import type { SlackUserSyncResult } from "../types/admin";

type SlackViewResponse = {
  id?: string;
  hash?: string;
};

const normalizeEmail = (email: string) => email.trim().toLowerCase();

const getSlackTeamId = () => {
  const teamId = process.env.SLACK_TEAM_ID;

  if (!teamId) {
    throw new AppError("SLACK_TEAM_ID is missing", 500);
  }

  return teamId;
};

const getSlackBotToken = () => {
  const botToken = process.env.SLACK_BOT_TOKEN;

  if (!botToken || botToken === "xoxb-your-real-bot-token") {
    throw new AppError(
      "SLACK_BOT_TOKEN is missing or still using the placeholder value",
      500,
    );
  }

  return botToken;
};

const fetchSlackUserInfo = async (slackUserId: string) => {
  const botToken = getSlackBotToken();
  const response = await fetch(
    `https://slack.com/api/users.info?user=${encodeURIComponent(slackUserId)}`,
    {
      headers: {
        Authorization: `Bearer ${botToken}`,
      },
    },
  );

  const payload = (await response.json()) as SlackUserInfoResponse;

  if (!response.ok || !payload.ok || !payload.user) {
    throw new AppError(
      payload.error || "Failed to fetch Slack user profile",
      500,
    );
  }

  return payload.user;
};

const getSlackDisplayName = (
  slackUser: NonNullable<SlackUserInfoResponse["user"]>,
) =>
  slackUser.real_name ||
  slackUser.profile?.real_name ||
  slackUser.profile?.display_name ||
  slackUser.profile?.email ||
  slackUser.id;

const fetchSlackWorkspaceUsers = async () => {
  const botToken = getSlackBotToken();
  const members: Array<NonNullable<SlackUserInfoResponse["user"]>> = [];
  let cursor = "";

  do {
    const params = new URLSearchParams({ limit: "200" });

    if (cursor) {
      params.set("cursor", cursor);
    }

    const response = await fetch(
      `https://slack.com/api/users.list?${params.toString()}`,
      {
        headers: {
          Authorization: `Bearer ${botToken}`,
        },
      },
    );

    const payload = (await response.json()) as SlackUsersListResponse;

    if (!response.ok || !payload.ok) {
      throw new AppError(
        payload.error || "Failed to fetch Slack workspace users",
        500,
      );
    }

    members.push(...(payload.members ?? []));
    cursor = payload.response_metadata?.next_cursor?.trim() || "";
  } while (cursor);

  return members;
};

export const resolveOrLinkSlackUser = async (slackUserId: string) => {
  const slackTeamId = getSlackTeamId();
  const { data: existingSlackUsers, error: existingSlackUserError } = await supabase
    .from("users")
    .select("*")
    .eq("slack_user_id", slackUserId)
    .limit(10);

  if (existingSlackUserError) {
    throw new AppError(existingSlackUserError.message, 500);
  }

  const existingSlackUser =
    (existingSlackUsers ?? []).find(
      (user) => user.slack_team_id === slackTeamId,
    ) ?? (existingSlackUsers ?? []).find((user) => !user.slack_team_id);

  if (existingSlackUser) {
    if (existingSlackUser.slack_team_id === slackTeamId) {
      return existingSlackUser;
    }

    const { data: relinkedUser, error: relinkedUserError } = await supabase
      .from("users")
      .update({
        slack_team_id: slackTeamId,
        slack_linked_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq("id", existingSlackUser.id)
      .select("*")
      .single();

    if (relinkedUserError || !relinkedUser) {
      throw new AppError(
        relinkedUserError?.message || "Failed to refresh Slack user link",
        500,
      );
    }

    return relinkedUser;
  }

  const slackUser = await fetchSlackUserInfo(slackUserId);
  const email = slackUser.profile?.email;

  if (!email) {
    throw new AppError(
      "Slack user email is not available. Enable users:read.email scope and ensure the Slack account has an email.",
      400,
    );
  }

  const normalizedEmail = normalizeEmail(email);
  const displayName = getSlackDisplayName(slackUser);

  const { data: usersByEmail, error: usersByEmailError } = await supabase
    .from("users")
    .select("*")
    .ilike("email", normalizedEmail);

  if (usersByEmailError) {
    throw new AppError(usersByEmailError.message, 500);
  }

  const matchedUser = (usersByEmail ?? [])[0];

  if (matchedUser) {
    const { data: linkedUser, error: linkedUserError } = await supabase
      .from("users")
      .update({
        slack_user_id: slackUserId,
        slack_team_id: slackTeamId,
        slack_linked_at: new Date().toISOString(),
        name: displayName,
        updated_at: new Date().toISOString(),
      })
      .eq("id", matchedUser.id)
      .select("*")
      .single();

    if (linkedUserError || !linkedUser) {
      throw new AppError(
        linkedUserError?.message || "Failed to link Slack user",
        500,
      );
    }

    return linkedUser;
  }

  const { data: createdUser, error: createdUserError } = await supabase
    .from("users")
    .insert({
      email: normalizedEmail,
      name: displayName,
      role: "USER",
      slack_user_id: slackUserId,
      slack_team_id: slackTeamId,
      slack_linked_at: new Date().toISOString(),
    })
    .select("*")
    .single();

  if (createdUserError || !createdUser) {
    throw new AppError(
      createdUserError?.message || "Failed to create Slack-linked user",
      500,
    );
  }

  return createdUser;
};

export const syncSlackWorkspaceUsers = async (): Promise<SlackUserSyncResult> => {
  const slackTeamId = getSlackTeamId();
  const syncedAt = new Date().toISOString();
  const slackUsers = await fetchSlackWorkspaceUsers();

  const workspaceUsers = new Map<
    string,
    {
      slackUserId: string;
      email: string;
      name: string;
    }
  >();
  let skippedCount = 0;

  for (const slackUser of slackUsers) {
    if (slackUser.deleted || slackUser.is_bot) {
      skippedCount += 1;
      continue;
    }

    const email = slackUser.profile?.email;

    if (!email) {
      skippedCount += 1;
      continue;
    }

    const normalizedEmail = normalizeEmail(email);
    workspaceUsers.set(normalizedEmail, {
      slackUserId: slackUser.id,
      email: normalizedEmail,
      name: getSlackDisplayName(slackUser),
    });
  }

  const emails = [...workspaceUsers.keys()];

  if (emails.length === 0) {
    return {
      teamId: slackTeamId,
      syncedCount: 0,
      createdCount: 0,
      updatedCount: 0,
      skippedCount,
    };
  }

  const { data: existingUsers, error: existingUsersError } = await supabase
    .from("users")
    .select("*")
    .in("email", emails);

  if (existingUsersError) {
    throw new AppError(existingUsersError.message, 500);
  }

  const existingUsersByEmail = new Map(
    (existingUsers ?? []).map((user) => [normalizeEmail(user.email), user]),
  );

  let createdCount = 0;
  let updatedCount = 0;

  await Promise.all(
    emails.map(async (email) => {
      const workspaceUser = workspaceUsers.get(email);

      if (!workspaceUser) {
        return;
      }

      const existingUser = existingUsersByEmail.get(email);

      if (existingUser) {
        const nextValues = {
          name: workspaceUser.name,
          slack_user_id: workspaceUser.slackUserId,
          slack_team_id: slackTeamId,
          slack_linked_at: syncedAt,
          updated_at: syncedAt,
        };

        const needsUpdate =
          existingUser.name !== nextValues.name ||
          existingUser.slack_user_id !== nextValues.slack_user_id ||
          existingUser.slack_team_id !== nextValues.slack_team_id;

        if (!needsUpdate) {
          return;
        }

        const { error: updateError } = await supabase
          .from("users")
          .update(nextValues)
          .eq("id", existingUser.id);

        if (updateError) {
          throw new AppError(updateError.message, 500);
        }

        updatedCount += 1;
        return;
      }

      const { error: insertError } = await supabase.from("users").insert({
        email: workspaceUser.email,
        name: workspaceUser.name,
        role: "USER",
        slack_user_id: workspaceUser.slackUserId,
        slack_team_id: slackTeamId,
        slack_linked_at: syncedAt,
      });

      if (insertError) {
        throw new AppError(insertError.message, 500);
      }

      createdCount += 1;
    }),
  );

  return {
    teamId: slackTeamId,
    syncedCount: createdCount + updatedCount,
    createdCount,
    updatedCount,
    skippedCount,
  };
};

export const openSlackView = async ({
  triggerId,
  view,
}: {
  triggerId: string;
  view: Record<string, unknown>;
}) => {
  const botToken = getSlackBotToken();
  const response = await fetch("https://slack.com/api/views.open", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${botToken}`,
      "Content-Type": "application/json; charset=utf-8",
    },
    body: JSON.stringify({
      trigger_id: triggerId,
      view,
    }),
  });

  const payload = (await response.json()) as {
    ok?: boolean;
    error?: string;
    view?: SlackViewResponse;
  };

  if (!response.ok || !payload.ok) {
    throw new AppError(payload.error || "Failed to open Slack modal", 500);
  }

  return payload.view;
};

export const openSlackModal = async ({
  triggerId,
  title,
  callbackId,
  blocks,
  privateMetadata,
  submitLabel,
}: {
  triggerId: string;
  title: string;
  callbackId: string;
  blocks: Array<Record<string, unknown>>;
  privateMetadata?: string;
  submitLabel?: string;
}) => {
  return openSlackView({
    triggerId,
    view: {
      type: "modal",
      callback_id: callbackId,
      title: {
        type: "plain_text",
        text: title.slice(0, 24),
      },
      submit: {
        type: "plain_text",
        text: (submitLabel ?? "Continue").slice(0, 24),
      },
      close: {
        type: "plain_text",
        text: "Close",
      },
      private_metadata: privateMetadata ?? "",
      blocks,
    },
  });
};

export const updateSlackModal = async ({
  viewId,
  hash,
  view,
}: {
  viewId: string;
  hash?: string;
  view: Record<string, unknown>;
}): Promise<void> => {
  const botToken = getSlackBotToken();
  const response = await fetch("https://slack.com/api/views.update", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${botToken}`,
      "Content-Type": "application/json; charset=utf-8",
    },
    body: JSON.stringify({
      view_id: viewId,
      ...(hash ? { hash } : {}),
      view,
    }),
  });

  const payload = (await response.json()) as { ok?: boolean; error?: string };

  if (payload.error === "hash_conflict" && hash) {
    return updateSlackModal({ viewId, view });
  }

  if (!response.ok || !payload.ok) {
    throw new AppError(payload.error || "Failed to update Slack modal", 500);
  }
};

export const postSlackChannelMessage = async ({
  channelId,
  text,
  blocks,
}: {
  channelId: string;
  text: string;
  blocks?: Array<Record<string, unknown>>;
}) => {
  const botToken = getSlackBotToken();
  const response = await fetch("https://slack.com/api/chat.postMessage", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${botToken}`,
      "Content-Type": "application/json; charset=utf-8",
    },
    body: JSON.stringify({
      channel: channelId,
      text,
      blocks,
    }),
  });

  const payload = (await response.json()) as {
    ok?: boolean;
    error?: string;
    ts?: string;
    channel?: string;
  };

  if (!response.ok || !payload.ok) {
    throw new AppError(
      payload.error || "Failed to send Slack channel message",
      500,
    );
  }

  return {
    ts: payload.ts,
    channel: payload.channel,
  };
};

const openSlackDirectMessageChannel = async (slackUserId: string) => {
  const botToken = getSlackBotToken();
  const response = await fetch("https://slack.com/api/conversations.open", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${botToken}`,
      "Content-Type": "application/json; charset=utf-8",
    },
    body: JSON.stringify({
      users: slackUserId,
    }),
  });

  const payload = (await response.json()) as {
    ok?: boolean;
    error?: string;
    channel?: { id?: string };
  };

  if (!response.ok || !payload.ok || !payload.channel?.id) {
    throw new AppError(payload.error || "Failed to open Slack DM", 500);
  }

  return payload.channel.id;
};

export const postSlackDirectMessage = async ({
  slackUserId,
  text,
  blocks,
}: {
  slackUserId: string;
  text: string;
  blocks?: Array<Record<string, unknown>>;
}) => {
  try {
    const channelId = await openSlackDirectMessageChannel(slackUserId);
    await postSlackChannelMessage({
      channelId,
      text,
      blocks,
    });
  } catch (error) {
    const isDmScopeIssue =
      error instanceof AppError &&
      (error.message === "missing_scope" ||
        error.message === "channel_not_found" ||
        error.message === "not_allowed_token_type");

    if (!isDmScopeIssue) {
      throw error;
    }

    // Fall back to the user's App Home when Slack does not allow opening a 1:1 DM.
    await postSlackChannelMessage({
      channelId: slackUserId,
      text,
      blocks,
    });
  }
};

export const sendSlackTemplateDirectMessage = async <
  T extends SlackMessageTemplateName,
>({
  slackUserId,
  template,
  params,
}: {
  slackUserId: string;
  template: T;
  params: SlackMessageTemplateParams[T];
}) => {
  const message = renderSlackMessageTemplate(template, params);

  await postSlackDirectMessage({
    slackUserId,
    text: message.text,
    blocks: message.blocks,
  });
};

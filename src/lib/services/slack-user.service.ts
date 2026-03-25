import { supabase } from "../config/supabase";
import { AppError } from "../utils/app-error";
import {
  renderSlackMessageTemplate,
  type SlackMessageTemplateName,
  type SlackMessageTemplateParams,
} from "../slack/message-templates";
import { SlackUserInfoResponse } from "../types/slack";

type SlackViewResponse = {
  id?: string;
  hash?: string;
};

const normalizeEmail = (email: string) => email.trim().toLowerCase();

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

export const resolveOrLinkSlackUser = async (slackUserId: string) => {
  const { data: existingSlackUser, error: existingSlackUserError } = await supabase
    .from("users")
    .select("*")
    .eq("slack_user_id", slackUserId)
    .maybeSingle();

  if (existingSlackUserError) {
    throw new AppError(existingSlackUserError.message, 500);
  }

  if (existingSlackUser) {
    return existingSlackUser;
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
  const displayName =
    slackUser.real_name ||
    slackUser.profile?.real_name ||
    slackUser.profile?.display_name ||
    normalizedEmail;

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
        slack_linked_at: new Date().toISOString(),
        name: matchedUser.name || displayName,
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

export const openSlackModal = async ({
  triggerId,
  title,
  callbackId,
  blocks,
  privateMetadata,
}: {
  triggerId: string;
  title: string;
  callbackId: string;
  blocks: Array<Record<string, unknown>>;
  privateMetadata?: string;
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
      view: {
        type: "modal",
        callback_id: callbackId,
        title: {
          type: "plain_text",
          text: title.slice(0, 24),
        },
        submit: {
          type: "plain_text",
          text: "Continue",
        },
        close: {
          type: "plain_text",
          text: "Close",
        },
        private_metadata: privateMetadata ?? "",
        blocks,
      },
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

export const updateSlackModal = async ({
  viewId,
  hash,
  view,
}: {
  viewId: string;
  hash?: string;
  view: Record<string, unknown>;
}) => {
  const botToken = getSlackBotToken();
  const response = await fetch("https://slack.com/api/views.update", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${botToken}`,
      "Content-Type": "application/json; charset=utf-8",
    },
    body: JSON.stringify({
      view_id: viewId,
      hash,
      view,
    }),
  });

  const payload = (await response.json()) as { ok?: boolean; error?: string };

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

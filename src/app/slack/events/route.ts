import { NextResponse } from "next/server";
import { errorResponse } from "@/lib/http";
import { verifySlackRequest } from "@/lib/slack";
import {
  postSlackChannelMessage,
  sendSlackTemplateDirectMessage,
} from "@/lib/services/slack-user.service";

type SlackEventPayload = {
  type?: string;
  challenge?: string;
  event?: {
    type?: string;
    user?: string;
    channel?: string;
    subtype?: string;
  };
};

export async function POST(request: Request) {
  try {
    const body = await request.text();
    verifySlackRequest({
      body,
      timestamp: request.headers.get("x-slack-request-timestamp"),
      signature: request.headers.get("x-slack-signature"),
    });

    const payload = JSON.parse(body) as SlackEventPayload;

    if (payload.type === "url_verification" && payload.challenge) {
      return NextResponse.json({ challenge: payload.challenge });
    }

    if (
      payload.type === "event_callback" &&
      payload.event?.type === "app_mention" &&
      payload.event.user &&
      payload.event.channel &&
      payload.event.subtype !== "bot_message"
    ) {
      await sendSlackTemplateDirectMessage({
        slackUserId: payload.event.user,
        template: "help",
        params: undefined,
      });

      await postSlackChannelMessage({
        channelId: payload.event.channel,
        text: `<@${payload.event.user}> I sent the help guide to your direct messages.`,
        blocks: [
          {
            type: "section",
            text: {
              type: "mrkdwn",
              text: `<@${payload.event.user}> I sent the help guide to your direct messages.`,
            },
          },
        ],
      });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}

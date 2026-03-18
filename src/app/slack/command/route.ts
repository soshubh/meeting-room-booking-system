import { NextResponse } from "next/server";
import { slackCommandHandler } from "@/lib/controllers/slack-controller";
import { verifySlackRequest } from "@/lib/slack";
import { AppError } from "@/lib/utils/app-error";

export async function POST(request: Request) {
  try {
    const body = await request.text();
    verifySlackRequest({
      body,
      timestamp: request.headers.get("x-slack-request-timestamp"),
      signature: request.headers.get("x-slack-signature"),
    });

    const form = new URLSearchParams(body);
    return await slackCommandHandler(form);
  } catch (error) {
    const message = error instanceof AppError ? error.message : "Slack command failed";
    return NextResponse.json({ response_type: "ephemeral", text: message }, { status: 200 });
  }
}

import { NextResponse } from "next/server";
import { slackInteractionsHandler } from "@/lib/controllers/slack-controller";
import { verifySlackRequest } from "@/lib/slack";
import { errorResponse } from "@/lib/http";

export async function POST(request: Request) {
  try {
    const body = await request.text();
    verifySlackRequest({
      body,
      timestamp: request.headers.get("x-slack-request-timestamp"),
      signature: request.headers.get("x-slack-signature"),
    });

    const form = new URLSearchParams(body);
    return await slackInteractionsHandler(form);
  } catch (error) {
    return errorResponse(error);
  }
}

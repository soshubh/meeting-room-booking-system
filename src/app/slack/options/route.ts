import { NextResponse } from "next/server";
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

    return NextResponse.json({
      options: [],
    });
  } catch (error) {
    return errorResponse(error);
  }
}

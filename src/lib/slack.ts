import crypto from "crypto";
import { AppError } from "@/lib/utils/app-error";

export const verifySlackRequest = ({
  body,
  timestamp,
  signature,
}: {
  body: string;
  timestamp: string | null;
  signature: string | null;
}) => {
  const signingSecret = process.env.SLACK_SIGNING_SECRET;

  if (!signingSecret) {
    throw new AppError("Missing SLACK_SIGNING_SECRET", 500);
  }

  if (!timestamp || !signature || !body) {
    throw new AppError("Invalid Slack request", 401);
  }

  const requestAge = Math.abs(Math.floor(Date.now() / 1000) - Number(timestamp));
  if (requestAge > 60 * 5) {
    throw new AppError("Slack request expired", 401);
  }

  const baseString = `v0:${timestamp}:${body}`;
  const computedSignature =
    "v0=" +
    crypto.createHmac("sha256", signingSecret).update(baseString, "utf8").digest("hex");

  const providedBuffer = Buffer.from(signature, "utf8");
  const computedBuffer = Buffer.from(computedSignature, "utf8");

  if (
    providedBuffer.length !== computedBuffer.length ||
    !crypto.timingSafeEqual(providedBuffer, computedBuffer)
  ) {
    throw new AppError("Slack signature mismatch", 401);
  }
};

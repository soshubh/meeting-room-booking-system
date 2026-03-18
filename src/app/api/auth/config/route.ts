import { ok } from "@/lib/http";

export async function GET() {
  return ok({
    supabaseUrl: process.env.SUPABASE_URL,
    supabaseAnonKey: process.env.SUPABASE_ANON_KEY,
    appUrl: process.env.APP_URL || "http://localhost:3000",
    slackTeamId: process.env.SLACK_TEAM_ID || null,
  });
}

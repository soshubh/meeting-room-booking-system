import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type NoAccessPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function NoAccessPage({ searchParams }: NoAccessPageProps) {
  const params = await searchParams;
  const titleParam = params.title;
  const messageParam = params.message;
  const title = typeof titleParam === "string" ? titleParam : "No access";
  const message =
    typeof messageParam === "string"
      ? messageParam
      : "Use your approved company workspace account.";

  return (
    <main className="shell landing-shell">
      <Card className="login-card">
        <CardHeader>
          <p className="minimal-kicker">Access</p>
          <CardTitle className="login-title">{title}</CardTitle>
        </CardHeader>
        <CardContent className="login-card__content">
          <p className="muted">{message}</p>
          <Button asChild className="rounded-full px-6" size="lg">
            <Link href="/">Back</Link>
          </Button>
        </CardContent>
      </Card>
    </main>
  );
}

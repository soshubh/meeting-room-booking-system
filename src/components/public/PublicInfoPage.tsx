"use client";

import Image from "next/image";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import Logo from "@/components/ui/Logo.png";

type PublicInfoPageProps = {
  title: string;
  description?: string;
  children: React.ReactNode;
};

export function PublicInfoPage({
  title,
  description,
  children,
}: PublicInfoPageProps) {
  return (
    <main className="min-h-screen bg-[var(--bg)]">
      <div className="mx-auto w-full max-w-3xl px-6 py-10 sm:px-8 sm:py-12">
        <div className="mb-10 flex items-center justify-between gap-4">
          <Image src={Logo} alt="GradRight" className="h-7 w-auto" priority />

          <Button
            asChild
            variant="link"
            className="h-auto px-0 text-sm text-muted-foreground"
          >
            <Link href="/login">Back to login</Link>
          </Button>
        </div>

        <header className="mb-8 space-y-2 text-left">
          <h1 className="text-base font-semibold text-foreground sm:text-lg">
            {title}
          </h1>
          {description ? (
            <p className="text-sm leading-7 text-muted-foreground">
              {description}
            </p>
          ) : null}
        </header>

        <article className="space-y-8 text-[15px] leading-8 text-foreground">
          {children}
        </article>
      </div>
    </main>
  );
}

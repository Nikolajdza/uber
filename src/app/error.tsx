"use client";

import * as React from "react";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { reportClientError } from "@/lib/report-error";

/** Route-level error UI — must not render `<html>` / `<body>` (use `global-error.tsx` for that). */
export default function RouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    reportClientError(error);
  }, [error]);

  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 bg-background px-6 py-16 text-center">
      <div>
        <h1 className="text-2xl font-semibold">Something went wrong</h1>
        <p className="mt-2 text-sm text-muted-foreground">{error.message}</p>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <Button type="button" onClick={reset} className="rounded-2xl">
          Try again
        </Button>
        <Link href="/" className={cn(buttonVariants({ variant: "secondary" }), "rounded-2xl")}>
          Home
        </Link>
      </div>
    </div>
  );
}

"use client";

import * as React from "react";
import { reportClientError } from "@/lib/report-error";

/** Root-level failures only — allowed to render full document shell. */
export default function GlobalError({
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
    <html lang="en">
      <body style={{ fontFamily: "system-ui", margin: 0, padding: 24, background: "#0a0a0a", color: "#fafafa" }}>
        <h1 style={{ fontSize: 20 }}>Something went wrong</h1>
        <p style={{ opacity: 0.8 }}>{error.message}</p>
        <button type="button" onClick={reset} style={{ marginTop: 16, padding: "10px 16px", borderRadius: 9999 }}>
          Try again
        </button>
      </body>
    </html>
  );
}

"use client";

import { useEffect } from "react";

export default function RouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Route error boundary caught:", error);
  }, [error]);

  return (
    <div className="route-error">
      <h1 style={{ fontSize: 18, margin: 0 }}>Something broke on this page</h1>
      <p style={{ color: "var(--text-dim)", fontSize: 13, maxWidth: 320 }}>
        This is a route-level failure, not a chat message failure. Reloading
        the page usually fixes it.
      </p>
      <button className="retry-btn" onClick={() => reset()}>
        Try again
      </button>
    </div>
  );
}

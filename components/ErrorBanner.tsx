"use client";

import { useState } from "react";

export default function ErrorBanner({
  message,
  onRetry,
  isLoading,
}: {
  message: string;
  onRetry: () => void;
  isLoading: boolean;
}) {
  // Local guard so a second click before `isLoading` flips true
  // can't fire a duplicate retry.
  const [retrying, setRetrying] = useState(false);

  const handleClick = () => {
    if (retrying || isLoading) return;
    setRetrying(true);
    onRetry();
    // release the guard shortly after; isLoading takes over from here
    setTimeout(() => setRetrying(false), 600);
  };

  return (
    <div className="error-banner" role="alert">
      <span>{message}</span>
      <button
        className="retry-btn"
        onClick={handleClick}
        disabled={retrying || isLoading}
      >
        {isLoading ? "Retrying…" : "Retry last message"}
      </button>
    </div>
  );
}

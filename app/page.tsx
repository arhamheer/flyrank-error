"use client";

import { useChat } from "ai/react";
import { useEffect, useRef } from "react";
import EmptyState from "@/components/EmptyState";
import ErrorBanner from "@/components/ErrorBanner";
import SkeletonBubble from "@/components/Skeleton";

export default function Page() {
  const {
    messages,
    input,
    handleInputChange,
    handleSubmit,
    append,
    isLoading,
    error,
    reload,
    stop,
  } = useChat({
    api: "/api/chat",
    onError: (err) => {
      // Keep this for debugging; the UI itself is driven by `error` below.
      console.error("Chat error:", err);
    },
  });

  const listRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to newest message, but don't fight rubber-band scroll
  // on mobile Safari — only scroll on genuine content changes.
  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [messages, isLoading]);

  const lastMessage = messages[messages.length - 1];
  const waitingForFirstToken =
    isLoading && (!lastMessage || lastMessage.role === "user");

  const errorMessage = error
    ? (() => {
        try {
          const parsed = JSON.parse(error.message);
          return parsed.error || error.message;
        } catch {
          return error.message || "Something went wrong. Please retry.";
        }
      })()
    : null;

  return (
    <div className="app-shell">
      <header className="app-header">
        <h1>FlyRank Error — Checkpoint 1</h1>
        <p>Chat backed by Groq, with real failure handling</p>
      </header>

      <div className="message-list" ref={listRef}>
        {messages.length === 0 && !isLoading && (
          <EmptyState onPick={(text) => append({ role: "user", content: text })} />
        )}

        {messages.map((m) => (
          <div key={m.id} className={`bubble ${m.role === "user" ? "user" : "assistant"}`}>
            {m.content}
          </div>
        ))}

        {waitingForFirstToken && <SkeletonBubble />}
      </div>

      {errorMessage && (
        <ErrorBanner
          message={errorMessage}
          isLoading={isLoading}
          onRetry={() => reload()}
        />
      )}

      <form
        className="input-bar"
        onSubmit={(e) => {
          if (!input.trim()) {
            e.preventDefault();
            return;
          }
          handleSubmit(e);
        }}
      >
        <input
          value={input}
          onChange={handleInputChange}
          placeholder="Ask something…"
          disabled={isLoading}
          aria-label="Message"
        />
        {isLoading ? (
          <button type="button" className="stop" onClick={() => stop()}>
            Stop
          </button>
        ) : (
          <button type="submit" disabled={!input.trim()}>
            Send
          </button>
        )}
      </form>
    </div>
  );
}

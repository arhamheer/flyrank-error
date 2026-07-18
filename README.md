# FlyRank Error — Checkpoint 1

A chat app built to survive failure: network drops, mid-stream API errors,
rate limits, empty states, and slow responses — all handled deliberately,
not just the happy path. Uses **Groq** (not Anthropic) as the model provider.

---

## 1. Setup (local)

**Requirements:** Node.js 18+

```bash
# 1. Unzip and enter the folder
cd flyrank-error

# 2. Install dependencies
npm install

# 3. Add your Groq key
cp .env.local.example .env.local
# then open .env.local and paste your key from https://console.groq.com/keys

# 4. Run it
npm run dev
```

Open **http://localhost:3000**.

---

## 2. Deploy (for the preview URL you need to submit)

Easiest path is Vercel:

```bash
npm i -g vercel
vercel
```

- When prompted, link/create a project.
- In the Vercel dashboard → your project → **Settings → Environment Variables**,
  add `GROQ_API_KEY` (same value as your `.env.local`).
- Redeploy (`vercel --prod`) after adding the env var.
- Copy the production URL — that's your Checkpoint 1 preview URL.

(Any host that supports Next.js API routes works the same way — the only
required env var is `GROQ_API_KEY`.)

---

## 3. What's implemented (maps to the brief)

| Failure / edge case      | Handling |
|---------------------------|----------|
| Network failure before send | `useChat`'s `error` state catches the failed fetch → error banner + Retry |
| API error mid-stream       | Route intentionally kills the stream on `TEST_MIDSTREAM`; client shows error banner, Retry re-sends only the last message via `reload()` |
| Rate limit (429)           | Route returns 429 on `TEST_429`; surfaced as a readable error, not a crash |
| Server error (500)         | Route returns 500 on `TEST_500`; same error banner path |
| Empty input                | Send button is disabled until there's non-whitespace text |
| No results / first-run empty state | `EmptyState` component with 3 click-to-fill example prompts (not a dead end) |
| Slow response               | Skeleton bubble (matched dimensions to a real bubble, no layout shift) shows until the first token arrives |
| Route-level crash          | `app/error.tsx` boundary with a "Try again" reset button |
| Double-clicking Retry      | `ErrorBanner` has a local guard so a second click before state updates can't double-fire |

---

## 4. Test by sabotage (do this before you submit)

Run these **in order** — reviewers will follow roughly this script.

1. **Kill network before send:** DevTools → Network → set to "Offline" →
   type a message → Send. Expect: error banner, not a silent hang.
2. **Kill mid-stream:** turn network back on. Send the exact text
   `TEST_MIDSTREAM`. Expect: a couple of words stream in, then the
   connection dies and the error banner appears with a working **Retry**
   that re-sends only that message.
3. **Rate limit:** send `TEST_429`. Expect: error banner with a
   rate-limit message, no crash.
4. **Malformed/server error:** send `TEST_500`. Expect: error banner,
   no crash.
5. **Empty conversation on first run:** open the app in a fresh
   incognito tab. Expect: the designed empty state with clickable
   example prompts, not a blank screen.
6. **Slow response / CLS check:** DevTools → Network → throttle to
   "Slow 3G" → send a normal message. Watch the skeleton, then confirm
   in DevTools → Rendering → "Layout Shift Regions" that content
   doesn't jump when the real text replaces the skeleton.

Fix anything that breaks before submitting.

---

## 5. Mobile Safari check

Test on a real iPhone if you can (not just DevTools responsive mode):

- Tap the input — keyboard should not push the header off-screen or
  cause a blank gap (uses `100dvh`, not `100vh`).
- Scroll the message list — should not rubber-band and fight
  auto-scroll (`overscroll-behavior-y: contain`).
- Input font size is 16px to prevent iOS auto-zoom on focus.
- Bottom input bar respects the home-indicator safe area
  (`env(safe-area-inset-bottom)`).

---

## 6. What to submit to the Portal

For **Checkpoint 1 → flyrank-error → arhamheer**:

1. **Preview URL** — your deployed Vercel (or other) link.
2. **Recording or screenshots** showing:
   - The happy path (ask a real question, get a streamed answer).
   - At least **two** handled failure states — recommended:
     `TEST_MIDSTREAM` (error banner + working Retry) and either
     `TEST_429` or the offline-network test.
3. Open the browser console during the happy-path recording to prove
   **no console errors**.

That's it — submit the link + recording in the Portal's Checkpoint 1 tab.

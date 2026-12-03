"use client";

import { useEffect, useState } from "react";
import { useVoterAuth } from "@/components/after-movie/VoterAuthProvider";

export default function LikeButton({ slug, initialLiked, initialCount }) {
  const auth = useVoterAuth();
  const [liked, setLiked] = useState(initialLiked);
  const [count, setCount] = useState(initialCount);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // After sign-in / sign-out the server re-renders with fresh values — sync them.
  useEffect(() => {
    setLiked(initialLiked);
    setCount(initialCount);
  }, [initialLiked, initialCount]);

  async function send(desired) {
    return fetch(`/api/after-movie/${slug}/like`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ liked: desired }),
    });
  }

  async function onClick() {
    if (busy) return;
    setError("");

    // Not signed in → Google One Tap / popup first, then continue.
    if (!auth.user) {
      const ok = await auth.requireSignIn();
      if (!ok) return;
    }

    // Signed-out people can only be adding a like; signed-in toggles.
    const desired = auth.user ? !liked : true;
    const prevLiked = liked;
    const prevCount = count;
    setBusy(true);
    setLiked(desired);
    setCount(prevCount + (desired === prevLiked ? 0 : desired ? 1 : -1));

    try {
      let res = await send(desired);
      if (res.status === 401) {
        // Session expired → sign in again, then retry once.
        auth.markSignedOut();
        const ok = await auth.requireSignIn();
        if (!ok) throw new Error("Sign-in is required to like.");
        res = await send(desired);
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Something went wrong.");
      setLiked(data.liked);
      setCount(data.count);
    } catch (e) {
      setLiked(prevLiked);
      setCount(prevCount);
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <button
        onClick={onClick}
        disabled={busy}
        aria-pressed={liked}
        className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold border transition-transform active:scale-95 ${
          liked ? "bg-ember text-ink border-transparent" : "bg-transparent text-white border-border"
        }`}
      >
        <span aria-hidden>{liked ? "♥" : "♡"}</span>
        <span>{liked ? "Liked" : "Like"}</span>
        <span className="text-[12px] opacity-80">· {count}</span>
      </button>
      {error && <div className="text-danger text-[11px] mt-1 max-w-[260px]">{error}</div>}
    </div>
  );
}

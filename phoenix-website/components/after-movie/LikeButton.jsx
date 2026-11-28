"use client";

import { useState } from "react";

export default function LikeButton({ slug, initialLiked, initialCount }) {
  const [liked, setLiked] = useState(initialLiked);
  const [count, setCount] = useState(initialCount);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function toggle() {
    if (busy) return;
    setBusy(true);
    setError("");
    const prevLiked = liked;
    const prevCount = count;
    // Optimistic update — feels instant, corrected by the server reply.
    setLiked(!prevLiked);
    setCount(prevCount + (prevLiked ? -1 : 1));
    try {
      const res = await fetch(`/api/after-movie/${slug}/like`, { method: "POST" });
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
        onClick={toggle}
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
      {error && <div className="text-danger text-[11px] mt-1">{error}</div>}
    </div>
  );
}

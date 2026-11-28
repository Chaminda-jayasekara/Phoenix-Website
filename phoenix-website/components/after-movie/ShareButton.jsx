"use client";

import { useState } from "react";

export default function ShareButton({ slug, title }) {
  const [copied, setCopied] = useState(false);

  async function share() {
    const url = `${window.location.origin}/after-movie/${slug}`;
    try {
      // Native share sheet on phones (WhatsApp, etc.), clipboard elsewhere.
      if (navigator.share && /Mobi|Android/i.test(navigator.userAgent)) {
        await navigator.share({ title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
    } catch {
      window.prompt("Copy this link:", url);
      return;
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <button
      onClick={share}
      className="px-4 py-2 rounded-full text-sm font-semibold border border-border text-white transition-transform active:scale-95"
    >
      {copied ? "Link copied ✓" : "Copy link"}
    </button>
  );
}

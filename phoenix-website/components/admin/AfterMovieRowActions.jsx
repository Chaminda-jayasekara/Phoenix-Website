"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { deleteAfterMovieVideo, setAfterMovieVideoPublished } from "@/app/admin/afterMovieActions";

export default function AfterMovieRowActions({ id, slug, published }) {
  const [copied, setCopied] = useState(false);
  const [pending, startTransition] = useTransition();

  async function copyLink() {
    const url = `${window.location.origin}/after-movie/${slug}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.prompt("Copy this link:", url);
    }
  }

  return (
    <div className="flex flex-wrap gap-3 items-center">
      <button onClick={copyLink} className="text-flame2 text-[12.5px] font-semibold">
        {copied ? "Copied ✓" : "Copy link"}
      </button>
      <button
        disabled={pending}
        onClick={() => startTransition(() => setAfterMovieVideoPublished(id, !published))}
        className="text-teal text-[12.5px] font-semibold"
      >
        {published ? "Unpublish" : "Publish"}
      </button>
      <Link href={`/admin/after-movie/${id}`} className="text-teal text-[12.5px] font-semibold">
        Edit
      </Link>
      <button
        onClick={() => {
          if (confirm("Delete this video AND all its likes? This cannot be undone.")) {
            startTransition(() => deleteAfterMovieVideo(id));
          }
        }}
        className="text-danger text-[12.5px] font-semibold"
      >
        Delete
      </button>
    </div>
  );
}

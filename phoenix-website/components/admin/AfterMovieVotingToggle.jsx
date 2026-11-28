"use client";

import { useState, useTransition } from "react";
import { setAfterMovieVotingOpen } from "@/app/admin/afterMovieActions";

export default function AfterMovieVotingToggle({ initialOpen }) {
  const [open, setOpen] = useState(initialOpen);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  function toggle() {
    const next = !open;
    setError("");
    setOpen(next);
    startTransition(async () => {
      const res = await setAfterMovieVotingOpen(next);
      if (res?.error) {
        setOpen(!next);
        setError(res.error);
      }
    });
  }

  return (
    <div className="bg-surface border border-border rounded-xl p-4 mb-5">
      <div className="flex items-center justify-between gap-4">
        <div>
          <div className="font-bold text-sm flex items-center gap-2">
            Voting
            <span
              className={`text-[10.5px] font-semibold rounded-full px-2 py-0.5 border ${
                open ? "text-teal border-teal" : "text-danger border-danger"
              }`}
            >
              {open ? "ON" : "OFF"}
            </span>
          </div>
          <p className="text-muted text-[11.5px] mt-1">
            {open
              ? "The home page banner, the video pages and likes are live."
              : "Hidden from the home page. Video pages show “Voting is closed” and likes are blocked. Nothing is deleted."}
          </p>
        </div>
        <button
          onClick={toggle}
          disabled={pending}
          role="switch"
          aria-checked={open}
          aria-label="Toggle After Movie voting"
          className={`relative shrink-0 w-12 h-7 rounded-full transition-colors ${open ? "bg-flame1" : "bg-border"} ${
            pending ? "opacity-60" : ""
          }`}
        >
          <span
            className={`absolute top-0.5 left-0.5 w-6 h-6 rounded-full bg-white transition-transform ${
              open ? "translate-x-5" : ""
            }`}
          />
        </button>
      </div>
      {error && <div className="text-danger text-[11px] mt-2">{error}</div>}
    </div>
  );
}

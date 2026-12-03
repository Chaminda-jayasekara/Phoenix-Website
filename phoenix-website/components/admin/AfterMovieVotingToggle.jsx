"use client";

import { useState, useTransition } from "react";
import { setAfterMovieVotingOpen, setAfterMovieMaxLikes } from "@/app/admin/afterMovieActions";

const LIMIT_OPTIONS = [
  { value: 1, label: "1 like per person (total)" },
  { value: 2, label: "2 likes per person" },
  { value: 3, label: "3 likes per person" },
  { value: 5, label: "5 likes per person" },
  { value: 0, label: "1 like per video (no total cap)" },
];

export default function AfterMovieVotingToggle({ initialOpen, initialMaxLikes = 1 }) {
  const [open, setOpen] = useState(initialOpen);
  const [maxLikes, setMaxLikes] = useState(initialMaxLikes);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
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

  function changeLimit(e) {
    const prev = maxLikes;
    const next = Number(e.target.value);
    setError("");
    setSaved(false);
    setMaxLikes(next);
    startTransition(async () => {
      const res = await setAfterMovieMaxLikes(next);
      if (res?.error) {
        setMaxLikes(prev);
        setError(res.error);
      } else {
        setSaved(true);
        setTimeout(() => setSaved(false), 1800);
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

      <div className="mt-4 pt-4 border-t border-border">
        <label className="text-[12.5px] font-semibold block mb-1.5" htmlFor="maxLikes">
          Like limit (Google sign-in required)
        </label>
        <select
          id="maxLikes"
          value={maxLikes}
          onChange={changeLimit}
          disabled={pending}
          className="w-full bg-surfaceAlt border border-border rounded-lg px-3 py-2.5 text-white text-sm outline-none"
        >
          {LIMIT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <p className="text-muted text-[11px] mt-1.5">
          Changing this doesn&apos;t remove likes already given.
          {saved && <span className="text-teal font-semibold"> Saved ✓</span>}
        </p>
      </div>

      {error && <div className="text-danger text-[11px] mt-2">{error}</div>}
    </div>
  );
}

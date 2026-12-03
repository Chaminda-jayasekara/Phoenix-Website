import { createHash, randomBytes } from "crypto";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

// ---------- Google Drive helpers ----------

// Accepts a full Drive share link (…/file/d/ID/view, …open?id=ID, …uc?id=ID)
// or a bare file ID, and returns just the file ID (or null).
export function extractDriveFileId(input) {
  const s = String(input || "").trim();
  if (!s) return null;
  const m1 = s.match(/\/d\/([a-zA-Z0-9_-]{10,})/);
  if (m1) return m1[1];
  const m2 = s.match(/[?&]id=([a-zA-Z0-9_-]{10,})/);
  if (m2) return m2[1];
  if (/^[a-zA-Z0-9_-]{20,}$/.test(s)) return s;
  return null;
}

export const drivePreviewUrl = (id) => `https://drive.google.com/file/d/${id}/preview`;
export const driveThumbnailUrl = (id) => `https://drive.google.com/thumbnail?id=${id}&sz=w1200`;

// ---------- Slugs ----------

export function makeSlug(text) {
  const base = String(text || "video")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40) || "video";
  // Short random suffix: links can't be guessed by counting, and two
  // candidates with the same name never collide.
  return `${base}-${randomBytes(2).toString("hex")}`;
}

// Only used as an audit trail on each like (not for limiting anymore).
export function hashIp(ip) {
  const salt = process.env.VOTE_HASH_SALT || process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_PASSWORD || "phoenix";
  return createHash("sha256").update(`${salt}:${ip || "unknown"}`).digest("hex").slice(0, 32);
}

// ---------- Voting settings (Admin → After Movie) ----------

// open: master on/off switch.
// maxLikes: likes one person may give in total (0 = no overall cap, still 1 per video).
export async function getVotingSettings() {
  const { data } = await supabaseAdmin
    .from("site_settings")
    .select("after_movie_voting_open, after_movie_max_likes_per_person")
    .eq("id", 1)
    .maybeSingle();
  return {
    open: data?.after_movie_voting_open !== false,
    maxLikes: Number.isInteger(data?.after_movie_max_likes_per_person) ? data.after_movie_max_likes_per_person : 1,
  };
}

export async function isVotingOpen() {
  return (await getVotingSettings()).open;
}

// ---------- Queries ----------

export async function getPublishedVideos() {
  const { data, error } = await supabaseAdmin
    .from("after_movie_with_counts")
    .select("id, slug, title, caption, drive_file_id, candidate_name, like_count")
    .eq("is_published", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });
  if (error) {
    console.error(error);
    return [];
  }
  return data || [];
}

export async function getPublishedVideoBySlug(slug) {
  const { data, error } = await supabaseAdmin
    .from("after_movie_with_counts")
    .select("id, slug, title, caption, drive_file_id, candidate_name, like_count")
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();
  if (error) {
    console.error(error);
    return null;
  }
  return data;
}

// Which of these videos has this voter already liked?
export async function getLikedVideoIds(voterId, videoIds) {
  if (!voterId || !videoIds.length) return new Set();
  const { data } = await supabaseAdmin
    .from("after_movie_likes")
    .select("video_id")
    .eq("voter_id", voterId)
    .in("video_id", videoIds);
  return new Set((data || []).map((r) => r.video_id));
}

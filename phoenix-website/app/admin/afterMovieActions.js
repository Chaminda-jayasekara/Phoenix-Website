"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { COOKIE_NAME, verifySessionToken } from "@/lib/adminAuth";
import { extractDriveFileId, makeSlug } from "@/lib/afterMovie";

// Defence in depth: middleware already guards /admin, but server actions
// are public POST endpoints, so each one re-checks the admin session.
async function requireAdmin() {
  const ok = await verifySessionToken(cookies().get(COOKIE_NAME)?.value);
  if (!ok) throw new Error("Not authorised.");
}

function refresh() {
  revalidatePath("/after-movie");
  revalidatePath("/admin/after-movie");
}

export async function upsertAfterMovieVideo(prevState, formData) {
  await requireAdmin();
  const id = formData.get("id");
  const title = String(formData.get("title") || "").trim();
  const driveFileId = extractDriveFileId(formData.get("driveLink"));

  if (title.length < 2) return { error: "Title is required." };
  if (!driveFileId) return { error: "Couldn't find a Google Drive file ID in that link. Paste the file's share link." };

  const payload = {
    title,
    caption: String(formData.get("caption") || "").trim(),
    candidate_name: String(formData.get("candidateName") || "").trim() || null,
    drive_file_id: driveFileId,
    sort_order: Number(formData.get("sortOrder") || 0),
    is_published: formData.get("isPublished") === "on",
  };

  let error;
  if (id) {
    // Slug is intentionally NOT changed on edit, so shared links never break.
    ({ error } = await supabaseAdmin.from("after_movie_videos").update(payload).eq("id", id));
  } else {
    ({ error } = await supabaseAdmin
      .from("after_movie_videos")
      .insert({ ...payload, slug: makeSlug(payload.candidate_name || title) }));
  }
  if (error) return { error: error.message };

  refresh();
  if (id) revalidatePath(`/after-movie`);
  return { success: true };
}

export async function deleteAfterMovieVideo(id) {
  await requireAdmin();
  await supabaseAdmin.from("after_movie_videos").delete().eq("id", id);
  refresh();
}

export async function setAfterMovieVideoPublished(id, published) {
  await requireAdmin();
  const { error } = await supabaseAdmin.from("after_movie_videos").update({ is_published: !!published }).eq("id", id);
  if (error) return { error: error.message };
  refresh();
  return { success: true };
}

// Pulls every submission from the After Movie category into the video list
// (as UNPUBLISHED drafts), so the admin only has to add captions and publish.
export async function importAfterMovieFromSubmissions(prevState, formData) {
  await requireAdmin();
  const categorySlug = String(formData.get("categorySlug") || "").trim();
  if (!categorySlug) return { error: "Enter the category slug." };

  const { data: contestants, error } = await supabaseAdmin
    .from("contestants")
    .select("id, full_name, name_with_initials, submissions(submission_link)")
    .eq("category", categorySlug);
  if (error) return { error: error.message };
  if (!contestants || contestants.length === 0) {
    return { error: `No contestants found with category "${categorySlug}". Check the slug in Admin → Categories.` };
  }

  const { data: existing } = await supabaseAdmin.from("after_movie_videos").select("drive_file_id");
  const seen = new Set((existing || []).map((r) => r.drive_file_id));

  const rows = [];
  let skippedNoLink = 0;
  let skippedDuplicate = 0;
  for (const c of contestants) {
    const link = c.submissions?.[0]?.submission_link;
    const fileId = extractDriveFileId(link);
    if (!fileId) { skippedNoLink++; continue; }
    if (seen.has(fileId)) { skippedDuplicate++; continue; }
    seen.add(fileId);
    const name = c.name_with_initials || c.full_name;
    rows.push({
      slug: makeSlug(name),
      title: name,
      caption: "",
      candidate_name: c.full_name,
      contestant_id: c.id,
      drive_file_id: fileId,
      is_published: false,
    });
  }

  if (rows.length > 0) {
    const { error: insertError } = await supabaseAdmin.from("after_movie_videos").insert(rows);
    if (insertError) return { error: insertError.message };
  }

  refresh();
  return {
    success: true,
    message: `Imported ${rows.length} video${rows.length === 1 ? "" : "s"} as drafts.` +
      (skippedDuplicate ? ` ${skippedDuplicate} already imported.` : "") +
      (skippedNoLink ? ` ${skippedNoLink} skipped (no valid Google Drive file link — add those manually).` : ""),
  };
}

// The master on/off switch for the whole voting feature.
export async function setAfterMovieVotingOpen(open) {
  await requireAdmin();
  const { error } = await supabaseAdmin
    .from("site_settings")
    .update({ after_movie_voting_open: !!open })
    .eq("id", 1);
  if (error) return { error: error.message };
  revalidatePath("/");
  revalidatePath("/after-movie");
  revalidatePath("/admin/after-movie");
  return { success: true };
}

// How many likes one person (Google account) may give in total.
// 1 = a single favourite · N = up to N · 0 = no overall cap (still 1 per video).
export async function setAfterMovieMaxLikes(value) {
  await requireAdmin();
  const n = Number(value);
  if (!Number.isInteger(n) || n < 0 || n > 20) return { error: "Choose a number from 0 to 20." };
  const { error } = await supabaseAdmin.from("site_settings").update({ after_movie_max_likes_per_person: n }).eq("id", 1);
  if (error) return { error: error.message };
  revalidatePath("/admin/after-movie");
  return { success: true };
}

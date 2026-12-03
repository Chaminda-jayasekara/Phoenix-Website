import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { hashIp, getVotingSettings } from "@/lib/afterMovie";
import { readSessionToken, SESSION_COOKIE } from "@/lib/voterSession";

export const dynamic = "force-dynamic";

function getIp(request) {
  const fwd = request.headers.get("x-forwarded-for");
  return (fwd ? fwd.split(",")[0] : request.headers.get("x-real-ip") || "").trim();
}

// POST /api/after-movie/<slug>/like   body: { liked: true | false }
// The client says what it WANTS (like / un-like) so a retry or a stale
// button can never flip someone's vote by accident.
export async function POST(request, { params }) {
  const settings = await getVotingSettings();
  if (!settings.open) {
    return NextResponse.json({ error: "Voting is currently closed." }, { status: 403 });
  }

  const session = readSessionToken(request.cookies.get(SESSION_COOKIE)?.value);
  if (!session) {
    return NextResponse.json({ error: "Please sign in with Google to like.", needsSignIn: true }, { status: 401 });
  }

  let wantLiked = true;
  try {
    const body = await request.json();
    if (typeof body.liked === "boolean") wantLiked = body.liked;
  } catch {}

  const { data: video } = await supabaseAdmin
    .from("after_movie_videos")
    .select("id")
    .eq("slug", params.slug)
    .eq("is_published", true)
    .maybeSingle();
  if (!video) return NextResponse.json({ error: "Video not found." }, { status: 404 });

  let liked;
  if (!wantLiked) {
    await supabaseAdmin.from("after_movie_likes").delete().eq("video_id", video.id).eq("voter_id", session.voterId);
    liked = false;
  } else {
    // Atomic: enforces "one per video" and the per-person total in the database.
    const { data: status, error } = await supabaseAdmin.rpc("after_movie_cast_like", {
      p_video: video.id,
      p_voter: session.voterId,
      p_ip: hashIp(getIp(request)),
      p_max: settings.maxLikes,
    });
    if (error) return NextResponse.json({ error: "Could not save your like." }, { status: 500 });
    if (status === "limit") {
      const msg =
        settings.maxLikes === 1
          ? "You've already used your like on another video. Remove it there first to like this one."
          : `You've used all ${settings.maxLikes} of your likes. Remove one first to like this video.`;
      return NextResponse.json({ error: msg, limitReached: true }, { status: 409 });
    }
    liked = true; // 'ok' or 'already'
  }

  const { count } = await supabaseAdmin
    .from("after_movie_likes")
    .select("id", { count: "exact", head: true })
    .eq("video_id", video.id);

  return NextResponse.json({ liked, count: count || 0 });
}

import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { VOTER_COOKIE, newVoterId, hashIp, isVotingOpen } from "@/lib/afterMovie";

export const dynamic = "force-dynamic";

// Tunable via env vars. NOTE: many Sri Lankan mobile networks and campus
// Wi-Fi share one public IP across lots of people, so keep these generous.
const MAX_LIKES_PER_IP_PER_10_MIN = Number(process.env.VOTE_MAX_PER_IP_10MIN || 40);
const MAX_VOTERS_PER_IP_PER_VIDEO = Number(process.env.VOTE_MAX_VOTERS_PER_IP_PER_VIDEO || 15);

function getIp(request) {
  const fwd = request.headers.get("x-forwarded-for");
  return (fwd ? fwd.split(",")[0] : request.headers.get("x-real-ip") || "").trim();
}

// POST /api/after-movie/<slug>/like   → toggles this voter's like.
export async function POST(request, { params }) {
  if (!(await isVotingOpen())) {
    return NextResponse.json({ error: "Voting is currently closed." }, { status: 403 });
  }

  const { data: video } = await supabaseAdmin
    .from("after_movie_videos")
    .select("id")
    .eq("slug", params.slug)
    .eq("is_published", true)
    .maybeSingle();
  if (!video) return NextResponse.json({ error: "Video not found." }, { status: 404 });

  const existingVoter = request.cookies.get(VOTER_COOKIE)?.value;
  const voterId = existingVoter && /^[a-f0-9]{32}$/.test(existingVoter) ? existingVoter : newVoterId();
  const ipHash = hashIp(getIp(request));

  const { data: already } = await supabaseAdmin
    .from("after_movie_likes")
    .select("id")
    .eq("video_id", video.id)
    .eq("voter_id", voterId)
    .maybeSingle();

  let liked;
  if (already) {
    // Un-liking is always allowed.
    await supabaseAdmin.from("after_movie_likes").delete().eq("id", already.id);
    liked = false;
  } else {
    // Abuse checks only apply when ADDING a like.
    const since = new Date(Date.now() - 10 * 60 * 1000).toISOString();
    const { count: recent } = await supabaseAdmin
      .from("after_movie_likes")
      .select("id", { count: "exact", head: true })
      .eq("ip_hash", ipHash)
      .gte("created_at", since);
    if ((recent || 0) >= MAX_LIKES_PER_IP_PER_10_MIN) {
      return NextResponse.json({ error: "Too many likes from your network. Please try again in a few minutes." }, { status: 429 });
    }

    const { data: sameIp } = await supabaseAdmin
      .from("after_movie_likes")
      .select("voter_id")
      .eq("video_id", video.id)
      .eq("ip_hash", ipHash);
    const distinctVoters = new Set((sameIp || []).map((r) => r.voter_id));
    if (!distinctVoters.has(voterId) && distinctVoters.size >= MAX_VOTERS_PER_IP_PER_VIDEO) {
      return NextResponse.json({ error: "Like limit reached for this network." }, { status: 429 });
    }

    const { error } = await supabaseAdmin
      .from("after_movie_likes")
      .insert({ video_id: video.id, voter_id: voterId, ip_hash: ipHash });
    // 23505 = unique violation (double-click race) → already liked, fine.
    if (error && error.code !== "23505") {
      return NextResponse.json({ error: "Could not save your like." }, { status: 500 });
    }
    liked = true;
  }

  const { count } = await supabaseAdmin
    .from("after_movie_likes")
    .select("id", { count: "exact", head: true })
    .eq("video_id", video.id);

  const res = NextResponse.json({ liked, count: count || 0 });
  if (!existingVoter || existingVoter !== voterId) {
    res.cookies.set(VOTER_COOKIE, voterId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 365,
      path: "/",
    });
  }
  return res;
}

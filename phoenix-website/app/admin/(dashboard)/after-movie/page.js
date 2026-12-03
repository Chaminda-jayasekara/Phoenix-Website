import Link from "next/link";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import AfterMovieRowActions from "@/components/admin/AfterMovieRowActions";
import AfterMovieImport from "@/components/admin/AfterMovieImport";
import AfterMovieVotingToggle from "@/components/admin/AfterMovieVotingToggle";
import { getVotingSettings } from "@/lib/afterMovie";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const fetchCache = "force-no-store";

export default async function AdminAfterMoviePage() {
  const { data: videos, error } = await supabaseAdmin
    .from("after_movie_with_counts")
    .select("*")
    .order("like_count", { ascending: false })
    .order("created_at", { ascending: true });

  const settings = await getVotingSettings();
  const total = (videos || []).reduce((n, v) => n + v.like_count, 0);

  return (
    <div>
      <div className="flex items-center justify-between mt-3 mb-1">
        <h2 className="text-xl font-extrabold">After Movie Voting</h2>
        <Link href="/admin/after-movie/new" className="text-flame2 text-[13px] font-semibold">
          + Add video
        </Link>
      </div>
      <p className="text-muted text-[12px] mb-4">
        {(videos || []).length} videos · {total} total likes · sorted by likes (leaderboard order).
      </p>

      <AfterMovieVotingToggle initialOpen={settings.open} initialMaxLikes={settings.maxLikes} />
      <AfterMovieImport />

      {error && <p className="text-danger text-sm">Failed to load: {error.message}</p>}

      <div className="flex flex-col gap-3">
        {(videos || []).map((v, i) => (
          <div key={v.id} className="bg-surface border border-border rounded-xl p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="font-bold text-sm flex items-center gap-2 flex-wrap">
                  <span className="text-muted font-normal">#{i + 1}</span>
                  {v.title}
                  {!v.is_published && (
                    <span className="text-muted text-[10.5px] font-semibold border border-border rounded-full px-2 py-0.5">
                      DRAFT
                    </span>
                  )}
                </div>
                <div className="text-muted text-[11.5px] mt-0.5 truncate">
                  {v.candidate_name ? `${v.candidate_name} · ` : ""}/after-movie/{v.slug}
                </div>
              </div>
              <div className="text-flame2 font-extrabold text-lg shrink-0">♥ {v.like_count}</div>
            </div>
            <div className="mt-3">
              <AfterMovieRowActions id={v.id} slug={v.slug} published={v.is_published} />
            </div>
          </div>
        ))}
        {(videos || []).length === 0 && (
          <div className="text-muted text-sm text-center py-6">No videos yet. Import or add the first one.</div>
        )}
      </div>
    </div>
  );
}

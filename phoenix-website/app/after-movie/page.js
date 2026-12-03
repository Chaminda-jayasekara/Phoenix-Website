import PageShell from "@/components/PageShell";
import VideoCard from "@/components/after-movie/VideoCard";
import VotingClosed from "@/components/after-movie/VotingClosed";
import VoterAuthProvider, { VoterBar } from "@/components/after-movie/VoterAuthProvider";
import { getPublishedVideos, getLikedVideoIds, isVotingOpen } from "@/lib/afterMovie";
import { getVoterSession } from "@/lib/voterSession";

// Like counts and "you liked this" must be live, so no caching here.
export const dynamic = "force-dynamic";
export const metadata = { title: "Most Popular After Movie — PHOENIX'26" };

export default async function AfterMoviePage() {
  if (!(await isVotingOpen())) {
    return (
      <PageShell>
        <h1 className="text-[24px] font-extrabold tracking-tight mb-4">Most Popular After Movie</h1>
        <VotingClosed />
      </PageShell>
    );
  }

  const videos = await getPublishedVideos();
  const session = getVoterSession();
  const liked = await getLikedVideoIds(session?.voterId, videos.map((v) => v.id));

  return (
    <PageShell>
      <VoterAuthProvider initialUser={session ? { name: session.name } : null}>
        <h1 className="text-[24px] font-extrabold tracking-tight mb-2">Most Popular After Movie</h1>
        <p className="text-muted text-sm mb-5">
          Watch the entries and like your favourite. Every like counts towards the Most Popular After Movie award.
        </p>
        <VoterBar />
        <div className="flex flex-col gap-6">
          {videos.map((v) => (
            <VideoCard key={v.id} video={v} liked={liked.has(v.id)} />
          ))}
          {videos.length === 0 && (
            <div className="text-center text-muted text-sm border border-dashed border-border rounded-2xl p-8">
              Videos will be published here soon.
            </div>
          )}
        </div>
      </VoterAuthProvider>
    </PageShell>
  );
}

import Link from "next/link";
import { notFound } from "next/navigation";
import PageShell from "@/components/PageShell";
import VideoCard from "@/components/after-movie/VideoCard";
import VotingClosed from "@/components/after-movie/VotingClosed";
import VoterAuthProvider, { VoterBar } from "@/components/after-movie/VoterAuthProvider";
import { getPublishedVideoBySlug, getLikedVideoIds, driveThumbnailUrl, isVotingOpen } from "@/lib/afterMovie";
import { getVoterSession } from "@/lib/voterSession";

export const dynamic = "force-dynamic";

// Rich link preview (WhatsApp / Facebook / Messenger) when a candidate shares their link.
export async function generateMetadata({ params }) {
  const video = await getPublishedVideoBySlug(params.slug);
  if (!video) return { title: "PHOENIX'26" };
  const description = video.caption || "Watch and like this entry for the Most Popular After Movie at PHOENIX'26.";
  const image = driveThumbnailUrl(video.drive_file_id);
  return {
    title: `${video.title} — PHOENIX'26`,
    description,
    openGraph: { title: video.title, description, images: [image], type: "video.other" },
    twitter: { card: "summary_large_image", title: video.title, description, images: [image] },
  };
}

// The personal link: ONLY this video — no other entries are shown.
export default async function SingleVideoPage({ params }) {
  if (!(await isVotingOpen())) {
    return (
      <PageShell>
        <VotingClosed />
      </PageShell>
    );
  }

  const video = await getPublishedVideoBySlug(params.slug);
  if (!video) notFound();

  const session = getVoterSession();
  const liked = await getLikedVideoIds(session?.voterId, [video.id]);

  return (
    <PageShell>
      <VoterAuthProvider initialUser={session ? { name: session.name } : null}>
        <div className="text-[11px] tracking-widest text-muted uppercase font-semibold mb-3">
          Most Popular After Movie
        </div>
        <VoterBar />
        <VideoCard video={video} liked={liked.has(video.id)} headingLevel={1} />
        <div className="mt-5 text-center">
          <Link href="/after-movie" className="text-muted text-[12.5px]">
            See all entries →
          </Link>
        </div>
      </VoterAuthProvider>
    </PageShell>
  );
}

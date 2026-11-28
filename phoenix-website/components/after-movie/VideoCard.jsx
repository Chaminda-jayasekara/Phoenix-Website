import { drivePreviewUrl } from "@/lib/afterMovie";
import LikeButton from "@/components/after-movie/LikeButton";
import ShareButton from "@/components/after-movie/ShareButton";

// One video: player + title + caption + like + share. Used by both the
// all-videos page and the single (personal link) page.
export default function VideoCard({ video, liked, headingLevel = 2 }) {
  const Heading = `h${headingLevel}`;
  return (
    <div className="bg-surface border border-border rounded-2xl p-4">
      <div className="relative w-full rounded-xl overflow-hidden border border-border bg-black" style={{ paddingTop: "56.25%" }}>
        <iframe
          src={drivePreviewUrl(video.drive_file_id)}
          className="absolute inset-0 w-full h-full"
          allow="autoplay; fullscreen; picture-in-picture"
          allowFullScreen
          loading="lazy"
          title={video.title}
        />
      </div>
      <Heading className="font-extrabold text-lg mt-4">{video.title}</Heading>
      {video.candidate_name && <div className="text-flame2 text-[12.5px] mt-0.5">{video.candidate_name}</div>}
      {video.caption && <p className="text-muted text-[13px] mt-2 whitespace-pre-line">{video.caption}</p>}
      <div className="flex flex-wrap items-center gap-3 mt-4">
        <LikeButton slug={video.slug} initialLiked={liked} initialCount={video.like_count} />
        <ShareButton slug={video.slug} title={video.title} />
      </div>
    </div>
  );
}

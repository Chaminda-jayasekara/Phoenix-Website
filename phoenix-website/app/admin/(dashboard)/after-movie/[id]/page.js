import Link from "next/link";
import { notFound } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import AfterMovieForm from "@/components/admin/AfterMovieForm";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const fetchCache = "force-no-store";

export default async function AfterMovieEditPage({ params }) {
  const isNew = params.id === "new";
  let initial = null;

  if (!isNew) {
    const { data, error } = await supabaseAdmin.from("after_movie_videos").select("*").eq("id", params.id).single();
    if (error || !data) notFound();
    initial = data;
  }

  return (
    <div>
      <Link href="/admin/after-movie" className="text-muted text-[12.5px]">
        ← After Movie Voting
      </Link>
      <h2 className="text-xl font-extrabold mt-3 mb-4">{isNew ? "Add" : "Edit"} Video</h2>
      <AfterMovieForm initial={initial} />
    </div>
  );
}

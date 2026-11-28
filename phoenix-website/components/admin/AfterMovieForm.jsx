"use client";

import { useFormState } from "react-dom";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { upsertAfterMovieVideo } from "@/app/admin/afterMovieActions";
import { Field, Input, Button, ErrorText } from "@/components/ui";

const textareaClass =
  "w-full bg-surfaceAlt border border-border rounded-lg px-3 py-2.5 text-white text-sm outline-none";

export default function AfterMovieForm({ initial }) {
  const [state, formAction] = useFormState(upsertAfterMovieVideo, {});
  const router = useRouter();

  useEffect(() => {
    if (state?.success) router.push("/admin/after-movie");
  }, [state, router]);

  return (
    <form action={formAction} className="flex flex-col gap-1">
      {initial?.id && <input type="hidden" name="id" value={initial.id} />}

      <Field label="Video title" required>
        <Input name="title" defaultValue={initial?.title} required />
      </Field>
      <Field label="Caption" hint="Shown under the video. Optional.">
        <textarea name="caption" defaultValue={initial?.caption} className={textareaClass} rows={3} />
      </Field>
      <Field label="Candidate / team name" hint="Shown in blue under the title. Optional.">
        <Input name="candidateName" defaultValue={initial?.candidate_name} />
      </Field>
      <Field
        label="Google Drive link"
        required
        hint='Share link of the video file. In Drive set sharing to "Anyone with the link" → Viewer, or visitors will see a permission error.'
      >
        <Input
          name="driveLink"
          defaultValue={initial?.drive_file_id ? `https://drive.google.com/file/d/${initial.drive_file_id}/view` : ""}
          placeholder="https://drive.google.com/file/d/…/view"
          required
        />
      </Field>
      <Field label="Display order" hint="Lower numbers appear first on the all-videos page.">
        <Input type="number" name="sortOrder" defaultValue={initial?.sort_order ?? 0} />
      </Field>

      <div className="flex items-center gap-2 my-2">
        <input
          type="checkbox"
          name="isPublished"
          id="isPublished"
          defaultChecked={initial?.is_published}
          className="accent-flame1"
        />
        <label htmlFor="isPublished" className="text-sm">
          Published (visible on the website and via its link)
        </label>
      </div>

      {state?.error && <ErrorText>{state.error}</ErrorText>}
      <div className="mt-4">
        <Button type="submit">Save video</Button>
      </div>
    </form>
  );
}

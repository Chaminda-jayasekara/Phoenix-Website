"use client";

import { useFormState } from "react-dom";
import { importAfterMovieFromSubmissions } from "@/app/admin/afterMovieActions";
import { Input, Button, ErrorText } from "@/components/ui";

export default function AfterMovieImport() {
  const [state, formAction] = useFormState(importAfterMovieFromSubmissions, {});
  return (
    <form action={formAction} className="bg-surface border border-border rounded-xl p-4 mb-5">
      <div className="text-[12.5px] font-semibold mb-1">Import from registrations</div>
      <p className="text-muted text-[11.5px] mb-3">
        Creates a draft for every After Movie submission that has a Google Drive link. Add captions, then publish.
        Safe to run again — already-imported videos are skipped.
      </p>
      <div className="flex gap-2 items-center">
        <div className="flex-1">
          <Input name="categorySlug" defaultValue="after-movie" placeholder="category slug" />
        </div>
        <Button type="submit">Import</Button>
      </div>
      {state?.error && <ErrorText>{state.error}</ErrorText>}
      {state?.success && <div className="text-teal text-[12.5px] mt-2">{state.message}</div>}
    </form>
  );
}

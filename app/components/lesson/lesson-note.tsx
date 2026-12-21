import { useEffect, useState } from "react";
import { Link, useFetcher } from "react-router";
import { toast } from "sonner";
import { Lock, NotebookPen } from "lucide-react";
import { Button } from "~/components/ui/button";
import { Card, CardContent } from "~/components/ui/card";
import { Textarea } from "~/components/ui/textarea";
import { describeNoteDraft, type NoteDraft } from "~/modules/lesson-note";
import { cn, formatRelativeTime } from "~/lib/utils";

type SavedNote = { body: string; updatedAt: string };

/** The Student's private Note on the Lesson, styled to sit with the Discussion. */
export function LessonNote({ note }: { note: SavedNote | null }) {
  const fetcher = useFetcher<{ ok: boolean; error?: string }>();
  const [body, setBody] = useState(note?.body ?? "");
  const saving = fetcher.state !== "idle";
  const draft = describeNoteDraft(body, note?.body ?? null);

  useEffect(() => {
    if (fetcher.state !== "idle" || !fetcher.data) return;
    if (fetcher.data.error) toast.error(fetcher.data.error);
  }, [fetcher.state, fetcher.data]);

  return (
    <Card className="mb-8">
      <CardContent>
        <NoteHeader />
        <fetcher.Form method="post" className="space-y-2">
          <input type="hidden" name="intent" value="save-note" />
          <Textarea
            name="body"
            value={body}
            onChange={(event) => setBody(event.target.value)}
            rows={4}
            placeholder="Jot down timestamps, questions and ideas as you watch..."
            aria-label="Your notes"
            aria-invalid={draft.tooLong}
            className="min-h-28 resize-y"
          />
          <NoteFooter
            draft={draft}
            saving={saving}
            savedAt={note?.updatedAt ?? null}
          />
          <p className="text-xs text-muted-foreground">
            Find every note you have written on your{" "}
            <Link to="/saved" className="underline hover:text-foreground">
              Saved
            </Link>{" "}
            page.
          </p>
        </fetcher.Form>
      </CardContent>
    </Card>
  );
}

function NoteHeader() {
  return (
    <div className="mb-4 flex items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <NotebookPen className="size-5 text-primary" />
        <h2 className="text-xl font-semibold">Your notes</h2>
      </div>
      <span className="flex items-center gap-1 text-xs text-muted-foreground">
        <Lock className="size-3" />
        Only you can see this
      </span>
    </div>
  );
}

function NoteFooter({
  draft,
  saving,
  savedAt,
}: {
  draft: NoteDraft;
  saving: boolean;
  savedAt: string | null;
}) {
  return (
    <div className="flex items-center gap-3">
      <Button type="submit" size="sm" disabled={saving || !draft.canSave}>
        {saving ? "Saving..." : "Save note"}
      </Button>

      {!saving && draft.status === "unsaved" && (
        <span className="text-xs text-muted-foreground">Unsaved changes</span>
      )}
      {!saving && draft.status === "saved" && savedAt && (
        <span
          suppressHydrationWarning
          className="text-xs text-muted-foreground"
        >
          Saved {formatRelativeTime(savedAt)}
        </span>
      )}

      <span
        className={cn(
          "ml-auto text-xs",
          draft.tooLong ? "text-destructive" : "text-muted-foreground"
        )}
      >
        {draft.length} / {draft.max}
      </span>
    </div>
  );
}

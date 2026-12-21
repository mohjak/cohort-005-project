import { MAX_NOTE_LENGTH } from "~/lib/notes";

export type NoteDraft = {
  /** Characters that will be saved: the draft without surrounding whitespace. */
  length: number;
  max: number;
  tooLong: boolean;
  /**
   * - `none`: nothing written and nothing saved yet.
   * - `saved`: the draft is what is stored.
   * - `unsaved`: the draft differs from what is stored.
   */
  status: "none" | "saved" | "unsaved";
  canSave: boolean;
};

export function describeNoteDraft(
  draft: string,
  savedBody: string | null
): NoteDraft {
  const body = draft.trim();
  const length = body.length;
  const tooLong = length > MAX_NOTE_LENGTH;

  let status: NoteDraft["status"];
  if (savedBody === null) status = length === 0 ? "none" : "unsaved";
  else status = body === savedBody ? "saved" : "unsaved";

  return {
    length,
    max: MAX_NOTE_LENGTH,
    tooLong,
    status,
    // Saving an empty Note is refused by the server, so the button stays off.
    canSave: status === "unsaved" && length > 0 && !tooLong,
  };
}

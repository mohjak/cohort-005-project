import { z } from "zod";
import { MAX_NOTE_LENGTH } from "~/lib/notes";

/** What a Note's body must be to save: trimmed, not empty, within the limit. */
export const noteBodySchema = z
  .string()
  .trim()
  .min(1, "Write something before saving your note.")
  .max(
    MAX_NOTE_LENGTH,
    `Your note is over ${MAX_NOTE_LENGTH.toLocaleString("en")} characters, so it was not saved.`
  );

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
    canSave: status === "unsaved" && noteBodySchema.safeParse(draft).success,
  };
}

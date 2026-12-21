import {
  describeNoteDraft as describe,
  type NoteDraft,
} from "./lib/note-draft";

export type { NoteDraft } from "./lib/note-draft";

/**
 * What the Lesson page's Note editor shows for a draft: the character count
 * against the limit, whether it matches the saved Note, and whether Save is on.
 * Pass `null` for `savedBody` when the Student has no Note on the Lesson.
 */
export function describeNoteDraft(
  draft: string,
  savedBody: string | null
): NoteDraft {
  return describe(draft, savedBody);
}
